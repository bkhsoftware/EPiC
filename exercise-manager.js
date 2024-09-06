// exercise-manager.js
import { initState, getState, setState } from './state.js';
import { changePage, updateUI, initUI, showModal, hideModal, populateDropdowns } from './ui.js';
import { loadAllData, addExercise, updateExercise, deleteExercise, filterExercises } from './exerciseOperations.js';
import { initFilters, applyFilters, clearFilters } from './filters.js';
import { showSpinner, hideSpinner, showError } from './utils.js';
import { setLanguage, getCurrentLanguage, translate, updatePageLanguage } from './i18n.js';

function syncLanguage() {
  const currentLang = getCurrentLanguage();
  const { language } = getState();
  if (currentLang !== language) {
    setState({ language: currentLang });
    updatePageLanguage();
  }
}

async function initExerciseManager() {
  try {
    showSpinner();
    await initState();
    syncLanguage();
    await loadAllData();
    await initFilters();
    updateUI();
    hideSpinner();
  } catch (error) {
    console.error('Failed to initialize exercise manager:', error);
    showError('An error occurred while initializing the application. Please refresh and try again.');
    hideSpinner();
  }
}

// Event handlers
function handleAddExercise(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const exerciseData = Object.fromEntries(formData.entries());
  
  try {
    validateExerciseData(exerciseData);
    addExercise(exerciseData);
    hideModal('add-exercise-modal');
  } catch (error) {
    showError(error.message);
  }
}

function handleEditExercise(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const exerciseData = Object.fromEntries(formData.entries());
  
  try {
    validateExerciseData(exerciseData);
    updateExercise(exerciseData);
    hideModal('edit-exercise-modal');
  } catch (error) {
    showError(error.message);
  }
}

function handleDeleteExercise(id) {
  if (confirm('Are you sure you want to delete this exercise?')) {
    deleteExercise(id);
  }
}

function confirmDelete(id) {
    if (confirm(translate('confirmDeleteMessage'))) {
        deleteExercise(id);
    }
}

async function openAddExerciseModal() {
  await populateDropdowns('exercise-');  // Note: changed from 'add-exercise-' to 'exercise-'
  showModal('add-exercise-modal');
}

async function openEditExerciseModal(exerciseId) {
  const { exercises } = getState();
  const exercise = exercises.find(ex => ex.id === exerciseId);
  if (!exercise) {
    console.error(`Exercise with id ${exerciseId} not found`);
    return;
  }

  await populateDropdowns('edit-exercise-');

  // Populate form fields
  document.getElementById("edit-exercise-id").value = exercise.id;
  document.getElementById("edit-exercise-name").value = exercise.name;
  document.getElementById("edit-exercise-category").value = exercise.categoryId;
  document.getElementById("edit-exercise-difficulty").value = exercise.difficultyId;
  document.getElementById("edit-exercise-type").value = exercise.typeId;
  document.getElementById("edit-exercise-equipment").value = exercise.equipmentId;
  document.getElementById("edit-exercise-description").value = exercise.description || "";
  document.getElementById("edit-exercise-instructions").value = exercise.instructions || "";
  document.getElementById("edit-exercise-wiki-link").value = exercise.wikiLink || "";
  document.getElementById("edit-exercise-video-link").value = exercise.videoLink || "";

  showModal('edit-exercise-modal');
}

function handleLanguageChange(event) {
  setLanguage(event.target.value);
  syncLanguage(); // Add this line
  updateUITranslations();
}

// Set up event listeners
document.getElementById('add-exercise-form').addEventListener('submit', handleAddExercise);
document.getElementById('edit-exercise-form').addEventListener('submit', handleEditExercise);
document.getElementById('clear-filters').addEventListener('click', clearFilters);
document.querySelectorAll('.filter-select').forEach(select => {
  select.addEventListener('change', applyFilters);
});

document.addEventListener('DOMContentLoaded', () => {

  const addExerciseButton = document.getElementById('add-exercise');
  if (addExerciseButton) {
    addExerciseButton.addEventListener('click', openAddExerciseModal);
  } else {
    console.error('Add Exercise button not found');
  }

  const closeButtons = document.querySelectorAll('.modal .close');
  closeButtons.forEach(button => {
    button.addEventListener('click', () => {
      const modal = button.closest('.modal');
      if (modal) {
        hideModal(modal.id);
      }
    });
  });

  const prevPageButton = document.getElementById('prev-page');
  const nextPageButton = document.getElementById('next-page');

  if (prevPageButton) {
    prevPageButton.addEventListener('click', () => changePage(-1));
  }

  if (nextPageButton) {
    nextPageButton.addEventListener('click', () => changePage(1));
  }

});

// Expose necessary functions to window for HTML event handlers
window.openAddExerciseModal = openAddExerciseModal;
window.editExercise = openEditExerciseModal;
window.confirmDelete = confirmDelete;
window.showModal = showModal;
window.hideModal = hideModal;
window.handleDeleteExercise = handleDeleteExercise;
window.applyFilters = applyFilters;

// Initialize the application
document.addEventListener('DOMContentLoaded', initExerciseManager);
