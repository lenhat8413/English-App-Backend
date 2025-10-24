#!/usr/bin/env node

const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Import models (adjust paths as needed)
const User = require('../src/models/User');
const Lesson = require('../src/models/Lesson');
const Vocab = require('../src/models/Vocab');
const Quiz = require('../src/models/Quiz');
const Video = require('../src/models/Video');
const Rank = require('../src/models/Rank');
const Badge = require('../src/models/Badge');
const UserProgress = require('../src/models/UserProgress');
const LessonResult = require('../src/models/LessonResult');
const QuizResult = require('../src/models/QuizResult');
const Translation = require('../src/models/Translation');
const TranslationHistory = require('../src/models/TranslationHistory');
const Notification = require('../src/models/Notification');
const Level = require('../src/models/Level');

const models = {
  users: User,
  lessons: Lesson,
  vocabulary: Vocab,
  quizzes: Quiz,
  videos: Video,
  ranks: Rank,
  badges: Badge,
  userProgress: UserProgress,
  lessonResults: LessonResult,
  quizResults: QuizResult,
  translations: Translation,
  translationHistory: TranslationHistory,
  notifications: Notification,
  levels: Level
};

async function importDatabaseData(exportFile) {
  try {
    console.log('🚀 Starting database import...');
    
    // Connect to MongoDB
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/english-app';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Read export file
    console.log('📖 Reading export file...');
    const exportData = JSON.parse(fs.readFileSync(exportFile, 'utf8'));
    
    console.log('📊 Import metadata:');
    console.log('  Export Date:', exportData.metadata.exportDate);
    console.log('  Database Name:', exportData.metadata.databaseName);
    console.log('  Total Records:', exportData.metadata.totalRecords);

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    for (const [collectionName, model] of Object.entries(models)) {
      await model.deleteMany({});
      console.log('  ✅ Cleared', collectionName);
    }

    // Import data
    console.log('📦 Importing data...');
    let importedRecords = 0;
    
    for (const [collectionName, documents] of Object.entries(exportData.collections)) {
      if (documents.length > 0) {
        console.log('  📦 Importing', collectionName, '...');
        const model = models[collectionName];
        if (model) {
          await model.insertMany(documents);
          console.log('    ✅ Imported', documents.length, 'records');
          importedRecords += documents.length;
        } else {
          console.log('    ❌ Model not found for', collectionName);
        }
      }
    }

    console.log('✅ Import completed successfully!');
    console.log('📊 Total records imported:', importedRecords);

  } catch (error) {
    console.error('❌ Error importing database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Get export file from command line argument
const exportFile = process.argv[2];
if (!exportFile) {
  console.error('❌ Please provide export file path');
  console.log('Usage: node import-db-data.js <export-file-path>');
  process.exit(1);
}

importDatabaseData(exportFile);
