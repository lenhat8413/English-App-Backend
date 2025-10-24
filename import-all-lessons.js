/**
 * 🎬 IMPORT ALL LESSONS WITH SUBTITLES
 * 
 * Tạo và import tất cả lessons với:
 * - Daily Routine (đã có)
 * - First Time to Meet
 * - Giving Direction  
 * - Let's Do Something
 */

require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/english-app';

// ============================================================================
// 📝 ALL LESSONS DATA
// ============================================================================

const lessonsData = {
  'Daily Routine': {
    videoUrl: 'https://www.youtube.com/watch?v=MhkLJo6piNo',
    srt: `[00:00.000 --> 00:11.520]  Paul, you're late again.
[00:11.520 --> 00:12.520]  Sorry.
[00:12.520 --> 00:13.520]  I never get up before 8.45.
[00:13.520 --> 00:14.520]  8.45?
[00:14.520 --> 00:15.520]  That's late.
[00:15.520 --> 00:17.520]  What time do you get up?
[00:17.520 --> 00:18.520]  5 a.m.
[00:18.520 --> 00:19.520]  5 a.m.?
[00:19.520 --> 00:20.520]  That's early!
[00:20.520 --> 00:23.000]  What do you do in the morning?
[00:23.000 --> 00:29.960]  Well, after I get up, I usually make breakfast, take out the garbage, do the laundry, do
[00:29.960 --> 00:31.120]  the laundry.
[00:31.120 --> 00:32.120]  The laundry?
[00:32.120 --> 00:33.120]  Yes.
[00:33.120 --> 00:37.680]  Then I read the newspaper, check my e-mail, sometimes I take a nap.
[00:37.680 --> 00:39.400]  You take a nap in the morning.
[00:39.400 --> 00:41.400]  Just 15 minutes.
[00:41.400 --> 00:47.560]  On Monday, Wednesday and Friday, I exercise, and on the other days I clean the house.
[00:47.560 --> 00:52.520]  Then I take a shower, get dressed, put on my makeup, and go to work.
[00:52.520 --> 00:53.720]  Wow.
[00:53.720 --> 00:55.440]  You never sleep late.
[00:55.440 --> 00:58.000]  On the weekends, I sleep till 6.
[00:58.000 --> 00:59.800]  That's real.
[00:59.800 --> 01:02.080]  You do laundry in the morning.
[01:02.080 --> 01:03.080]  And the evening.
[01:03.080 --> 01:04.080]  Why?
[01:04.080 --> 01:06.280]  When do you do the laundry?
[01:06.280 --> 01:09.080]  Usually in March and September.`,
    vocabulary: [
      { word: 'routine', pronunciation: { us: '/ruːˈtiːn/', uk: '/ruːˈtiːn/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Thói quen, công việc thường ngày', example: 'My daily routine includes exercise and reading.', translation: 'Thói quen hàng ngày của tôi bao gồm tập thể dục và đọc sách.' }], cefrLevel: 'A2' },
      { word: 'get up', pronunciation: { us: '/ɡet ʌp/', uk: '/ɡet ʌp/' }, definitions: [{ partOfSpeech: 'phrasal verb', meaning: 'Thức dậy, dậy khỏi giường', example: 'I usually get up at 7 AM.', translation: 'Tôi thường dậy lúc 7 giờ sáng.' }], cefrLevel: 'A1' },
      { word: 'breakfast', pronunciation: { us: '/ˈbrekfəst/', uk: '/ˈbrekfəst/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Bữa sáng', example: 'I make breakfast every morning.', translation: 'Tôi làm bữa sáng mỗi buổi sáng.' }], cefrLevel: 'A1' },
      { word: 'garbage', pronunciation: { us: '/ˈɡɑːrbɪdʒ/', uk: '/ˈɡɑːbɪdʒ/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Rác, rác thải', example: 'Please take out the garbage.', translation: 'Hãy đổ rác đi.' }], cefrLevel: 'A2' },
      { word: 'laundry', pronunciation: { us: '/ˈlɔːndri/', uk: '/ˈlɔːndri/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Giặt giũ, quần áo cần giặt', example: 'I do the laundry twice a week.', translation: 'Tôi giặt quần áo hai lần một tuần.' }], cefrLevel: 'A2' },
      { word: 'nap', pronunciation: { us: '/næp/', uk: '/næp/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Giấc ngủ ngắn (ban ngày)', example: 'I take a nap after lunch.', translation: 'Tôi ngủ trưa sau bữa trưa.' }], cefrLevel: 'B1' },
      { word: 'exercise', pronunciation: { us: '/ˈeksərsaɪz/', uk: '/ˈeksəsaɪz/' }, definitions: [{ partOfSpeech: 'verb', meaning: 'Tập thể dục', example: 'I exercise three times a week.', translation: 'Tôi tập thể dục ba lần một tuần.' }], cefrLevel: 'A2' },
      { word: 'shower', pronunciation: { us: '/ˈʃaʊər/', uk: '/ˈʃaʊə(r)/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Tắm vòi sen', example: 'I take a shower every morning.', translation: 'Tôi tắm vòi sen mỗi buổi sáng.' }], cefrLevel: 'A1' },
      { word: 'makeup', pronunciation: { us: '/ˈmeɪkʌp/', uk: '/ˈmeɪkʌp/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Trang điểm', example: 'She puts on makeup before work.', translation: 'Cô ấy trang điểm trước khi đi làm.' }], cefrLevel: 'A2' },
      { word: 'weekends', pronunciation: { us: '/ˈwiːkendz/', uk: '/ˈwiːkendz/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Cuối tuần', example: 'I relax on the weekends.', translation: 'Tôi thư giãn vào cuối tuần.' }], cefrLevel: 'A1' }
    ],
    quiz: [
      { type: 'multiple_choice', question: 'What time does Paul usually get up?', context: 'Based on the conversation about daily routine', options: ['5 a.m.', '8:45 a.m.', '7 a.m.', '6 a.m.'], correctAnswer: '5 a.m.', explanation: 'Paul says "I never get up before 8.45" but then mentions "5 a.m." as his actual wake-up time.', difficulty: 'easy' },
      { type: 'fill_in_blank', question: 'Complete the sentence: "I usually make breakfast, take out the _____, do the laundry."', context: 'Daily morning activities', correctAnswer: 'garbage', explanation: 'The correct word is "garbage" - taking out the garbage is a common morning routine.', difficulty: 'medium' },
      { type: 'multiple_choice', question: 'On which days does Paul exercise?', context: 'Paul\'s weekly exercise schedule', options: ['Monday, Wednesday, Friday', 'Tuesday, Thursday, Saturday', 'Every day', 'Only weekends'], correctAnswer: 'Monday, Wednesday, Friday', explanation: 'Paul specifically mentions "On Monday, Wednesday and Friday, I exercise".', difficulty: 'medium' },
      { type: 'fill_in_blank', question: 'Complete: "On the weekends, I sleep till _____."', context: 'Weekend sleeping habits', correctAnswer: '6', explanation: 'Paul says "On the weekends, I sleep till 6" (meaning 6 a.m.).', difficulty: 'easy' },
      { type: 'multiple_choice', question: 'What does Paul do after taking a shower?', context: 'Paul\'s morning routine sequence', options: ['Go to work immediately', 'Get dressed, put on makeup, then go to work', 'Take a nap', 'Read the newspaper'], correctAnswer: 'Get dressed, put on makeup, then go to work', explanation: 'Paul\'s sequence is: "take a shower, get dressed, put on my makeup, and go to work".', difficulty: 'hard' }
    ]
  },

  'First Time to Meet': {
    videoUrl: 'https://www.youtube.com/watch?v=example1',
    srt: `[00:00.000 --> 00:10.520]  Alex. Hey. Hey. This is my friend Bob. He's from England.
[00:10.520 --> 00:19.800]  Oh, hey. Um, excuse me, okay? Sit down, please.
[00:19.800 --> 00:23.920]  What city in England do you come from? I come from London. Have you ever been there?
[00:23.920 --> 00:31.920]  No, I've never been. I hope to go someday. You can, if you have true desire.
[00:31.920 --> 00:37.920]  Have you been here a long time? I've been here for about seven years. How about you?
[00:37.920 --> 00:42.920]  Oh, I've been here all my life. Why have you stayed here such a long time?
[00:42.920 --> 00:48.920]  I've stayed here for many reasons. Stated for many reasons. Are you married?
[00:48.920 --> 00:54.920]  Yes, I am. Is your wife beautiful? Would you like to see a picture of my wife?
[00:54.920 --> 00:57.920]  That would be nice.
[01:00.920 --> 01:07.920]  Oh, she's very lovely. Is she from around here?
[01:07.920 --> 01:12.920]  Thank you. Yes, she is from here. Do you have any children?
[01:12.920 --> 01:17.920]  No, no children yet, but certainly in the future. Where do you work?
[01:17.920 --> 01:23.920]  I work at the newspaper. Wow, the newspaper. What do you do there?
[01:23.920 --> 01:34.920]  I am a reporter.`,
    vocabulary: [
      { word: 'introduce', pronunciation: { us: '/ˌɪntrəˈduːs/', uk: '/ˌɪntrəˈdjuːs/' }, definitions: [{ partOfSpeech: 'verb', meaning: 'Giới thiệu', example: 'Let me introduce my friend.', translation: 'Để tôi giới thiệu bạn tôi.' }], cefrLevel: 'A2' },
      { word: 'married', pronunciation: { us: '/ˈmærid/', uk: '/ˈmærid/' }, definitions: [{ partOfSpeech: 'adjective', meaning: 'Đã kết hôn', example: 'Are you married?', translation: 'Bạn đã kết hôn chưa?' }], cefrLevel: 'A1' },
      { word: 'reporter', pronunciation: { us: '/rɪˈpɔːrtər/', uk: '/rɪˈpɔːtə(r)/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Phóng viên, nhà báo', example: 'I am a reporter.', translation: 'Tôi là phóng viên.' }], cefrLevel: 'A2' },
      { word: 'newspaper', pronunciation: { us: '/ˈnuːzpeɪpər/', uk: '/ˈnjuːzpeɪpə(r)/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Báo giấy', example: 'I work at the newspaper.', translation: 'Tôi làm ở tòa báo.' }], cefrLevel: 'A1' },
      { word: 'desire', pronunciation: { us: '/dɪˈzaɪər/', uk: '/dɪˈzaɪə(r)/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Mong muốn, khát khao', example: 'If you have true desire, you can achieve it.', translation: 'Nếu bạn có khát khao thật sự, bạn có thể đạt được.' }], cefrLevel: 'B1' },
      { word: 'lovely', pronunciation: { us: '/ˈlʌvli/', uk: '/ˈlʌvli/' }, definitions: [{ partOfSpeech: 'adjective', meaning: 'Đáng yêu, xinh đẹp', example: 'She is very lovely.', translation: 'Cô ấy rất đáng yêu.' }], cefrLevel: 'A2' }
    ],
    quiz: [
      { type: 'multiple_choice', question: 'Where is Bob from?', context: 'Introduction conversation', options: ['London', 'New York', 'Paris', 'Tokyo'], correctAnswer: 'London', explanation: 'Bob says "I come from London".', difficulty: 'easy' },
      { type: 'fill_in_blank', question: 'Complete: "I am a _____."', context: 'Job description', correctAnswer: 'reporter', explanation: 'Bob works as a reporter at the newspaper.', difficulty: 'medium' },
      { type: 'multiple_choice', question: 'How long has Bob been here?', context: 'Duration of stay', options: ['Seven years', 'Five years', 'Ten years', 'Three years'], correctAnswer: 'Seven years', explanation: 'Bob mentions "I\'ve been here for about seven years".', difficulty: 'easy' },
      { type: 'multiple_choice', question: 'Is Bob married?', context: 'Personal information', options: ['Yes', 'No', 'Not mentioned', 'Divorced'], correctAnswer: 'Yes', explanation: 'Bob answers "Yes, I am" when asked if he is married.', difficulty: 'easy' },
      { type: 'fill_in_blank', question: 'Complete: "She is very _____."', context: 'Describing appearance', correctAnswer: 'lovely', explanation: 'The speaker describes Bob\'s wife as "very lovely".', difficulty: 'medium' }
    ]
  },

  'Giving Direction': {
    videoUrl: 'https://www.youtube.com/watch?v=example2',
    srt: `[00:00.000 --> 00:05.000]  The Red Café
[00:17.000 --> 00:20.000]  Excuse me. How do I get to the Red Café?
[00:20.000 --> 00:23.000]  The Red Café? Let's see.
[00:24.000 --> 00:26.000]  Go to the corner and turn left.
[00:26.000 --> 00:27.000]  Left.
[00:27.000 --> 00:30.000]  Go two blocks and turn right.
[00:30.000 --> 00:31.000]  Right.
[00:31.000 --> 00:34.000]  Around the corner is a train station.
[00:34.000 --> 00:35.000]  Take the train.
[00:35.000 --> 00:37.000]  Don't take the train.
[00:37.000 --> 00:42.000]  Go through the station, across the street, to the bookstore.
[00:42.000 --> 00:45.000]  Next to the bookstore is a pharmacy.
[00:45.000 --> 00:48.000]  Next to the pharmacy is the Red Café.
[00:48.000 --> 00:49.000]  Yes.
[00:49.000 --> 00:50.000]  Got it?
[00:51.000 --> 00:53.000]  Let's do it again.
[00:53.000 --> 00:55.000]  Corner.
[00:55.000 --> 00:56.000]  Left.
[00:56.000 --> 00:57.000]  Two blocks.
[00:57.000 --> 00:58.000]  Right.
[00:58.000 --> 01:00.000]  Around the corner.
[01:00.000 --> 01:01.000]  Don't take the train.
[01:01.000 --> 01:08.000]  Go through the station, across the street, bookstore, pharmacy, Red Café.
[01:08.000 --> 01:09.000]  Thank you very much.
[01:09.000 --> 01:11.000]  You're very welcome.`,
    vocabulary: [
      { word: 'direction', pronunciation: { us: '/dəˈrekʃən/', uk: '/dəˈrekʃn/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Phương hướng, chỉ đường', example: 'Can you give me directions?', translation: 'Bạn có thể chỉ đường cho tôi không?' }], cefrLevel: 'A2' },
      { word: 'corner', pronunciation: { us: '/ˈkɔːrnər/', uk: '/ˈkɔːnə(r)/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Góc đường', example: 'Turn left at the corner.', translation: 'Rẽ trái ở góc đường.' }], cefrLevel: 'A2' },
      { word: 'turn left', pronunciation: { us: '/tɜːrn left/', uk: '/tɜːn left/' }, definitions: [{ partOfSpeech: 'phrase', meaning: 'Rẽ trái', example: 'Turn left at the traffic light.', translation: 'Rẽ trái ở đèn giao thông.' }], cefrLevel: 'A1' },
      { word: 'turn right', pronunciation: { us: '/tɜːrn raɪt/', uk: '/tɜːn raɪt/' }, definitions: [{ partOfSpeech: 'phrase', meaning: 'Rẽ phải', example: 'Turn right at the next street.', translation: 'Rẽ phải ở đường tiếp theo.' }], cefrLevel: 'A1' },
      { word: 'block', pronunciation: { us: '/blɑːk/', uk: '/blɒk/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Khu nhà (đơn vị đo khoảng cách)', example: 'Go two blocks.', translation: 'Đi hai khu nhà.' }], cefrLevel: 'A2' },
      { word: 'station', pronunciation: { us: '/ˈsteɪʃən/', uk: '/ˈsteɪʃn/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Nhà ga', example: 'The train station is around the corner.', translation: 'Nhà ga tàu hỏa ở quanh góc.' }], cefrLevel: 'A1' },
      { word: 'pharmacy', pronunciation: { us: '/ˈfɑːrməsi/', uk: '/ˈfɑːməsi/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Hiệu thuốc', example: 'Next to the pharmacy is a café.', translation: 'Bên cạnh hiệu thuốc là một quán cà phê.' }], cefrLevel: 'A2' },
      { word: 'bookstore', pronunciation: { us: '/ˈbʊkstɔːr/', uk: '/ˈbʊkstɔː(r)/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Hiệu sách', example: 'There is a bookstore on Main Street.', translation: 'Có một hiệu sách trên đường Main.' }], cefrLevel: 'A2' }
    ],
    quiz: [
      { type: 'multiple_choice', question: 'What is the destination?', context: 'Direction giving', options: ['Red Café', 'Blue Café', 'Green Café', 'Yellow Café'], correctAnswer: 'Red Café', explanation: 'The person is asking for directions to the Red Café.', difficulty: 'easy' },
      { type: 'fill_in_blank', question: 'Complete: "Go to the corner and turn _____."', context: 'Direction instruction', correctAnswer: 'left', explanation: 'The instruction is to turn left at the corner.', difficulty: 'easy' },
      { type: 'multiple_choice', question: 'How many blocks should you go?', context: 'Distance instruction', options: ['Two blocks', 'Three blocks', 'One block', 'Four blocks'], correctAnswer: 'Two blocks', explanation: 'The instruction says "Go two blocks and turn right".', difficulty: 'easy' },
      { type: 'multiple_choice', question: 'What is next to the bookstore?', context: 'Location sequence', options: ['Pharmacy', 'Station', 'Café', 'School'], correctAnswer: 'Pharmacy', explanation: 'The sequence is: bookstore → pharmacy → Red Café.', difficulty: 'medium' },
      { type: 'fill_in_blank', question: 'Complete: "Don\'t take the _____."', context: 'Transportation instruction', correctAnswer: 'train', explanation: 'The instruction specifically says "Don\'t take the train".', difficulty: 'medium' }
    ]
  },

  "Let's Do Something": {
    videoUrl: 'https://www.youtube.com/watch?v=example3',
    srt: `[00:00.000 --> 00:13.000]  Unit 13. What would you like to do?
[00:13.000 --> 00:16.000]  Now how do you actually get these kids to come on to the site?
[00:16.000 --> 00:24.000]  That's part of what's interesting. It's not a consumer model, if you will, but instead what we do is we go to the district.
[00:24.000 --> 00:27.000]  I'm bored. Let's do something.
[00:27.000 --> 00:29.000]  What do you want to do?
[00:29.000 --> 00:32.000]  I don't know. Anything is fine.
[00:32.000 --> 00:35.000]  Let's go see a movie.
[00:35.000 --> 00:40.000]  No. I went to see three movies this week.
[00:40.000 --> 00:43.000]  Three? Wow. Why so many?
[00:43.000 --> 00:46.000]  Because I was bored all week.
[00:46.000 --> 00:50.000]  Well, do you want to play some sports?
[00:50.000 --> 00:54.000]  No. I don't want to play any sports.
[00:54.000 --> 00:57.000]  Why not? Sports are fun.
[00:57.000 --> 01:01.000]  Well, I don't want to run around and get all hot.
[01:01.000 --> 01:05.000]  Yeah, it's kind of hot.
[01:05.000 --> 01:08.000]  How about shopping? You want to go shopping?
[01:08.000 --> 01:13.000]  I like shopping, but I have to watch my money until the end of the month.
[01:13.000 --> 01:16.000]  Well, we can go eat dinner.
[01:16.000 --> 01:21.000]  Dinner is a good idea. Where would you like to eat?
[01:21.000 --> 01:25.000]  I heard about this new Japanese restaurant down at the mall.
[01:25.000 --> 01:28.000]  Is it expensive?
[01:28.000 --> 01:32.000]  It's not too expensive, but it's not cheap.
[01:32.000 --> 01:36.000]  Okay, well, that sounds good.
[01:36.000 --> 01:41.000]  And when we're finished, we can go window shopping.
[01:41.000 --> 01:44.000]  That sounds like fun.
[01:44.000 --> 01:49.000]  And if we want, we can play some indoor air-conditioned sports.
[01:49.000 --> 01:53.000]  Really? Which sport has air conditioning?
[01:53.000 --> 01:56.000]  Bowling. Bowling.
[01:56.000 --> 02:00.000]  Right. Great. Let's go.
[02:00.000 --> 02:03.000]  Okay.`,
    vocabulary: [
      { word: 'bored', pronunciation: { us: '/bɔːrd/', uk: '/bɔːd/' }, definitions: [{ partOfSpeech: 'adjective', meaning: 'Chán, buồn chán', example: "I'm bored. Let's do something.", translation: 'Tôi chán quá. Hãy làm gì đó đi.' }], cefrLevel: 'A1' },
      { word: 'movie', pronunciation: { us: '/ˈmuːvi/', uk: '/ˈmuːvi/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Phim, rạp chiếu phim', example: "Let's go see a movie.", translation: 'Hãy đi xem phim.' }], cefrLevel: 'A1' },
      { word: 'shopping', pronunciation: { us: '/ˈʃɑːpɪŋ/', uk: '/ˈʃɒpɪŋ/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Mua sắm', example: 'Do you want to go shopping?', translation: 'Bạn muốn đi mua sắm không?' }], cefrLevel: 'A1' },
      { word: 'expensive', pronunciation: { us: '/ɪkˈspensɪv/', uk: '/ɪkˈspensɪv/' }, definitions: [{ partOfSpeech: 'adjective', meaning: 'Đắt đỏ', example: 'Is it expensive?', translation: 'Nó có đắt không?' }], cefrLevel: 'A1' },
      { word: 'cheap', pronunciation: { us: '/tʃiːp/', uk: '/tʃiːp/' }, definitions: [{ partOfSpeech: 'adjective', meaning: 'Rẻ', example: "It's not cheap.", translation: 'Nó không rẻ.' }], cefrLevel: 'A2' },
      { word: 'restaurant', pronunciation: { us: '/ˈrestərɑːnt/', uk: '/ˈrestrɒnt/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Nhà hàng', example: 'I heard about a new restaurant.', translation: 'Tôi nghe nói về một nhà hàng mới.' }], cefrLevel: 'A1' },
      { word: 'mall', pronunciation: { us: '/mɔːl/', uk: '/mɔːl/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Trung tâm mua sắm', example: 'The restaurant is down at the mall.', translation: 'Nhà hàng ở dưới trung tâm mua sắm.' }], cefrLevel: 'A2' },
      { word: 'bowling', pronunciation: { us: '/ˈboʊlɪŋ/', uk: '/ˈbəʊlɪŋ/' }, definitions: [{ partOfSpeech: 'noun', meaning: 'Bowling (môn thể thao)', example: 'Bowling has air conditioning.', translation: 'Bowling có máy lạnh.' }], cefrLevel: 'A2' },
      { word: 'window shopping', pronunciation: { us: '/ˈwɪndoʊ ˈʃɑːpɪŋ/', uk: '/ˈwɪndəʊ ˈʃɒpɪŋ/' }, definitions: [{ partOfSpeech: 'phrase', meaning: 'Đi xem hàng (không mua)', example: 'We can go window shopping.', translation: 'Chúng ta có thể đi xem hàng.' }], cefrLevel: 'B1' }
    ],
    quiz: [
      { type: 'multiple_choice', question: 'How many movies did the person see this week?', context: 'Entertainment activities', options: ['Three', 'Two', 'One', 'Four'], correctAnswer: 'Three', explanation: 'The person says "I went to see three movies this week".', difficulty: 'easy' },
      { type: 'fill_in_blank', question: 'Complete: "I\'m _____. Let\'s do something."', context: 'Feeling bored', correctAnswer: 'bored', explanation: 'The person expresses feeling bored and wanting to do something.', difficulty: 'easy' },
      { type: 'multiple_choice', question: 'Why doesn\'t the person want to play sports?', context: 'Sports preference', options: ['Doesn\'t want to get hot', 'Too tired', 'Too expensive', 'Too far'], correctAnswer: 'Doesn\'t want to get hot', explanation: 'The person says "I don\'t want to run around and get all hot".', difficulty: 'medium' },
      { type: 'multiple_choice', question: 'What type of restaurant do they choose?', context: 'Restaurant selection', options: ['Japanese', 'Chinese', 'Italian', 'Mexican'], correctAnswer: 'Japanese', explanation: 'They mention "this new Japanese restaurant down at the mall".', difficulty: 'easy' },
      { type: 'fill_in_blank', question: 'Complete: "Which sport has air conditioning? _____."', context: 'Indoor sports', correctAnswer: 'Bowling', explanation: 'The answer is "Bowling" - the sport that has air conditioning.', difficulty: 'medium' }
    ]
  }
};

// ============================================================================
// 🔧 PARSE SRT TO JSON
// ============================================================================

function parseSRT(srtText) {
  const lines = srtText.split('\n').filter(line => line.trim());
  const subtitles = [];
  let id = 0;

  for (const line of lines) {
    const match = line.match(/\[(\d{2}):(\d{2})\.(\d{3}) --> (\d{2}):(\d{2})\.(\d{3})\]\s*(.+)/);
    
    if (match) {
      const startMin = parseInt(match[1]);
      const startSec = parseInt(match[2]);
      const startMs = parseInt(match[3]);
      const endMin = parseInt(match[4]);
      const endSec = parseInt(match[5]);
      const endMs = parseInt(match[6]);
      const text = match[7].trim();

      const start = startMin * 60 + startSec + startMs / 1000;
      const end = endMin * 60 + endSec + endMs / 1000;
      const duration = end - start;

      subtitles.push({
        id: id++,
        start: parseFloat(start.toFixed(3)),
        duration: parseFloat(duration.toFixed(3)),
        text: text,
        words: []
      });
    }
  }

  return subtitles;
}

// ============================================================================
// 💾 IMPORT ALL LESSONS
// ============================================================================

async function importAllLessons() {
  try {
    console.log('📚 IMPORTING ALL LESSONS WITH SUBTITLES\n');
    console.log('════════════════════════════════════════════════\n');

    // Connect to MongoDB
    console.log('📦 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;

    let totalLessons = 0;
    let totalVideos = 0;
    let totalSubtitles = 0;
    let totalVocabulary = 0;
    let totalQuizzes = 0;

    // Process each lesson
    for (const [lessonTitle, data] of Object.entries(lessonsData)) {
      console.log(`\n📚 Processing: ${lessonTitle}`);
      console.log('─'.repeat(60));

      // Parse subtitles
      console.log('   📝 Parsing subtitles...');
      const subtitles = parseSRT(data.srt);
      console.log(`   ✅ Parsed ${subtitles.length} subtitle segments`);

      // Check if lesson already exists
      const existingLesson = await db.collection('lessons').findOne({
        title: lessonTitle
      });

      let lessonId;
      if (existingLesson) {
        console.log(`   ✅ Lesson already exists: ${lessonTitle}`);
        lessonId = existingLesson._id;
      } else {
        // Create Lesson
        console.log('   📚 Creating lesson...');
        const lessonData = {
          title: lessonTitle,
          description: `Learn ${lessonTitle.toLowerCase()} through interactive video lessons.`,
          level: 1,
          order: totalLessons + 1,
          isUnlocked: true,
          isPublished: true,
          components: {
            reading: {
              content: subtitles.map(s => s.text).join(' '),
              highlightedWords: [],
              contextualTranslationEnabled: true,
              manualTranslationEnabled: true
            },
            listening: {
              audioUrl: data.videoUrl,
              exerciseType: 'dialogue_understanding',
              questions: []
            },
            quiz: {
              questions: data.quiz,
              passingScore: 80,
              timeLimit: 10
            }
          },
          requiredScore: 80,
          unlockNextLesson: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const lessonResult = await db.collection('lessons').insertOne(lessonData);
        lessonId = lessonResult.insertedId;
        console.log(`   ✅ Created lesson: ${lessonTitle} (ID: ${lessonId})`);
        totalLessons++;
      }

      // Check if video already exists
      const existingVideo = await db.collection('videos').findOne({
        title: { $regex: new RegExp(lessonTitle, 'i') }
      });

      if (existingVideo) {
        console.log(`   ✅ Video already exists: ${existingVideo.title}`);
        // Update existing video with subtitles and vocabulary
        await db.collection('videos').updateOne(
          { _id: existingVideo._id },
          {
            $set: {
              subtitles: subtitles,
              wordDefinitions: data.vocabulary,
              updatedAt: new Date()
            }
          }
        );
        console.log(`   ✅ Updated video with subtitles & vocabulary`);
      } else {
        // Create Video
        console.log('   🎬 Creating video...');
        const videoData = {
          title: `${lessonTitle} Conversation`,
          description: `A conversation about ${lessonTitle.toLowerCase()}`,
          lesson: lessonId,
          videoUrl: data.videoUrl,
          thumbnailUrl: `https://img.youtube.com/vi/${data.videoUrl.split('v=')[1]}/maxresdefault.jpg`,
          duration: Math.max(...subtitles.map(s => s.start + s.duration)),
          transcript: data.srt,
          subtitles: subtitles,
          wordDefinitions: data.vocabulary,
          isActive: true,
          order: totalVideos + 1,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const videoResult = await db.collection('videos').insertOne(videoData);
        console.log(`   ✅ Created video: ${videoData.title} (ID: ${videoResult.insertedId})`);
        totalVideos++;
      }

      // Create Vocabulary entries
      console.log('   📚 Creating vocabulary entries...');
      const vocabPromises = data.vocabulary.map(vocab => {
        const vocabData = {
          word: vocab.word,
          meaning: vocab.definitions[0].meaning,
          phonetic: vocab.pronunciation.us,
          pronunciationUS: vocab.pronunciation.us,
          pronunciationUK: vocab.pronunciation.uk,
          partOfSpeech: vocab.definitions[0].partOfSpeech,
          example: vocab.definitions[0].example,
          exampleTranslation: vocab.definitions[0].translation,
          lesson: lessonId,
          level: vocab.cefrLevel,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        return db.collection('vocabs').insertOne(vocabData);
      });

      await Promise.all(vocabPromises);
      console.log(`   ✅ Created ${data.vocabulary.length} vocabulary entries`);

      // Create Quiz
      console.log('   🧠 Creating quiz...');
      const quizData = {
        title: `${lessonTitle} Quiz`,
        description: `Test your understanding of ${lessonTitle.toLowerCase()}`,
        lesson: lessonId,
        questions: data.quiz,
        passingScore: 80,
        timeLimit: 10,
        maxAttempts: 3,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const quizResult = await db.collection('quizzes').insertOne(quizData);
      console.log(`   ✅ Created quiz: ${quizData.title} (ID: ${quizResult.insertedId})`);
      totalQuizzes++;

      totalSubtitles += subtitles.length;
      totalVocabulary += data.vocabulary.length;

      console.log(`   📊 Summary: ${subtitles.length} subtitles, ${data.vocabulary.length} words, ${data.quiz.length} questions`);
    }

    console.log('\n════════════════════════════════════════════════');
    console.log('✅ ALL IMPORTS COMPLETED!\n');
    console.log('📊 TOTAL SUMMARY:');
    console.log(`   📚 Lessons: ${totalLessons} created`);
    console.log(`   🎬 Videos: ${totalVideos} created`);
    console.log(`   📝 Subtitles: ${totalSubtitles} segments`);
    console.log(`   📚 Vocabulary: ${totalVocabulary} words`);
    console.log(`   🧠 Quizzes: ${totalQuizzes} created`);

    // Show final status
    console.log('\n📋 ALL LESSONS STATUS:\n');
    const allLessons = await db.collection('lessons').find({}).sort({ order: 1 }).toArray();
    
    allLessons.forEach((lesson, i) => {
      console.log(`✅ ${i + 1}. ${lesson.title} (Level ${lesson.level})`);
    });

    console.log('\n🎉 All lessons are now available in the app!');
    console.log('📱 Ready to use in mobile and web applications!\n');

  } catch (error) {
    console.error('\n❌ ERROR:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

// Run
importAllLessons();
