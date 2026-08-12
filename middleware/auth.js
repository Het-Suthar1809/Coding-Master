// Check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    next();
  } else {
    res.status(401).json({ error: 'Please login first' });
  }
};

// Check if user is a teacher/admin
const isTeacher = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'teacher') {
    next();
  } else {
    res.status(403).json({ error: 'Only teachers can access this resource' });
  }
};

// Check if user is a student
const isStudent = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'student') {
    next();
  } else {
    res.status(403).json({ error: 'Only students can access this resource' });
  }
};

module.exports = {
  isAuthenticated,
  isTeacher,
  isStudent
};
