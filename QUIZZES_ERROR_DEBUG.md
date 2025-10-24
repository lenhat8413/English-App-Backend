# 🧪 **Test Quizzes API**

## **Test API Endpoint**

```bash
# Test quizzes API
curl -X GET http://localhost:4000/api/quizzes
```

## **Expected Response Format**

```json
[
  {
    "_id": "68fa61ec628329a838c6055d",
    "lesson": {
      "_id": "68fa61ec628329a838c604d8",
      "title": "Basic Greetings",
      "level": 1
    },
    "question": "How do you say \"xin chào\" in English?",
    "type": "multiple_choice",
    "options": ["Hello", "Goodbye", "Thank you", "Sorry"],
    "correctAnswer": "Hello",
    "explanation": "Hello is the common greeting in English.",
    "isActive": true,
    "pairs": [],
    "createdAt": "2025-10-23T17:12:12.255Z",
    "updatedAt": "2025-10-23T17:12:12.255Z"
  }
]
```

## **Potential Issues Fixed**

### **1. Null/Undefined Fields**
- ✅ **quiz.type**: Added `?.replace()` and fallback to 'Unknown'
- ✅ **quiz.question**: Added fallback to 'No question available'
- ✅ **quiz.lesson.title**: Added fallback to 'Unknown Lesson'
- ✅ **quiz.lesson.level**: Added fallback to '?'

### **2. Safety Checks Added**
```typescript
// Before: quiz.type.replace('_', ' ')
// After: quiz.type?.replace('_', ' ') || 'Unknown'

// Before: quiz.question
// After: quiz.question || 'No question available'

// Before: quiz.lesson.title
// After: quiz.lesson?.title || 'Unknown Lesson'
```

## **Test Steps**

### **1. Check Backend API**
```bash
curl -X GET http://localhost:4000/api/quizzes
```

### **2. Check Web Interface**
1. Open `http://localhost:5173/admin/quizzes`
2. Verify no "Cannot read properties of undefined" error
3. Check quiz cards display properly

### **3. Check Console Logs**
- Look for any remaining JavaScript errors
- Verify API calls are successful

## **Debugging**

### **If Still Getting Errors**
1. **Check browser console** for specific error lines
2. **Check network tab** for API response format
3. **Verify database** has proper quiz data
4. **Check populate** is working correctly

### **Common Issues**
- **Lesson reference broken**: Quiz references non-existent lesson
- **Missing fields**: Some quizzes missing required fields
- **API response format**: Different than expected

## **Expected Results**

### **✅ Success**
- Web page loads without errors
- Quiz cards display properly
- All quiz information shows correctly
- No console errors

### **❌ Still Failing**
- Check specific error message
- Verify API response format
- Check for missing data in database
