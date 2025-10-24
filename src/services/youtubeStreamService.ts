/**
 * 🎬 YouTube Stream Extraction Service
 * Extract video stream URLs from YouTube videos
 */

import ytdl from 'ytdl-core';

export class YouTubeStreamService {
  /**
   * Get stream URL from YouTube video
   * @param videoUrl YouTube video URL or ID
   * @returns Stream URL for video playback
   */
  static async getStreamUrl(videoUrl: string): Promise<string | null> {
    try {
      // Extract video ID if full URL provided
      const videoId = this.extractVideoId(videoUrl);
      if (!videoId) {
        console.error('❌ Invalid YouTube URL:', videoUrl);
        return null;
      }

      const fullUrl = `https://www.youtube.com/watch?v=${videoId}`;
      console.log(`📥 Fetching stream for: ${fullUrl}`);

      // Get video info
      const info = await ytdl.getInfo(fullUrl);

      // Find best muxed format (video + audio combined)
      const muxedFormats = info.formats.filter(format => 
        format.hasVideo && format.hasAudio && format.container === 'mp4'
      );

      if (muxedFormats.length > 0) {
        // Sort by quality (highest first)
        muxedFormats.sort((a, b) => {
          const qualityA = parseInt(a.qualityLabel || '0');
          const qualityB = parseInt(b.qualityLabel || '0');
          return qualityB - qualityA;
        });

        const bestFormat = muxedFormats[0];
        console.log(`✅ Found stream: ${bestFormat.qualityLabel} (${bestFormat.container})`);
        return bestFormat.url;
      }

      // Fallback: Get any format with video
      const videoFormats = info.formats.filter(format => format.hasVideo);
      if (videoFormats.length > 0) {
        videoFormats.sort((a, b) => {
          const qualityA = parseInt(a.qualityLabel || '0');
          const qualityB = parseInt(b.qualityLabel || '0');
          return qualityB - qualityA;
        });
        
        console.log(`⚠️  Using video-only stream: ${videoFormats[0].qualityLabel}`);
        return videoFormats[0].url;
      }

      console.error('❌ No suitable format found');
      return null;

    } catch (error) {
      console.error('❌ Error getting stream URL:', error);
      return null;
    }
  }

  /**
   * Extract video ID from YouTube URL
   */
  private static extractVideoId(url: string): string | null {
    // If already an ID (11 characters)
    if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
      return url;
    }

    // Extract from URL
    const match = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (match) {
      return match[1];
    }

    // Try short URL format (youtu.be/...)
    const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) {
      return shortMatch[1];
    }

    return null;
  }

  /**
   * Get video info (title, duration, thumbnail)
   */
  static async getVideoInfo(videoUrl: string) {
    try {
      const videoId = this.extractVideoId(videoUrl);
      if (!videoId) return null;

      const fullUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const info = await ytdl.getInfo(fullUrl);

      return {
        title: info.videoDetails.title,
        duration: parseInt(info.videoDetails.lengthSeconds),
        thumbnail: info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1].url,
        author: info.videoDetails.author.name,
        viewCount: parseInt(info.videoDetails.viewCount),
      };
    } catch (error) {
      console.error('❌ Error getting video info:', error);
      return null;
    }
  }
}














