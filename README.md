# 💻 Coding Master - Learning Platform

A comprehensive web-based learning platform for coding tutorials, practice questions, quizzes, and certificate generation. Built with Node.js, Express, MongoDB, and vanilla JavaScript.

## 🌟 Features

✅ **User Authentication**
- Separate login/registration for Teachers and Students
- Secure password encryption with bcryptjs
- Session-based authentication

✅ **For Students**
- Browse and enroll in tutorial videos
- Practice with coding questions
- Take quizzes and earn certificates
- Track learning progress
- View and verify certificates

✅ **For Teachers (Admin)**
- Create and manage tutorials
- Add and edit practice questions
- Create and configure quizzes
- Generate certificates for passing students
- Manage student progress
- Revoke certificates if needed

✅ **Content Management**
- Multiple categories: HTML, CSS, JavaScript, React, Node.js, MongoDB
- Difficulty levels: Easy, Medium, Hard
- Video integration
- Detailed explanations and notes

✅ **Certificates**
- Automatic generation for passed quizzes
- Verification system
- Certificate numbers and expiry dates
- Revocation capability

## 📋 Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** (comes with Node.js)

## 🚀 Quick Start

### 1. Install MongoDB

**Windows:**
- Download from [mongodb.com](https://www.mongodb.com/try/download/community)
- Follow the installer
- MongoDB runs on `mongodb://localhost:27017` by default

**Mac (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

**Verify MongoDB is running:**
```bash
mongosh  # or mongo
> show databases
```

### 2. Setup Coding Master

**Step 1: Extract/Clone the project**
```bash
cd CodingMaster-Project
```

**Step 2: Install dependencies**
```bash
npm install
```

**Step 3: Configure environment variables**
Edit the `.env` file (already created):
```
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/coding-master
SESSION_SECRET=your-secret-key-here
```

**Step 4: Start the application**
```bash
npm start
```

The server will start on `http://localhost:3000`

```
🚀 Coding Master Server running on http://localhost:3000
📚 Visit http://localhost:3000 to start learning!
```

## 📖 Project Structure

```
CodingMaster-Project/
├── models/                 # Database schemas
│   ├── User.js
│   ├── Tutorial.js
│   ├── Question.js
│   ├── Quiz.js
│   └── Certificate.js
├── routes/                 # API endpoints
│   ├── auth.js
│   ├── tutorials.js
│   ├── questions.js
│   ├── quiz.js
│   └── certificates.js
├── middleware/             # Custom middleware
│   └── auth.js
├── public/                 # Frontend files
│   ├── index.html         # Home page
│   ├── css/
│   │   └── style.css      # Main stylesheet
│   ├── js/
│   │   ├── app.js         # Main app logic
│   │   ├── student-dashboard.js
│   │   └── teacher-dashboard.js
│   └── pages/
│       ├── student-dashboard.html
│       └── teacher-dashboard.html
├── server.js              # Main server file
├── package.json           # Dependencies
├── .env                   # Environment config
└── README.md             # This file
```

## 🔐 Default Roles

### Teacher (Admin)
- Email: teacher@example.com
- Password: teacher123
- Abilities: Create/edit tutorials, questions, quizzes, manage certificates

### Student
- Email: student@example.com
- Password: student123
- Abilities: View tutorials, practice questions, take quizzes, earn certificates

## 💾 Database Configuration

### MongoDB Connection String

**Local Development:**
```
mongodb://localhost:27017/coding-master
```

**MongoDB Atlas (Cloud):**
```
mongodb+srv://username:password@cluster.mongodb.net/coding-master
```

To use MongoDB Atlas:
1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get your connection string
4. Replace `MONGODB_URI` in `.env`

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Tutorials
- `GET /api/tutorials` - Get all tutorials
- `GET /api/tutorials/:id` - Get single tutorial
- `POST /api/tutorials` - Create tutorial (Teacher only)
- `PUT /api/tutorials/:id` - Edit tutorial (Teacher only)
- `DELETE /api/tutorials/:id` - Delete tutorial (Teacher only)
- `POST /api/tutorials/:id/enroll` - Enroll in tutorial

### Questions
- `GET /api/questions` - Get all questions
- `GET /api/questions/:id` - Get single question
- `POST /api/questions` - Create question (Teacher only)
- `PUT /api/questions/:id` - Edit question (Teacher only)
- `DELETE /api/questions/:id` - Delete question (Teacher only)

### Quizzes
- `GET /api/quiz` - Get all quizzes
- `GET /api/quiz/:id` - Get single quiz
- `POST /api/quiz` - Create quiz (Teacher only)
- `PUT /api/quiz/:id` - Edit quiz (Teacher only)
- `DELETE /api/quiz/:id` - Delete quiz (Teacher only)
- `POST /api/quiz/:id/submit` - Submit quiz answers

### Certificates
- `GET /api/certificates` - Get certificates
- `POST /api/certificates/generate/:attemptId` - Generate certificate
- `POST /api/certificates/verify` - Verify certificate
- `PUT /api/certificates/:id/revoke` - Revoke certificate

## 🎓 How to Use

### For Students

1. **Register/Login**
   - Go to http://localhost:3000
   - Click "Student Login" or create new account
   - Fill in details and select "Student" role

2. **Browse Tutorials**
   - Click "Tutorials" in dashboard
   - Watch video tutorials
   - Enroll in tutorials

3. **Practice Questions**
   - Go to "Practice" section
   - Filter by category or difficulty
   - Answer questions and check explanations

4. **Take Quizzes**
   - Click "Quizzes" section
   - Start a quiz
   - Answer all questions
   - Submit and view results

5. **View Certificates**
   - Click "My Certificates"
   - View earned certificates
   - Use verification code to verify

### For Teachers

1. **Register/Login**
   - Select "Teacher" role during registration
   - Access teacher dashboard

2. **Create Tutorials**
   - Click "Manage Tutorials"
   - Click "+ Add New Tutorial"
   - Fill in title, description, video URL, etc.
   - Save tutorial

3. **Create Questions**
   - Click "Manage Questions"
   - Click "+ Add New Question"
   - Add question text and multiple choice options
   - Set correct answer

4. **Create Quizzes**
   - Click "Manage Quizzes"
   - Click "+ Create New Quiz"
   - Select questions to include
   - Set passing score and duration

5. **Manage Certificates**
   - Monitor issued certificates
   - Revoke if needed
   - View student quiz attempts

## 🛠️ Development

### Running in Development Mode with Auto-reload
```bash
npm run dev
```

This requires `nodemon` to be installed (already in dependencies).

### Creating Test Data

To create sample data:

```javascript
// Use MongoDB Compass or mongosh to insert:
use coding-master

// Insert teacher
db.users.insertOne({
  fullName: "John Teacher",
  email: "teacher@test.com",
  password: "hashed_password", // Use bcryptjs to hash
  role: "teacher"
})

// Insert student
db.users.insertOne({
  fullName: "Jane Student",
  email: "student@test.com",
  password: "hashed_password",
  role: "student"
})
```

## 🔒 Security Features

- Password encryption with bcryptjs
- Session-based authentication
- Role-based access control
- CORS enabled
- Input validation
- Secure certificate verification

## 📱 Responsive Design

The platform is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB service
```bash
# Windows: Use MongoDB service
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongodb
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution:** Change PORT in .env or kill the process using port 3000

### Module Not Found
```
Error: Cannot find module 'express'
```
**Solution:** Install dependencies
```bash
npm install
```

## 🔄 Deployment

### Deploy to Heroku
```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create your-app-name

# Add MongoDB Atlas URI
heroku config:set MONGODB_URI=your_mongodb_atlas_uri

# Deploy
git push heroku main
```

### Deploy to AWS/DigitalOcean
1. Set up Node.js on server
2. Install MongoDB
3. Clone repository
4. Configure .env
5. Run `npm install && npm start`

## 📚 Technologies Used

- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Authentication:** bcryptjs, express-session
- **Other:** dotenv, CORS

## 📝 License

This project is open source and available under the MIT License.

## 👤 Author

Created as a comprehensive learning platform for coding education.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check MongoDB connection

## 🎯 Future Enhancements

- [ ] Video streaming with progress tracking
- [ ] Discussion forums
- [ ] Leaderboards
- [ ] Progress analytics
- [ ] Email notifications
- [ ] Payment integration
- [ ] Mobile app
- [ ] Advanced search filters

---

**Happy Learning! 🚀**

For updates and more information, visit the project repository.
