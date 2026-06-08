# 📝 To-Do List Web Application

A beginner-friendly To-Do List application built with Node.js, Express, and vanilla JavaScript.

## 🚀 Features

- ✅ Add new tasks
- 📋 View all tasks
- 🗑️ Delete tasks
- 💾 Tasks are saved in `tasks.json` file
- 🎨 Beautiful, responsive UI
- 📱 Works on desktop and mobile

## 📁 Project Structure

```
TodoApp/
├── server.js          # Express server with API endpoints
├── tasks.json         # Database for storing tasks
├── package.json       # Project configuration and dependencies
├── public/            # Frontend files
│   ├── index.html    # User interface
│   ├── style.css     # Styling
│   └── app.js        # Frontend JavaScript logic
└── README.md          # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js installed on your computer ([Download here](https://nodejs.org/))

### Step 1: Install Dependencies

Open your terminal/command prompt in the project folder and run:

```bash
npm install
```

This will install:
- `express` - Web framework
- `cors` - Enables frontend-backend communication
- `body-parser` - Parses JSON data

### Step 2: Start the Server

```bash
npm start
```

You should see:
```
===================================
Server is running on http://localhost:3000
Press Ctrl+C to stop the server
===================================
```

### Step 3: Open the Application

Open your web browser and go to:
```
http://localhost:3000
```

## 🎯 How to Use

1. **Add a Task:**
   - Type your task in the input box
   - Click "➕ Add Task" or press Enter

2. **View Tasks:**
   - All tasks appear in the list below
   - Tasks show when they were created

3. **Delete a Task:**
   - Click the "🗑️ Delete" button on any task
   - Confirm the deletion

## 📚 API Endpoints

The server provides three API endpoints:

### 1. Get All Tasks
```http
GET http://localhost:3000/api/tasks
```
Returns all tasks in JSON format.

### 2. Add a Task
```http
POST http://localhost:3000/api/tasks
Content-Type: application/json

{
  "text": "Buy groceries"
}
```
Creates a new task and returns it.

### 3. Delete a Task
```http
DELETE http://localhost:3000/api/tasks/1234567890
```
Deletes the task with the specified ID.

## 🎨 Customization

### Change the Port

Edit `server.js` line 18:
```javascript
const PORT = 3000; // Change this number
```

### Modify Colors

Edit `public/style.css` to change:
- Background gradient (line 19)
- Button colors (line 117)
- Any other styles!

## 🐛 Troubleshooting

### "Cannot GET /" Error
- Make sure the server is running (`npm start`)
- Check you're visiting `http://localhost:3000`

### Tasks Not Saving
- Check `tasks.json` exists in the project folder
- Ensure you have write permissions

### Dependencies Not Installing
- Try `npm install --force`
- Make sure you have internet connection

## 📝 Learning Resources

This project is perfect for learning:
- **Express.js** - Web server framework
- **REST APIs** - Creating and consuming APIs
- **JSON** - Data storage format
- **Async/Await** - Modern JavaScript promises
- **DOM Manipulation** - Dynamic UI updates
- **CSS** - Styling and animations

## 🎓 Code Highlights

### Backend (server.js)
- Uses Express middleware for parsing JSON
- File system operations for data persistence
- RESTful API design principles

### Frontend (app.js)
- Fetch API for HTTP requests
- Event listeners for user interactions
- Dynamic DOM manipulation
- Error handling and user feedback

## 🚀 Next Steps to Improve

- Add task editing feature
- Implement task completion toggle
- Add task priorities
- Create task categories
- Add user authentication
- Use a real database (MongoDB/PostgreSQL)
- Deploy to a cloud platform (Heroku, Vercel)

## 💡 Tips for Beginners

1. **Read the comments** - Every file has detailed explanations
2. **Experiment** - Try modifying colors, texts, and styles
3. **Break things** - It's the best way to learn!
4. **Use browser DevTools** - Press F12 to inspect the app
5. **Check console logs** - See what's happening in the background

## 📄 License

This project is open source and available for educational purposes.

---

**Happy Coding!** 🎉

Built with ❤️ using Node.js, Express, and vanilla JavaScript
