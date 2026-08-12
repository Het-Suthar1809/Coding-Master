// ========================================
// TEACHER DASHBOARD
// ========================================

const API_URL = '/api';
let currentEditingId = null;

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
  // Check authentication
  const user = await checkAuthStatus();
  if (!user || user.role !== 'teacher') {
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
    const tutorialsRes = await fetch(`${API_URL}/tutorials`);
    const tutorials = await tutorialsRes.json();
    
    const questionsRes = await fetch(`${API_URL}/questions`);
    const questions = await questionsRes.json();
    
    const quizzesRes = await fetch(`${API_URL}/quiz`);
    const quizzes = await quizzesRes.json();
    
    const certificatesRes = await fetch(`${API_URL}/certificates`);
    const certificates = await certificatesRes.json();

    document.getElementById('tutorialsCount').textContent = tutorials.length;
    document.getElementById('questionsCount').textContent = questions.length;
    document.getElementById('quizzesCount').textContent = quizzes.length;
    document.getElementById('certificatesCount').textContent = certificates.length;

  } catch (error) {
    console.error('Error loading dashboard stats:', error);
    showAlert('Failed to load dashboard data', 'error');
  }
}

// ========================================
// TUTORIALS MANAGEMENT
// ========================================

async function loadTutorials() {
  try {
    const response = await fetch(`${API_URL}/tutorials`);
    const tutorials = await response.json();

    const html = tutorials.length === 0 ? '<p>No tutorials yet</p>' : `
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
              <th style="padding: 1rem; text-align: left;">Title</th>
              <th style="padding: 1rem; text-align: left;">Category</th>
              <th style="padding: 1rem; text-align: left;">Level</th>
              <th style="padding: 1rem; text-align: left;">Views</th>
              <th style="padding: 1rem; text-align: center;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${tutorials.map(t => `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 1rem;">${t.title}</td>
                <td style="padding: 1rem;">${t.category}</td>
                <td style="padding: 1rem;">${t.level}</td>
                <td style="padding: 1rem;">${t.viewCount}</td>
                <td style="padding: 1rem; text-align: center;">
                  <button class="btn btn-primary btn-small" onclick="editTutorial('${t._id}')">Edit</button>
                  <button class="btn btn-danger btn-small" onclick="deleteTutorial('${t._id}')">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('tutorialsTable').innerHTML = html;

  } catch (error) {
    console.error('Error loading tutorials:', error);
    showAlert('Failed to load tutorials', 'error');
  }
}

function showTutorialForm() {
  currentEditingId = null;
  document.getElementById('tutorialFormTitle').textContent = 'Add Tutorial';
  document.getElementById('tutorialForm').reset();
  document.getElementById('tutorialFormModal').classList.add('show');
}

function closeTutorialForm() {
  document.getElementById('tutorialFormModal').classList.remove('show');
}

async function editTutorial(tutorialId) {
  try {
    const response = await fetch(`${API_URL}/tutorials/${tutorialId}`);
    const tutorial = await response.json();

    currentEditingId = tutorialId;
    document.getElementById('tutorialFormTitle').textContent = 'Edit Tutorial';
    
    const form = document.getElementById('tutorialForm');
    form.title.value = tutorial.title;
    form.description.value = tutorial.description;
    form.category.value = tutorial.category;
    form.videoUrl.value = tutorial.videoUrl;
    form.duration.value = tutorial.duration || '';
    form.level.value = tutorial.level;
    form.content.value = tutorial.content || '';

    document.getElementById('tutorialFormModal').classList.add('show');
  } catch (error) {
    showAlert('Failed to load tutorial', 'error');
  }
}

async function handleTutorialSubmit(event) {
  event.preventDefault();

  const formData = new FormData(document.getElementById('tutorialForm'));
  const data = {
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    videoUrl: formData.get('videoUrl'),
    duration: formData.get('duration'),
    level: formData.get('level'),
    content: formData.get('content')
  };

  try {
    const url = currentEditingId ? `${API_URL}/tutorials/${currentEditingId}` : `${API_URL}/tutorials`;
    const method = currentEditingId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      showAlert(currentEditingId ? 'Tutorial updated successfully' : 'Tutorial created successfully', 'success');
      closeTutorialForm();
      loadTutorials();
    } else {
      const error = await response.json();
      showAlert(error.error || 'Failed to save tutorial', 'error');
    }
  } catch (error) {
    showAlert('Failed to save tutorial', 'error');
  }
}

async function deleteTutorial(tutorialId) {
  if (!confirm('Are you sure you want to delete this tutorial?')) return;

  try {
    const response = await fetch(`${API_URL}/tutorials/${tutorialId}`, { method: 'DELETE' });

    if (response.ok) {
      showAlert('Tutorial deleted successfully', 'success');
      loadTutorials();
    } else {
      showAlert('Failed to delete tutorial', 'error');
    }
  } catch (error) {
    showAlert('Failed to delete tutorial', 'error');
  }
}

// ========================================
// QUESTIONS MANAGEMENT
// ========================================

async function loadQuestions() {
  try {
    const response = await fetch(`${API_URL}/questions`);
    const questions = await response.json();

    const html = questions.length === 0 ? '<p>No questions yet</p>' : `
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
              <th style="padding: 1rem; text-align: left;">Title</th>
              <th style="padding: 1rem; text-align: left;">Category</th>
              <th style="padding: 1rem; text-align: left;">Difficulty</th>
              <th style="padding: 1rem; text-align: left;">Attempts</th>
              <th style="padding: 1rem; text-align: center;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${questions.map(q => `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 1rem;">${q.title}</td>
                <td style="padding: 1rem;">${q.category}</td>
                <td style="padding: 1rem;">${q.difficulty}</td>
                <td style="padding: 1rem;">${q.attemptsCount}</td>
                <td style="padding: 1rem; text-align: center;">
                  <button class="btn btn-primary btn-small" onclick="editQuestion('${q._id}')">Edit</button>
                  <button class="btn btn-danger btn-small" onclick="deleteQuestion('${q._id}')">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('questionsTable').innerHTML = html;

  } catch (error) {
    console.error('Error loading questions:', error);
    showAlert('Failed to load questions', 'error');
  }
}

function showQuestionForm() {
  currentEditingId = null;
  document.getElementById('questionForm').reset();
  document.getElementById('optionsContainer').innerHTML = '';
  addOption();
  addOption();
  document.getElementById('questionFormModal').classList.add('show');
}

function closeQuestionForm() {
  document.getElementById('questionFormModal').classList.remove('show');
}

function addOption() {
  const container = document.getElementById('optionsContainer');
  const optionId = container.children.length + 1;
  const html = `
    <div class="form-group" style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem; align-items: center;">
      <input type="text" placeholder="Option ${optionId}" class="option-input" value="">
      <button type="button" class="btn btn-danger btn-small" onclick="this.parentElement.remove()">Remove</button>
    </div>
  `;
  container.insertAdjacentHTML('beforeend', html);
}

async function handleQuestionSubmit(event) {
  event.preventDefault();

  const formData = new FormData(document.getElementById('questionForm'));
  const optionInputs = document.querySelectorAll('.option-input');
  const options = Array.from(optionInputs)
    .filter(input => input.value.trim())
    .map(input => ({ text: input.value.trim(), isCorrect: false }));

  if (options.length < 2) {
    showAlert('At least 2 options are required', 'error');
    return;
  }

  const data = {
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    question: formData.get('question'),
    options,
    correctAnswer: formData.get('correctAnswer'),
    explanation: formData.get('explanation'),
    difficulty: formData.get('difficulty')
  };

  try {
    const url = currentEditingId ? `${API_URL}/questions/${currentEditingId}` : `${API_URL}/questions`;
    const method = currentEditingId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      showAlert(currentEditingId ? 'Question updated' : 'Question created', 'success');
      closeQuestionForm();
      loadQuestions();
    } else {
      const error = await response.json();
      showAlert(error.error || 'Failed to save question', 'error');
    }
  } catch (error) {
    showAlert('Failed to save question', 'error');
  }
}

async function editQuestion(questionId) {
  try {
    const response = await fetch(`${API_URL}/questions/${questionId}`);
    const question = await response.json();

    currentEditingId = questionId;
    const form = document.getElementById('questionForm');
    
    form.title.value = question.title;
    form.description.value = question.description;
    form.category.value = question.category;
    form.question.value = question.question;
    form.correctAnswer.value = question.correctAnswer;
    form.explanation.value = question.explanation;
    form.difficulty.value = question.difficulty;

    document.getElementById('optionsContainer').innerHTML = '';
    question.options.forEach(opt => {
      const container = document.getElementById('optionsContainer');
      const html = `
        <div class="form-group" style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem; align-items: center;">
          <input type="text" class="option-input" value="${opt.text}">
          <button type="button" class="btn btn-danger btn-small" onclick="this.parentElement.remove()">Remove</button>
        </div>
      `;
      container.insertAdjacentHTML('beforeend', html);
    });

    document.getElementById('questionFormModal').classList.add('show');
  } catch (error) {
    showAlert('Failed to load question', 'error');
  }
}

async function deleteQuestion(questionId) {
  if (!confirm('Are you sure you want to delete this question?')) return;

  try {
    const response = await fetch(`${API_URL}/questions/${questionId}`, { method: 'DELETE' });

    if (response.ok) {
      showAlert('Question deleted', 'success');
      loadQuestions();
    } else {
      showAlert('Failed to delete question', 'error');
    }
  } catch (error) {
    showAlert('Failed to delete question', 'error');
  }
}

// ========================================
// QUIZZES MANAGEMENT
// ========================================

async function loadQuizzes() {
  try {
    const response = await fetch(`${API_URL}/quiz`);
    const quizzes = await response.json();

    const html = quizzes.length === 0 ? '<p>No quizzes yet</p>' : `
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
              <th style="padding: 1rem; text-align: left;">Title</th>
              <th style="padding: 1rem; text-align: left;">Category</th>
              <th style="padding: 1rem; text-align: left;">Questions</th>
              <th style="padding: 1rem; text-align: left;">Status</th>
              <th style="padding: 1rem; text-align: center;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${quizzes.map(q => `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 1rem;">${q.title}</td>
                <td style="padding: 1rem;">${q.category}</td>
                <td style="padding: 1rem;">${q.totalQuestions}</td>
                <td style="padding: 1rem;">${q.isActive ? '✓ Active' : 'Inactive'}</td>
                <td style="padding: 1rem; text-align: center;">
                  <button class="btn btn-primary btn-small" onclick="editQuiz('${q._id}')">Edit</button>
                  <button class="btn btn-danger btn-small" onclick="deleteQuiz('${q._id}')">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('quizzesTable').innerHTML = html;

  } catch (error) {
    console.error('Error loading quizzes:', error);
    showAlert('Failed to load quizzes', 'error');
  }
}

let quizQuestionSeq = 0;

function showQuizForm() {
  currentEditingId = null;
  document.getElementById('quizForm').reset();
  document.getElementById('quizQuestionsContainer').innerHTML = '';
  addQuizQuestion();
  document.getElementById('quizFormModal').classList.add('show');
}

function closeQuizForm() {
  document.getElementById('quizFormModal').classList.remove('show');
}

function addQuizQuestion() {
  const container = document.getElementById('quizQuestionsContainer');
  quizQuestionSeq++;
  const seq = quizQuestionSeq;

  const html = `
    <div class="quiz-question-block" data-seq="${seq}" style="border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem; background: #f8fafc;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
        <strong>Question <span class="quiz-q-num"></span></strong>
        <button type="button" class="btn btn-danger btn-small" onclick="this.closest('.quiz-question-block').remove(); updateQuizQuestionNumbers();">Remove</button>
      </div>
      <div class="form-group">
        <label>Question Text</label>
        <input type="text" class="quiz-question-text" placeholder="e.g. What does HTML stand for?" required>
      </div>
      <div class="quiz-options-container"></div>
      <button type="button" class="btn btn-secondary btn-small" onclick="addQuizOption(this)">+ Add Option</button>
    </div>
  `;
  container.insertAdjacentHTML('beforeend', html);

  const block = container.lastElementChild;
  addQuizOption(block.querySelector('.quiz-options-container'));
  addQuizOption(block.querySelector('.quiz-options-container'));
  updateQuizQuestionNumbers();
}

function addQuizOption(btnOrContainer) {
  const container = btnOrContainer.classList.contains('quiz-options-container')
    ? btnOrContainer
    : btnOrContainer.closest('.quiz-question-block').querySelector('.quiz-options-container');
  const block = container.closest('.quiz-question-block');
  const seq = block.dataset.seq;

  const html = `
    <div class="form-group" style="display: grid; grid-template-columns: 30px minmax(0, 1fr) 40px; gap: 0.5rem; align-items: center;">
      <input type="radio" name="quiz-correct-${seq}" class="quiz-correct-option" title="Mark as correct answer">
      <input type="text" class="quiz-option-text" placeholder="Option text" required>
      <button type="button" class="btn btn-danger btn-small" onclick="this.parentElement.remove()">×</button>
    </div>
  `;
  container.insertAdjacentHTML('beforeend', html);
}

function updateQuizQuestionNumbers() {
  document.querySelectorAll('#quizQuestionsContainer .quiz-question-block').forEach((block, index) => {
    block.querySelector('.quiz-q-num').textContent = index + 1;
  });
}

async function handleQuizSubmit(event) {
  event.preventDefault();

  const formData = new FormData(document.getElementById('quizForm'));
  const questionIds = formData.get('questionIds')
    .split(',')
    .map(id => id.trim())
    .filter(id => id);

  // Collect questions written inline by the teacher
  const inlineQuestions = [];
  const blocks = document.querySelectorAll('#quizQuestionsContainer .quiz-question-block');
  for (const block of blocks) {
    const questionText = block.querySelector('.quiz-question-text').value.trim();
    const options = Array.from(block.querySelectorAll('.quiz-option-text'))
      .map(input => input.value.trim())
      .filter(text => text);
    const checkedRadio = block.querySelector('.quiz-correct-option:checked');
    const correctAnswer = checkedRadio
      ? checkedRadio.closest('.form-group').querySelector('.quiz-option-text').value.trim()
      : '';

    if (!questionText && options.length === 0) continue;

    if (!questionText) {
      showAlert('Every question needs question text', 'error');
      return;
    }
    if (options.length < 2) {
      showAlert('Every question needs at least 2 options', 'error');
      return;
    }
    if (!correctAnswer) {
      showAlert('Select the correct answer for every question', 'error');
      return;
    }

    inlineQuestions.push({ question: questionText, options, correctAnswer });
  }

  if (questionIds.length === 0 && inlineQuestions.length === 0) {
    showAlert('Add at least one question (existing IDs or write new ones)', 'error');
    return;
  }

  const data = {
    title: formData.get('title'),
    category: formData.get('category'),
    questions: questionIds,
    inlineQuestions,
    passingScore: parseInt(formData.get('passingScore')),
    duration: parseInt(formData.get('duration'))
  };

  try {
    const url = currentEditingId ? `${API_URL}/quiz/${currentEditingId}` : `${API_URL}/quiz`;
    const method = currentEditingId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      showAlert(currentEditingId ? 'Quiz updated successfully' : 'Quiz created successfully', 'success');
      closeQuizForm();
      loadQuizzes();
    } else {
      const error = await response.json();
      showAlert(error.error || 'Failed to save quiz', 'error');
    }
  } catch (error) {
    showAlert('Failed to save quiz', 'error');
  }
}

async function editQuiz(quizId) {
  try {
    const response = await fetch(`${API_URL}/quiz/${quizId}`);
    const quiz = await response.json();

    currentEditingId = quizId;
    const form = document.getElementById('quizForm');
    
    form.title.value = quiz.title;
    form.category.value = quiz.category;
    form.passingScore.value = quiz.passingScore;
    form.duration.value = quiz.duration;
    const questionIds = quiz.questions.map(q => typeof q === 'object' ? q._id : q);
    form.questionIds.value = questionIds.join(', ');
    document.getElementById('quizQuestionsContainer').innerHTML = '';

    document.getElementById('quizFormModal').classList.add('show');
  } catch (error) {
    showAlert('Failed to load quiz', 'error');
  }
}

async function deleteQuiz(quizId) {
  if (!confirm('Are you sure?')) return;

  try {
    const response = await fetch(`${API_URL}/quiz/${quizId}`, { method: 'DELETE' });

    if (response.ok) {
      showAlert('Quiz deleted', 'success');
      loadQuizzes();
    } else {
      showAlert('Failed to delete quiz', 'error');
    }
  } catch (error) {
    showAlert('Failed to delete quiz', 'error');
  }
}

// ========================================
// CERTIFICATES MANAGEMENT
// ========================================

async function loadCertificates() {
  try {
    const response = await fetch(`${API_URL}/certificates`);
    const certificates = await response.json();

    const html = certificates.length === 0 ? '<p>No certificates issued yet</p>' : `
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
              <th style="padding: 1rem; text-align: left;">Certificate #</th>
              <th style="padding: 1rem; text-align: left;">Student</th>
              <th style="padding: 1rem; text-align: left;">Course</th>
              <th style="padding: 1rem; text-align: left;">Score</th>
              <th style="padding: 1rem; text-align: left;">Date</th>
              <th style="padding: 1rem; text-align: center;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${certificates.map(c => `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 1rem; font-size: 0.9rem;">${c.certificateNumber}</td>
                <td style="padding: 1rem;">${c.student.fullName}</td>
                <td style="padding: 1rem;">${c.course}</td>
                <td style="padding: 1rem;">${c.score != null ? c.score.toFixed(2) + '%' : '—'}</td>
                <td style="padding: 1rem;">${new Date(c.issueDate).toLocaleDateString()}</td>
                <td style="padding: 1rem; text-align: center;">
                  ${c.certificateFile ? `
                    <a class="btn btn-primary btn-small" href="${API_URL}/certificates/${c._id}/download" target="_blank" style="text-decoration: none;">Download</a>
                  ` : ''}
                  ${c.isValid ? `
                    <button class="btn btn-danger btn-small" onclick="revokeCertificate('${c._id}')">Revoke</button>
                  ` : '<span style="color: #dc2626;">Revoked</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('certificatesTable').innerHTML = html;

  } catch (error) {
    console.error('Error loading certificates:', error);
    showAlert('Failed to load certificates', 'error');
  }
}

async function revokeCertificate(certificateId) {
  if (!confirm('Are you sure you want to revoke this certificate?')) return;

  try {
    const response = await fetch(`${API_URL}/certificates/${certificateId}/revoke`, { method: 'PUT' });

    if (response.ok) {
      showAlert('Certificate revoked', 'success');
      loadCertificates();
    } else {
      showAlert('Failed to revoke certificate', 'error');
    }
  } catch (error) {
    showAlert('Failed to revoke certificate', 'error');
  }
}

async function loadStudents() {
  try {
    const response = await fetch(`${API_URL}/certificates/students`);
    if (!response.ok) throw new Error('Failed to load students');

    const students = await response.json();
    const select = document.getElementById('studentSelect');
    select.innerHTML = '<option value="">Select Student</option>' + students.map(s => `
      <option value="${s._id}">${s.fullName} (${s.email})</option>
    `).join('');
  } catch (error) {
    console.error('Error loading students:', error);
    showAlert('Failed to load students', 'error');
  }
}

function showCertificateForm() {
  document.getElementById('certificateForm').reset();
  document.getElementById('certificateFormModal').classList.add('show');
  loadStudents();
}

function closeCertificateForm() {
  document.getElementById('certificateFormModal').classList.remove('show');
}

async function handleCertificateSubmit(event) {
  event.preventDefault();

  const formData = new FormData(document.getElementById('certificateForm'));
  const data = {
    studentId: formData.get('studentId'),
    course: formData.get('course'),
    score: parseFloat(formData.get('score')),
    expiryDays: parseInt(formData.get('expiryDays')) || 365
  };

  try {
    const response = await fetch(`${API_URL}/certificates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      showAlert('Certificate issued successfully', 'success');
      closeCertificateForm();
      loadCertificates();
    } else {
      const error = await response.json();
      showAlert(error.error || 'Failed to issue certificate', 'error');
    }
  } catch (error) {
    showAlert('Failed to issue certificate', 'error');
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
