// ========================================
// CODING MASTER - MAIN APP FILE
// ========================================

// API Base URL
const API_URL = '/api';

// ========================================
// UTILITY FUNCTIONS
// ========================================

// Check if user is logged in
async function checkAuthStatus() {
  try {
    const response = await fetch(`${API_URL}/auth/me`);
    if (response.ok) {
      const data = await response.json();
      return data.user;
    }
  } catch (error) {
    console.error('Auth check error:', error);
  }
  return null;
}

// Update navbar based on auth status
async function updateNavbar() {
  const userMenu = document.getElementById('userMenu');
  const user = await checkAuthStatus();

  if (user) {
    userMenu.innerHTML = `
      <span style="font-weight: 600; color: var(--text-dark);">Welcome, ${user.fullName}</span>
      <button class="btn btn-logout" onclick="handleLogout()">Logout</button>
    `;
    document.getElementById('authSection').style.display = 'none';
    
    // Show dashboard link based on role
    if (user.role === 'teacher') {
      document.querySelector('.nav-menu').innerHTML += 
        '<li><a href="/pages/teacher-dashboard.html">Dashboard</a></li>';
    } else {
      document.querySelector('.nav-menu').innerHTML += 
        '<li><a href="/pages/student-dashboard.html">Dashboard</a></li>';
    }
  } else {
    userMenu.innerHTML = '';
    document.getElementById('authSection').style.display = 'block';
  }
}

// Show alert message
function showAlert(message, type = 'info', containerId = 'alertContainer') {
  const container = document.getElementById(containerId);
  const alertHTML = `
    <div class="alert alert-${type}" style="position: fixed; top: 1rem; left: 50%; transform: translateX(-50%); z-index: 1100; max-width: min(90vw, 500px); width: auto; box-shadow: 0 10px 25px rgba(0,0,0,0.15);">
      <span>${message}</span>
      <button class="alert-close" onclick="this.parentElement.remove()">×</button>
    </div>
  `;
  container.innerHTML = alertHTML;
}

// ========================================
// MOBILE NAVIGATION
// ========================================

function toggleNavMenu() {
  const navMenu = document.getElementById('navMenu');
  if (navMenu) navMenu.classList.toggle('open');
}

// Close the mobile nav menu when a link is clicked
function initMobileNav() {
  const navMenu = document.getElementById('navMenu');
  if (navMenu) {
    navMenu.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') navMenu.classList.remove('open');
    });
  }
}

// ========================================
// AUTHENTICATION FUNCTIONS
// ========================================

// Show login form
function showLoginForm(role = '') {
  document.getElementById('authSection').style.display = 'none';
  document.getElementById('registerSection').style.display = 'none';
  document.getElementById('loginSection').style.display = 'block';
  
  const roleText = role === 'teacher' ? 'Teacher' : 'Student';
  document.getElementById('loginTitle').textContent = `Login as ${roleText}`;
  document.getElementById('alertContainer').innerHTML = '';
  
  // Store role for use in login
  localStorage.setItem('selectedRole', role);
}

// Show register form
function showRegisterForm() {
  document.getElementById('authSection').style.display = 'none';
  document.getElementById('loginSection').style.display = 'none';
  document.getElementById('registerSection').style.display = 'block';
  document.getElementById('registerAlertContainer').innerHTML = '';
}

// Show auth section
function showAuthSection() {
  document.getElementById('authSection').style.display = 'block';
  document.getElementById('loginSection').style.display = 'none';
  document.getElementById('registerSection').style.display = 'none';
}

// Handle login
async function handleLogin(event) {
  event.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      showAlert('Login successful! Redirecting...', 'success');
      
      // Redirect based on role
      setTimeout(() => {
        if (data.user.role === 'teacher') {
          window.location.href = '/pages/teacher-dashboard.html';
        } else {
          window.location.href = '/pages/student-dashboard.html';
        }
      }, 1500);
    } else {
      showAlert(data.error || 'Login failed', 'error');
    }
  } catch (error) {
    console.error('Login error:', error);
    showAlert('An error occurred during login', 'error');
  }
}

// Handle registration
async function handleRegister(event) {
  event.preventDefault();
  
  const fullName = document.getElementById('fullName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const role = document.getElementById('regRole').value;
  
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, confirmPassword, role })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      showAlert('Registration successful! Redirecting...', 'success', 'registerAlertContainer');
      
      // Redirect based on role
      setTimeout(() => {
        if (data.user.role === 'teacher') {
          window.location.href = '/pages/teacher-dashboard.html';
        } else {
          window.location.href = '/pages/student-dashboard.html';
        }
      }, 1500);
    } else {
      showAlert(data.error || 'Registration failed', 'error', 'registerAlertContainer');
    }
  } catch (error) {
    console.error('Register error:', error);
    showAlert('An error occurred during registration', 'error', 'registerAlertContainer');
  }
}

// Handle logout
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

// ========================================
// INITIALIZE APP
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  initMobileNav();
});
