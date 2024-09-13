// utils.js
export function showSpinner() {
  document.getElementById('loading-spinner').style.display = 'flex';
}

export function hideSpinner() {
  document.getElementById('loading-spinner').style.display = 'none';
}

export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString();
}

export function validateExerciseData(data) {
  const requiredFields = ['name', 'categoryId', 'difficultyId', 'typeId', 'equipmentId'];
  for (let field of requiredFields) {
    if (!data[field]) {
      throw new Error(`${field} is required`);
    }
  }
  // Add more specific validations as needed
}

export function sanitizeInput(input) {
  // Implement input sanitization to prevent XSS attacks
  return input.replace(/[&<>"']/g, function(m) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]
  });
}

export function generateUniqueId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export class AppError extends Error {
  constructor(message, type = 'General') {
    super(message);
    this.name = 'AppError';
    this.type = type;
  }
}

export function handleError(error) {
  console.error('An error occurred:', error);
  
  if (error instanceof AppError) {
    showError(`${error.type} Error: ${error.message}`);
  } else {
    showError('An unexpected error occurred. Please try again.');
  }
}

export function showError(message) {
  let errorElement = document.getElementById('error-message');
  if (!errorElement) {
    errorElement = document.createElement('div');
    errorElement.id = 'error-message';
    errorElement.style.color = 'red';
    errorElement.style.padding = '10px';
    document.body.insertBefore(errorElement, document.body.firstChild);
  }
  errorElement.textContent = message;
  errorElement.style.display = 'block';
  setTimeout(() => {
    errorElement.style.display = 'none';
  }, 5000);
}

