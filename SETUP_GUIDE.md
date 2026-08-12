# 🎯 Coding Master - Complete Setup Guide

Follow these steps to get Coding Master up and running on your computer.

## 📋 System Requirements

✅ Windows 10/11, macOS 10.14+, or Linux
✅ Minimum 4GB RAM
✅ 500MB disk space
✅ Internet connection for initial setup

## ✨ Step 1: Install Node.js

### Windows:
1. Go to https://nodejs.org/
2. Download LTS version (Recommended for most users)
3. Run the installer and follow steps
4. Check installation:
```bash
node --version
npm --version
```

### macOS:
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
```

### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install nodejs npm
```

## 💾 Step 2: Install MongoDB

### Windows:
1. Download from https://www.mongodb.com/try/download/community
2. Run installer with default settings
3. MongoDB will run as a Windows service automatically
4. Verify:
```bash
mongosh
> show databases
> exit
```

### macOS:
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify
mongosh
> show databases
> exit
```

### Linux (Ubuntu):
```bash
# Install
sudo apt-get install -y mongodb

# Start
sudo systemctl start mongodb

# Verify
mongosh
> show databases
> exit
```

## 📦 Step 3: Setup Coding Master

### 1. Extract the Project
```bash
# Extract CodingMaster-Project.zip
# Open terminal/command prompt in the extracted folder
cd CodingMaster-Project
```

### 2. Install Dependencies
```bash
npm install
```

**This will take 2-3 minutes.** Wait for it to complete.

### 3. Verify Installation
```bash
# Check if node_modules folder was created
dir node_modules          # Windows
ls -la node_modules       # Mac/Linux
```

### 4. Configure Environment (Optional)
The `.env` file is already configured for local development:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/coding-master
SESSION_SECRET=coding-master-secret
```

You only need to change these if:
- You want to use a different port
- You're connecting to MongoDB Atlas (cloud)

To use MongoDB Atlas:
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string from "Connect" button
4. Update `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/coding-master
```

## 🚀 Step 4: Start the Application

### Make sure MongoDB is running first!

```bash
# Start the server
npm start
```

**Expected output:**
```
✓ MongoDB connected successfully
🚀 Coding Master Server running on http://localhost:3000
📚 Visit http://localhost:3000 to start learning!
```

### Open in Browser
Go to: http://localhost:3000

## 🎓 Step 5: First Time Setup

### Create Your First Account

1. **As a Teacher:**
   - Click "Teacher Login"
   - Click "Create New Account"
   - Fill form with:
     - Full Name: Your Name
     - Email: teacher@example.com
     - Password: teacher123
     - Role: Teacher
   - Click Register

2. **As a Student:**
   - Click "Student Login"
   - Click "Create New Account"
   - Fill form with:
     - Full Name: Student Name
     - Email: student@example.com
     - Password: student123
     - Role: Student
   - Click Register

### Test the Platform (As Teacher)

1. Login as teacher
2. Click "Dashboard" → "Manage Tutorials"
3. Click "+ Add New Tutorial"
4. Fill in:
   ```
   Title: Introduction to HTML
   Description: Learn HTML basics
   Category: HTML
   Video URL: https://www.youtube.com/embed/qz0aGYrrlhU
   Duration: 30 minutes
   Level: Beginner
   ```
5. Click "Save Tutorial"

### Test Quiz Feature (As Teacher)

1. Go to "Manage Questions"
2. Add a question:
   ```
   Title: HTML Basics
   Question: What does HTML stand for?
   Options: HyperText Markup Language | etc
   Correct Answer: HyperText Markup Language
   ```
3. Go to "Manage Quizzes"
4. Create quiz with the question

### Test Student Features

1. Logout from teacher account
2. Login as student
3. View tutorials and practice questions
4. Take quiz and earn certificate!

## ⚙️ Advanced Configuration

### Change Port Number
Edit `.env`:
```
PORT=8080
```
Restart server: `npm start`
Access at: http://localhost:8080

### Use Different Database
Edit `.env`:
```
MONGODB_URI=mongodb://your-server:27017/your-database
```

### Enable Production Mode
Edit `.env`:
```
NODE_ENV=production
```

## 📱 Access from Other Devices

### Same Network:
1. Find your computer's IP:
   - Windows: `ipconfig` → Look for IPv4 Address
   - Mac/Linux: `ifconfig` → Look for inet
2. From other device: `http://YOUR_IP:3000`

### Example:
If your IP is 192.168.1.100:
- Access from phone/tablet: `http://192.168.1.100:3000`

## 🔧 Troubleshooting

### Problem: "MongoDB connection failed"
```
Solution:
1. Verify MongoDB is running
2. Check .env MONGODB_URI
3. Try: mongosh (should show > prompt)
```

### Problem: "Port 3000 already in use"
```
Solution (Windows):
netstat -ano | findstr :3000
taskkill /PID <PID> /F

Solution (Mac/Linux):
lsof -i :3000
kill -9 <PID>

Or change PORT in .env
```

### Problem: "Cannot find module 'express'"
```
Solution:
npm install
```

### Problem: White page/Nothing loading
```
Solution:
1. Check browser console: F12 → Console tab
2. Check server terminal for errors
3. Try: Ctrl+Shift+Delete (clear cache)
4. Restart server: npm start
```

### Problem: Can't connect to MongoDB Atlas
```
Solution:
1. Check connection string in .env
2. Whitelist your IP on MongoDB Atlas
3. Verify username/password
4. Try connecting with mongosh:
   mongosh "mongodb+srv://user:pass@cluster.mongodb.net/test"
```

## 🛑 Stop the Server

Press `Ctrl + C` in the terminal where server is running.

## ⏸️ Pause & Resume

To temporarily stop: `Ctrl + C`
To restart: `npm start`

## 📊 Monitor Database

### Using MongoDB Compass (GUI):
1. Download from: https://www.mongodb.com/products/compass
2. Connect to: `mongodb://localhost:27017`
3. Browse collections

### Using mongosh (CLI):
```bash
mongosh
> use coding-master
> db.users.find()
> db.tutorials.find()
> db.questions.find()
```

## 🔄 Reset Database

⚠️ **WARNING: This will delete all data!**

```bash
mongosh
> use coding-master
> db.dropDatabase()
> exit
```

## 📦 Backup Data

### Export MongoDB data:
```bash
mongodump --out ./backup
```

### Import from backup:
```bash
mongorestore ./backup
```

## 🎨 Customize Platform

### Change Colors:
Edit `public/css/style.css`:
```css
:root {
  --primary-color: #your-color;
  --secondary-color: #your-color;
}
```

### Change Logo:
Edit `public/index.html`:
```html
<a href="/" class="logo">Your Logo Here</a>
```

### Change Site Title:
Edit `public/index.html`:
```html
<title>Your Platform Name</title>
```

## 🚀 Next Steps

1. ✅ Create test content
2. ✅ Invite students
3. ✅ Configure quizzes
4. ✅ Generate certificates
5. ✅ Monitor progress

## 📞 Getting Help

**Check logs:**
- Server terminal shows real-time errors
- Browser console (F12) shows frontend errors
- MongoDB logs (mongosh) show database errors

**Common issues:** See Troubleshooting section

## 🎯 Goals Checklist

- [ ] Node.js installed
- [ ] MongoDB running
- [ ] Project installed (npm install)
- [ ] Server started (npm start)
- [ ] Accessed http://localhost:3000
- [ ] Created teacher account
- [ ] Created student account
- [ ] Added sample tutorial
- [ ] Added sample question
- [ ] Created sample quiz
- [ ] Student took quiz
- [ ] Certificate generated

## 🎉 Congratulations!

You've successfully set up Coding Master! 

**Start using:**
1. Access http://localhost:3000
2. Create accounts
3. Add content as teacher
4. Learn as student

**Need help?** Check README.md for detailed documentation.

---

**Happy Teaching & Learning!** 📚✨
