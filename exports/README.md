# Database Export/Import

## Export Information
- **Export Date**: 2025-10-18T15:46:04.962Z
- **Database Name**: english-app
- **Total Records**: 128

## How to Import

### Method 1: Using the Import Script
```bash
# Make sure you're in the project root directory
node exports/import-db-data.js exports/db-export-2025-10-18.json
```

### Method 2: Manual Import
1. Make sure MongoDB is running
2. Update your `.env` file with the correct `MONGO_URI`
3. Run the import script

## Collections Exported
- **users**: 4 records
- **lessons**: 5 records
- **vocabulary**: 110 records
- **quizzes**: 0 records
- **videos**: 5 records
- **ranks**: 0 records
- **badges**: 0 records
- **userProgress**: 4 records
- **lessonResults**: 0 records
- **quizResults**: 0 records
- **translations**: 0 records
- **translationHistory**: 0 records
- **notifications**: 0 records
- **levels**: 0 records

## Notes
- This export includes all data from the database
- Make sure to backup your existing data before importing
- The import script will clear all existing data before importing
