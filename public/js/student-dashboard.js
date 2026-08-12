// ========================================
// STUDENT DASHBOARD
// ========================================

const API_URL = '/api';

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
  // Check authentication
  const user = await checkAuthStatus();
  if (!user || user.role !== 'student') {
    window.location.href = '/';
    return;
  }

  // Update navbar
  updateNavbar(user);

  // Mobile nav
  initMobileNav();

  // Load home section by default
  loadSection('home');
});

// ========================================
// UTILITY FUNCTIONS
// ========================================

async function checkAuthStatus() {
  try {
    const response = await fetch(`${API_URL}/auth/me`);
    return response.ok ? (await response.json()).user : null;
  } catch (error) {
    console.error('Auth check error:', error);
    return null;
  }
}

function updateNavbar(user) {
  const userMenu = document.getElementById('userMenu');
  userMenu.innerHTML = `
    <span style="font-weight: 600;">Welcome, ${user.fullName}</span>
    <button class="btn btn-logout" onclick="handleLogout()">Logout</button>
  `;
}

function showAlert(message, type = 'info') {
  const container = document.getElementById('alertContainer');
  const alertHTML = `
    <div class="alert alert-${type}" style="position: fixed; top: 1rem; left: 50%; transform: translateX(-50%); z-index: 1100; max-width: min(90vw, 500px); width: auto; box-shadow: 0 10px 25px rgba(0,0,0,0.15);">
      <span>${message}</span>
      <button class="alert-close" onclick="this.parentElement.remove()">×</button>
    </div>
  `;
  container.innerHTML = alertHTML;
}

function toggleNavMenu() {
  const navMenu = document.getElementById('navMenu');
  if (navMenu) navMenu.classList.toggle('open');
}

function initMobileNav() {
  const navMenu = document.getElementById('navMenu');
  if (navMenu) {
    navMenu.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') navMenu.classList.remove('open');
    });
  }
}

function setActiveMenu(sectionName) {
  document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
  document.querySelectorAll('.sidebar-menu a').forEach(a => {
    if (a.textContent.toLowerCase().includes(sectionName.toLowerCase())) {
      a.classList.add('active');
    }
  });
}

// ========================================
// SECTION LOADING
// ========================================

function loadSection(sectionName) {
  // Hide all sections
  document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
  
  // Show selected section
  const section = document.getElementById(sectionName + 'Section');
  if (section) {
    section.style.display = 'block';
    setActiveMenu(sectionName);

    // Load section-specific data
    if (sectionName === 'home') {
      loadDashboardStats();
    } else if (sectionName === 'tutorials') {
      loadTutorials();
    } else if (sectionName === 'questions') {
      loadQuestions();
    } else if (sectionName === 'quizzes') {
      loadQuizzes();
    } else if (sectionName === 'certificates') {
      loadCertificates();
    }
  }
}

// ========================================
// DASHBOARD STATS
// ========================================

async function loadDashboardStats() {
  try {
    // Get tutorials
    const tutorialsRes = await fetch(`${API_URL}/tutorials`);
    const tutorials = await tutorialsRes.json();
    
    // Get quiz attempts
    const certificatesRes = await fetch(`${API_URL}/certificates`);
    const certificates = await certificatesRes.json();

    document.getElementById('tutorialsCount').textContent = tutorials.length;
    document.getElementById('certificatesEarned').textContent = certificates.length;

    // Display recent activities
    const activitiesHTML = `
      <div class="card">
        <h3>📚 Latest Tutorials</h3>
        <div style="max-height: 300px; overflow-y: auto;">
          ${tutorials.slice(0, 3).map(t => `
            <div style="padding: 0.5rem 0; border-bottom: 1px solid #e2e8f0;">
              <strong>${t.title}</strong>
              <p style="font-size: 0.9rem; color: #64748b; margin: 0.25rem 0;">
                Category: ${t.category}
              </p>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card">
        <h3>🏆 Your Achievements</h3>
        <p>Total Certificates: <strong>${certificates.length}</strong></p>
        <p style="margin-top: 1rem; font-size: 0.9rem; color: #64748b;">
          Keep practicing to earn more certificates!
        </p>
      </div>
    `;
    document.getElementById('recentActivities').innerHTML = activitiesHTML;

  } catch (error) {
    console.error('Error loading dashboard stats:', error);
    showAlert('Failed to load dashboard data', 'error');
  }
}

// ========================================
// TUTORIALS
// ========================================

async function loadTutorials() {
  try {
    const response = await fetch(`${API_URL}/tutorials`);
    const tutorials = await response.json();

    displayTutorials(tutorials);
  } catch (error) {
    console.error('Error loading tutorials:', error);
    showAlert('Failed to load tutorials', 'error');
  }
}

function displayTutorials(tutorials) {
  if (tutorials.length === 0) {
    document.getElementById('tutorialsList').innerHTML = '<p>No tutorials available</p>';
    return;
  }

  const html = tutorials.map(t => `
    <div class="tutorial-card">
      <div class="tutorial-thumbnail">
        <span>${getCategoryEmoji(t.category)}</span>
      </div>
      <div class="tutorial-content">
        <div class="tutorial-category">${t.category}</div>
        <h3 class="tutorial-title">${t.title}</h3>
        <p class="tutorial-description">${t.description}</p>
        <div class="tutorial-meta">
          <span>👁️ ${t.viewCount} views</span>
          <span>${t.level}</span>
        </div>
        <div class="card-footer" style="justify-content: space-between;">
          <button class="btn btn-primary btn-small" onclick="watchTutorial('${t._id}')">Watch</button>
          <button class="btn btn-outline btn-small" onclick="enrollTutorial('${t._id}')">Enroll</button>
        </div>
      </div>
    </div>
  `).join('');

  document.getElementById('tutorialsList').innerHTML = html;
}

function filterTutorials() {
  const search = document.getElementById('tutorialSearch').value.toLowerCase();
  const category = document.getElementById('categoryFilter').value;

  document.querySelectorAll('.tutorial-card').forEach(card => {
    const title = card.querySelector('.tutorial-title').textContent.toLowerCase();
    const cardCategory = card.querySelector('.tutorial-category').textContent;
    
    const matchesSearch = title.includes(search);
    const matchesCategory = !category || cardCategory === category;
    
    card.style.display = (matchesSearch && matchesCategory) ? 'block' : 'none';
  });
}

async function watchTutorial(tutorialId) {
  try {
    const response = await fetch(`${API_URL}/tutorials/${tutorialId}`);
    const tutorial = await response.json();

    // Open video in modal or new tab
    window.open(tutorial.videoUrl, '_blank');
    showAlert('Tutorial video opened', 'success');
  } catch (error) {
    showAlert('Failed to load tutorial', 'error');
  }
}

async function enrollTutorial(tutorialId) {
  try {
    const response = await fetch(`${API_URL}/tutorials/${tutorialId}/enroll`, {
      method: 'POST'
    });
    
    const data = await response.json();
    
    if (response.ok) {
      showAlert('Enrolled successfully!', 'success');
      loadTutorials();
    } else {
      showAlert(data.error || 'Failed to enroll', 'error');
    }
  } catch (error) {
    showAlert('Enrollment failed', 'error');
  }
}

function getCategoryEmoji(category) {
  const emojis = {
    'HTML': '🏗️',
    'CSS': '🎨',
    'JavaScript': '⚡',
    'React': '⚛️',
    'Node.js': '🟢',
    'MongoDB': '🍃'
  };
  return emojis[category] || '📚';
}

// ========================================
// PRACTICE QUESTIONS
// ========================================

async function loadQuestions() {
  try {
    const category = document.getElementById('questionCategory').value;
    const difficulty = document.getElementById('questionDifficulty').value;

    let url = `${API_URL}/questions`;
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (difficulty) params.append('difficulty', difficulty);
    if (params.toString()) url += '?' + params.toString();

    const response = await fetch(url);
    const questions = await response.json();

    displayQuestions(questions);
  } catch (error) {
    console.error('Error loading questions:', error);
    showAlert('Failed to load questions', 'error');
  }
}

function displayQuestions(questions) {
  if (questions.length === 0) {
    document.getElementById('questionsList').innerHTML = '<p>No questions available</p>';
    return;
  }

  const html = questions.map(q => `
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: start;">
        <div>
          <h3>${q.title}</h3>
          <p style="color: #64748b; margin: 0.5rem 0;">${q.description}</p>
          <div style="display: flex; gap: 1rem; margin-top: 0.5rem;">
            <span style="background: #e0e7ff; color: #2563eb; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.8rem;">
              ${q.category}
            </span>
            <span style="background: #fef3c7; color: #b45309; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.8rem;">
              ${q.difficulty}
            </span>
          </div>
        </div>
      </div>
      <div class="card-footer" style="justify-content: center;">
        <button class="btn btn-primary btn-small" onclick="showQuestion('${q._id}')">View & Answer</button>
      </div>
    </div>
  `).join('');

  document.getElementById('questionsList').innerHTML = html;
}

async function showQuestion(questionId) {
  try {
    const response = await fetch(`${API_URL}/questions/${questionId}`);
    const question = await response.json();

    const html = `
      <div class="quiz-container">
        <div class="question-text">${question.question}</div>
        <div class="options" id="optionsContainer">
          ${question.options.map((opt, idx) => `
            <label class="option">
              <input type="radio" name="answer" value="${opt.text}" onchange="highlightOption(this)">
              ${opt.text}
            </label>
          `).join('')}
        </div>
        <button class="btn btn-primary btn-block" onclick="checkAnswer('${questionId}')">Submit Answer</button>
      </div>
    `;

    document.getElementById('questionDetail').innerHTML = html;
    document.getElementById('questionTitle').textContent = question.title;
    document.getElementById('questionModal').classList.add('show');
  } catch (error) {
    showAlert('Failed to load question', 'error');
  }
}

function highlightOption(input) {
  document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
  input.parentElement.classList.add('selected');
}

async function checkAnswer(questionId) {
  const selectedAnswer = document.querySelector('input[name="answer"]:checked');
  
  if (!selectedAnswer) {
    showAlert('Please select an answer', 'warning');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/questions/${questionId}`);
    const question = await response.json();

    const isCorrect = selectedAnswer.value === question.correctAnswer;
    const resultHTML = `
      <div class="results-container">
        <div class="result-message ${isCorrect ? 'passed' : 'failed'}">
          ${isCorrect ? '✓ Correct!' : '✗ Incorrect!'}
        </div>
        <p style="margin-top: 1rem;">The correct answer is: <strong>${question.correctAnswer}</strong></p>
        <p style="color: #64748b; margin-top: 1rem;">${question.explanation}</p>
        <button class="btn btn-primary btn-block" onclick="closeQuestionModal()">Close</button>
      </div>
    `;

    document.getElementById('questionDetail').innerHTML = resultHTML;
  } catch (error) {
    showAlert('Failed to check answer', 'error');
  }
}

function closeQuestionModal() {
  document.getElementById('questionModal').classList.remove('show');
}

// ========================================
// QUIZZES
// ========================================

async function loadQuizzes() {
  try {
    const response = await fetch(`${API_URL}/quiz`);
    const quizzes = await response.json();

    displayQuizzes(quizzes);
  } catch (error) {
    console.error('Error loading quizzes:', error);
    showAlert('Failed to load quizzes', 'error');
  }
}

function displayQuizzes(quizzes) {
  if (quizzes.length === 0) {
    document.getElementById('quizzesList').innerHTML = '<p>No quizzes available</p>';
    return;
  }

  const html = quizzes.map(q => `
    <div class="card">
      <h3>${q.title}</h3>
      <p>${q.category}</p>
      <p style="color: #64748b; font-size: 0.9rem;">
        📝 ${q.totalQuestions} questions • ⏱️ ${q.duration} minutes
      </p>
      <div class="card-footer" style="justify-content: center;">
        <button class="btn btn-primary" onclick="startQuiz('${q._id}')">Start Quiz</button>
      </div>
    </div>
  `).join('');

  document.getElementById('quizzesList').innerHTML = html;
}

async function startQuiz(quizId) {
  try {
    const response = await fetch(`${API_URL}/quiz/${quizId}`);
    const quiz = await response.json();

    displayQuizModal(quiz);
  } catch (error) {
    showAlert('Failed to load quiz', 'error');
  }
}

function displayQuizModal(quiz) {
  document.getElementById('quizTitle').textContent = quiz.title;
  
  let questionIndex = 0;
  let answers = [];

  function showQuestion() {
    const question = quiz.questions[questionIndex];
    const html = `
      <div class="quiz-header">
        <h3>${quiz.title}</h3>
        <div class="quiz-progress">
          <div class="quiz-progress-bar" style="width: ${((questionIndex + 1) / quiz.questions.length) * 100}%"></div>
        </div>
        <div class="question-number">Question ${questionIndex + 1} of ${quiz.questions.length}</div>
      </div>
      <div class="question-text">${question.question}</div>
      <div class="options" id="optionsContainer">
        ${question.options.map((opt) => `
          <label class="option">
            <input type="radio" name="quizAnswer" value="${opt.text}">
            ${opt.text}
          </label>
        `).join('')}
      </div>
      <div style="display: flex; gap: 1rem; margin-top: 2rem;">
        ${questionIndex > 0 ? `<button class="btn btn-secondary" onclick="previousQuestion()">Previous</button>` : ''}
        <button class="btn btn-primary" onclick="nextQuestion()">
          ${questionIndex === quiz.questions.length - 1 ? 'Submit Quiz' : 'Next'}
        </button>
      </div>
    `;

    document.getElementById('quizContent').innerHTML = html;
  }

  window.nextQuestion = function() {
    const selected = document.querySelector('input[name="quizAnswer"]:checked');
    if (!selected) {
      showAlert('Please select an answer', 'warning');
      return;
    }

    answers[questionIndex] = {
      questionId: quiz.questions[questionIndex]._id,
      selectedAnswer: selected.value
    };

    if (questionIndex < quiz.questions.length - 1) {
      questionIndex++;
      showQuestion();
    } else {
      submitQuiz();
    }
  };

  window.previousQuestion = function() {
    questionIndex--;
    showQuestion();
  };

  window.submitQuiz = async function() {
    try {
      const response = await fetch(`${API_URL}/quiz/${quiz._id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
      });

      const data = await response.json();

      if (response.ok) {
        showQuizResults(data.result);
      } else {
        showAlert(data.error || 'Failed to submit quiz', 'error');
      }
    } catch (error) {
      showAlert('Failed to submit quiz', 'error');
    }
  };

  showQuestion();
  document.getElementById('quizModal').classList.add('show');
}

function showQuizResults(result) {
  const resultHTML = `
    <div class="results-container">
      <h2>Quiz Results</h2>
      <div class="result-score">${result.percentage}%</div>
      <div class="result-message ${result.isPassed ? 'passed' : 'failed'}">
        ${result.isPassed ? '✓ Quiz Passed!' : '✗ Quiz Failed!'}
      </div>
      <p style="margin: 1rem 0;">
        You scored <strong>${result.totalScore} out of ${result.totalQuestions}</strong> correct answers
      </p>
      <p style="color: #64748b;">Passing score: ${result.passingScore}%</p>
      ${result.isPassed ? `
        <p style="color: var(--success-color); margin-top: 1rem;">
          🎉 You have earned a certificate for this quiz!
        </p>
      ` : ''}
      <button class="btn btn-primary btn-block" onclick="closeQuizModal()">Close</button>
    </div>
  `;

  document.getElementById('quizContent').innerHTML = resultHTML;
}

function closeQuizModal() {
  document.getElementById('quizModal').classList.remove('show');
}

// ========================================
// CERTIFICATES
// ========================================

async function loadCertificates() {
  try {
    const response = await fetch(`${API_URL}/certificates`);
    const certificates = await response.json();

    displayCertificates(certificates);
  } catch (error) {
    console.error('Error loading certificates:', error);
    showAlert('Failed to load certificates', 'error');
  }
}

function displayCertificates(certificates) {
  if (certificates.length === 0) {
    document.getElementById('certificatesList').innerHTML = `
      <div class="card">
        <p>No certificates yet. Complete quizzes to earn certificates!</p>
      </div>
    `;
    return;
  }

  const html = certificates.map(cert => `
    <div class="certificate-container">
      <div class="certificate-header">Certificate of Achievement</div>
      <div class="certificate-title">${cert.course}</div>
      <div class="certificate-line"></div>
      <div class="certificate-details">
        <p><strong>${cert.student.fullName}</strong></p>
        <p>Has successfully completed</p>
        <p style="font-style: italic; margin-top: 1rem;">Score: ${cert.score.toFixed(2)}%</p>
        <p style="font-size: 0.9rem; color: #64748b; margin-top: 1rem;">
          Certificate #: ${cert.certificateNumber}
        </p>
        <p style="font-size: 0.9rem; color: #64748b;">
          Issued: ${new Date(cert.issueDate).toLocaleDateString()}
        </p>
      </div>
      <div style="margin-top: 1rem; display: flex; gap: 0.5rem; justify-content: center;">
        ${cert.certificateFile ? `
          <a class="btn btn-primary btn-small" href="${API_URL}/certificates/${cert._id}/download" target="_blank" style="text-decoration: none;">Download PDF</a>
        ` : ''}
        <button class="btn btn-primary btn-small" onclick="verifyCertificate('${cert.certificateNumber}', '${cert.verificationCode}')">Verify</button>
      </div>
    </div>
  `).join('');

  document.getElementById('certificatesList').innerHTML = `
    <div class="grid grid-2">${html}</div>
  `;
}

async function verifyCertificate(certNumber, verCode) {
  try {
    const response = await fetch(`${API_URL}/certificates/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        certificateNumber: certNumber,
        verificationCode: verCode
      })
    });

    const data = await response.json();

    if (response.ok) {
      showAlert('Certificate verified successfully!', 'success');
    } else {
      showAlert(data.error || 'Certificate verification failed', 'error');
    }
  } catch (error) {
    showAlert('Verification failed', 'error');
  }
}

// ========================================
// LOGOUT
// ========================================

async function handleLogout() {
  try {
    const response = await fetch(`${API_URL}/auth/logout`, { method: 'POST' });
    if (response.ok) {
      showAlert('Logged out successfully', 'success');
      setTimeout(() => {
        window.location.href = '/';
      }, 1000);
    }
  } catch (error) {
    console.error('Logout error:', error);
  }
}
