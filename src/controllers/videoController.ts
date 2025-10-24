import { Request, Response } from 'express';
import Video from '../models/Video';
import { AuthRequest } from '../middleware/auth';
import { ISubtitleSegment, IWordDefinition } from '../models/Video';
import { YouTubeSubtitleService } from '../services/youtubeSubtitleService';
import { YouTubeStreamService } from '../services/youtubeStreamService';

/**
 * 🎥 Lấy tất cả video (Student & Teacher)
 */
export async function getAllVideos(req: Request, res: Response) {
  try {
    const videos = await Video.find({ isActive: true })
      .populate('lesson', 'title level')
      .sort({ order: 1, createdAt: -1 })
      .lean();
    return res.json(videos);
  } catch (err) {
    console.error('getAllVideos error', err);
    return res.status(500).json({ error: { message: 'Failed to fetch videos' } });
  }
}

/**
 * 🎥 Lấy video theo ID
 */
export async function getVideoById(req: Request, res: Response) {
  try {
    const video = await Video.findById(req.params.id)
      .populate('lesson', 'title level')
      .lean();
    
    if (!video) return res.status(404).json({ error: { message: 'Video not found' } });
    return res.json(video);
  } catch (err) {
    console.error('getVideoById error', err);
    return res.status(500).json({ error: { message: 'Failed to fetch video' } });
  }
}

/**
 * 🎥 Tạo video mới (Teacher only)
 */
export async function createVideo(req: AuthRequest, res: Response) {
  try {
    const { title, description, lesson, videoUrl, thumbnailUrl, duration, transcript, subtitles, order } = req.body;

    if (!title || !lesson || !videoUrl) {
      return res.status(400).json({ error: { message: 'title, lesson, and videoUrl are required' } });
    }

    const video = await Video.create({
      title,
      description,
      lesson,
      videoUrl,
      thumbnailUrl,
      duration,
      transcript,
      subtitles,
      order: order || 0
    });

    const fullVideo = await Video.findById(video._id).populate('lesson', 'title level').lean();
    return res.status(201).json(fullVideo);
  } catch (err) {
    console.error('createVideo error', err);
    return res.status(500).json({ error: { message: 'Failed to create video' } });
  }
}

/**
 * 🎥 Cập nhật video (Teacher only)
 */
export async function updateVideo(req: AuthRequest, res: Response) {
  try {
    const updated = await Video.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true }
    ).populate('lesson', 'title level').lean();
    
    if (!updated) return res.status(404).json({ error: { message: 'Video not found' } });
    return res.json(updated);
  } catch (err) {
    console.error('updateVideo error', err);
    return res.status(500).json({ error: { message: 'Failed to update video' } });
  }
}

/**
 * 🎥 Xóa video (Teacher only)
 */
export async function deleteVideo(req: AuthRequest, res: Response) {
  try {
    await Video.findByIdAndDelete(req.params.id);
    return res.status(204).send();
  } catch (err) {
    console.error('deleteVideo error', err);
    return res.status(500).json({ error: { message: 'Failed to delete video' } });
  }
}

/**
 * 🎥 Lấy video theo lesson
 */
export async function getVideosByLesson(req: Request, res: Response) {
  try {
    const { lessonId } = req.params;
    const videos = await Video.find({ lesson: lessonId, isActive: true })
      .populate('lesson', 'title level')
      .sort({ order: 1 })
      .lean();

    return res.json(videos);
  } catch (err) {
    console.error('getVideosByLesson error', err);
    return res.status(500).json({ error: { message: 'Failed to fetch videos' } });
  }
}

/**
 * 🎥 Tìm kiếm video
 */
export async function searchVideos(req: Request, res: Response) {
  try {
    const { q, level } = req.query;
    let query: any = { isActive: true };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }

    if (level) {
      query['lesson.level'] = level;
    }

    const videos = await Video.find(query)
      .populate('lesson', 'title level')
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return res.json(videos);
  } catch (err) {
    console.error('searchVideos error', err);
    return res.status(500).json({ error: { message: 'Failed to search videos' } });
  }
}

/**
 * 📝 Thêm phụ đề cho video
 */
export async function addSubtitles(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { subtitles }: { subtitles: ISubtitleSegment[] } = req.body;

    const video = await Video.findById(id);
    if (!video) {
      return res.status(404).json({ error: { message: 'Video not found' } });
    }

    video.subtitles = subtitles;
    await video.save();

    return res.json({ 
      message: 'Subtitles added successfully',
      subtitles: video.subtitles 
    });
  } catch (err) {
    console.error('addSubtitles error', err);
    return res.status(500).json({ error: { message: 'Failed to add subtitles' } });
  }
}

/**
 * 📚 Thêm định nghĩa từ cho video
 */
export async function addWordDefinition(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const wordDefinition: IWordDefinition = req.body;

    const video = await Video.findById(id);
    if (!video) {
      return res.status(404).json({ error: { message: 'Video not found' } });
    }

    // Check if word already exists
    const existingWordIndex = video.wordDefinitions?.findIndex(
      (wd: any) => wd.word.toLowerCase() === wordDefinition.word.toLowerCase()
    );

    if (existingWordIndex !== undefined && existingWordIndex >= 0) {
      // Update existing word definition
      video.wordDefinitions![existingWordIndex] = wordDefinition;
    } else {
      // Add new word definition
      if (!video.wordDefinitions) {
        video.wordDefinitions = [];
      }
      video.wordDefinitions.push(wordDefinition);
    }

    await video.save();

    return res.json({ 
      message: 'Word definition added successfully',
      wordDefinition 
    });
  } catch (err) {
    console.error('addWordDefinition error', err);
    return res.status(500).json({ error: { message: 'Failed to add word definition' } });
  }
}

/**
 * 🔍 Lấy định nghĩa từ
 */
export async function getWordDefinition(req: AuthRequest, res: Response) {
  try {
    const { word } = req.params;
    
    // Search for word in all videos
    const videos = await Video.find({
      'wordDefinitions.word': { $regex: new RegExp(`^${word}$`, 'i') }
    }).select('wordDefinitions');

    let wordDefinition = null;
    
    for (const video of videos) {
      if (video.wordDefinitions) {
        const found = video.wordDefinitions.find(
          (wd: any) => wd.word.toLowerCase() === word.toLowerCase()
        );
        if (found) {
          wordDefinition = found;
          break;
        }
      }
    }

    if (!wordDefinition) {
      return res.status(404).json({ error: { message: 'Word not found' } });
    }

    return res.json({ wordDefinition });
  } catch (err) {
    console.error('getWordDefinition error', err);
    return res.status(500).json({ error: { message: 'Failed to get word definition' } });
  }
}

/**
 * 🎬 Lấy phụ đề từ YouTube URL
 */
export async function getYouTubeSubtitles(req: AuthRequest, res: Response) {
  try {
    const { youtubeUrl } = req.body;

    if (!youtubeUrl) {
      return res.status(400).json({ error: { message: 'YouTube URL is required' } });
    }

    // Lấy phụ đề từ YouTube
    const subtitles = await YouTubeSubtitleService.getSubtitlesFromYouTube(youtubeUrl);
    
    // Extract keywords for word definitions
    const keywords = YouTubeSubtitleService.extractKeywords(subtitles);

    return res.json({
      subtitles,
      keywords,
      message: 'Subtitles extracted successfully'
    });
  } catch (err) {
    console.error('getYouTubeSubtitles error', err);
    return res.status(500).json({ error: { message: 'Failed to extract YouTube subtitles' } });
  }
}

/**
 * 🎬 Tạo video từ YouTube URL với phụ đề tự động
 */
export async function createVideoFromYouTube(req: AuthRequest, res: Response) {
  try {
    const { title, description, lessonId, youtubeUrl, thumbnailUrl } = req.body;

    if (!youtubeUrl || !lessonId) {
      return res.status(400).json({ error: { message: 'YouTube URL and lesson ID are required' } });
    }

    // Lấy phụ đề từ YouTube
    const subtitles = await YouTubeSubtitleService.getSubtitlesFromYouTube(youtubeUrl);
    
    // Extract keywords
    const keywords = YouTubeSubtitleService.extractKeywords(subtitles);

    // Tạo video mới
    const video = new Video({
      title: title || 'YouTube Video',
      description: description || '',
      lesson: lessonId,
      videoUrl: youtubeUrl,
      thumbnailUrl: thumbnailUrl || '',
      subtitles: subtitles,
      wordDefinitions: [], // Sẽ được thêm sau
      isActive: true
    });

    await video.save();

    return res.json({
      video,
      keywords,
      message: 'Video created with YouTube subtitles successfully'
    });
  } catch (err) {
    console.error('createVideoFromYouTube error', err);
    return res.status(500).json({ error: { message: 'Failed to create video from YouTube' } });
  }
}

/**
 * 🎬 GET YOUTUBE STREAM URL
 * Extract playable stream URL from YouTube video (for mobile app)
 */
export async function getYouTubeStreamUrl(req: Request, res: Response) {
  try {
    const { youtubeUrl } = req.body;

    if (!youtubeUrl) {
      return res.status(400).json({ error: { message: 'YouTube URL is required' } });
    }

    console.log(`🎬 Extracting stream URL for: ${youtubeUrl}`);

    // Get stream URL from YouTube
    const streamUrl = await YouTubeStreamService.getStreamUrl(youtubeUrl);

    if (!streamUrl) {
      return res.status(404).json({ error: { message: 'Could not extract stream URL from YouTube' } });
    }

    return res.json({
      streamUrl,
      message: 'Stream URL extracted successfully'
    });
  } catch (err) {
    console.error('getYouTubeStreamUrl error', err);
    return res.status(500).json({ error: { message: 'Failed to extract stream URL' } });
  }
}



