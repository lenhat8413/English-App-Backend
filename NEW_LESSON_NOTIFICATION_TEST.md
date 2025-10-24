# 🧪 **Test Script - New Lesson Notification**

## **Test API Endpoint**

### **1. Create New Lesson**
```bash
curl -X POST http://localhost:4000/api/lessons \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "title": "Test Lesson Notification",
    "description": "Testing notification system",
    "level": 3,
    "order": 1,
    "components": {
      "reading": {
        "content": "Test reading content",
        "questions": []
      },
      "listening": {
        "audioUrl": "https://example.com/audio.mp3",
        "transcript": "Test transcript",
        "questions": []
      },
      "quiz": {
        "questions": [
          {
            "question": "Test question?",
            "type": "multiple_choice",
            "options": ["A", "B", "C", "D"],
            "correctAnswer": "A"
          }
        ]
      }
    },
    "requiredScore": 80
  }'
```

### **2. Expected Response**
```json
{
  "_id": "...",
  "title": "Test Lesson Notification",
  "level": 3,
  "order": 1,
  "isUnlocked": false,
  "isCompleted": false,
  "components": { ... },
  "requiredScore": 80,
  "createdAt": "...",
  "updatedAt": "..."
}
```

### **3. Check Notifications**
```bash
# Get notifications for a student
curl -X GET http://localhost:4000/api/notifications \
  -H "Authorization: Bearer STUDENT_TOKEN"
```

### **4. Expected Notification**
```json
{
  "notifications": [
    {
      "_id": "...",
      "userId": "STUDENT_ID",
      "type": "lesson",
      "title": "New lesson available!",
      "message": "Lesson 3 is now open.",
      "isRead": false,
      "createdAt": "..."
    }
  ]
}
```

## **Backend Logs**

### **Expected Console Output**
```
✅ Sent new lesson notification to X students
```

### **Socket.io Events**
- Event: `notification.send`
- Data: `{ type: 'lesson', title: 'New lesson available!', message: 'Lesson X is now open.' }`

## **Mobile App Testing**

### **1. Check Notification Screen**
- Open mobile app
- Navigate to Notifications tab
- Should see new notification: "New lesson available! Lesson X is now open."

### **2. Real-time Updates**
- Keep mobile app open
- Create new lesson from web admin
- Notification should appear immediately without refresh

## **Features Implemented**

### ✅ **Automatic Notification**
- Triggers when lesson is created via `/api/lessons` POST
- Sends to all STUDENT users only
- Uses bulk insert for performance

### ✅ **Realtime Updates**
- Socket.io integration
- Immediate notification delivery
- No page refresh needed

### ✅ **Database Storage**
- Notifications saved to MongoDB
- Persistent across app restarts
- Read/unread status tracking

### ✅ **Error Handling**
- Notification errors don't fail lesson creation
- Graceful fallback if Socket.io unavailable
- Console logging for debugging

## **Customization Options**

### **Message Format**
```typescript
// Current format
title: 'New lesson available!'
message: `Lesson ${lesson.level} is now open.`

// Customizable options
title: '📚 Bài học mới!'
message: `Bài học "${lesson.title}" đã được mở.`
```

### **Target Users**
```typescript
// Current: Only students
const users = await User.find({ role: 'STUDENT' });

// Options:
// All users: await User.find({})
// Specific roles: await User.find({ role: { $in: ['STUDENT', 'TEACHER'] } })
// Active users: await User.find({ lastLogin: { $gte: new Date(Date.now() - 30*24*60*60*1000) } })
```

## **Performance Considerations**

### **Bulk Operations**
- Uses `Notification.insertMany()` for efficiency
- Single database query for all users
- Minimal memory usage

### **Socket.io Optimization**
- Only sends to connected users
- Efficient room-based delivery
- No unnecessary broadcasts

### **Error Isolation**
- Notification failures don't affect lesson creation
- Async processing prevents blocking
- Comprehensive error logging
