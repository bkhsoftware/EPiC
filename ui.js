// ui.js
import { getState, setState } from './state.js';
import { translate, updatePageLanguage } from './i18n.js';
import { applyFilters } from './filters.js';
import { addExercise, updateExercise, deleteExercise } from './exerciseOperations.js';
import { getCategoryName, getDifficultyName, getTypeName, getEquipmentName } from './databaseOperations.js';

export function initUI() {
}

export function updateUI() {
  updateExerciseList();
  updatePagination();
  updateFilterUI();
}

function updateExerciseList() {
  const exercisesToDisplay = getCurrentPageExercises();
  const exerciseList = document.querySelector('.exercise-list');
  exerciseList.innerHTML = '';
  exercisesToDisplay.forEach(async (exercise) => {
    const exerciseElement = await createExerciseElement(exercise);
    exerciseList.appendChild(exerciseElement);
  });
}

async function createExerciseElement(exercise) {
  const exerciseElement = document.createElement('div');
  exerciseElement.className = 'exercise-item';

  const categoryName = await getCategoryName(exercise.categoryId);
  const difficultyName = await getDifficultyName(exercise.difficultyId);
  const typeName = await getTypeName(exercise.typeId);
  const equipmentName = await getEquipmentName(exercise.equipmentId);

  exerciseElement.innerHTML = `
    <h3 class="exercise-name">${exercise.name}</h3>
    <div class="exercise-details">
      <p><strong>${translate('category')}:</strong> ${translate(categoryName)}</p>
      <p><strong>${translate('difficulty')}:</strong> ${translate(difficultyName)}</p>
      <p><strong>${translate('type')}:</strong> ${translate(typeName)}</p>
      <p><strong>${translate('equipment')}:</strong> ${translate(equipmentName)}</p>
      ${exercise.description ? `<p><strong>${translate('description')}:</strong> ${exercise.description}</p>` : ''}
      ${exercise.instructions ? `<p><strong>${translate('instructions')}:</strong> ${exercise.instructions}</p>` : ''}
    </div>
    <div class="exercise-links">
      ${exercise.wikiLink ? `<p><strong>${translate('wiki')}:</strong> <a href="${exercise.wikiLink}" target="_blank" rel="noopener noreferrer">${translate('wiki')}</a></p>` : ''}
      ${exercise.videoLink ? `<p><strong>${translate('video')}:</strong> <a href="${exercise.videoLink}" target="_blank" rel="noopener noreferrer">${translate('video')}</a></p>` : ''}
    </div>
    <div class="exercise-actions">
      <button class="edit-btn" onclick="editExercise(${exercise.id})">${translate('edit')}</button>
      <button class="delete-btn" onclick="confirmDelete(${exercise.id})">${translate('delete')}</button>
    </div>
  `;
  return exerciseElement;
}

function updatePagination() {
  const { filteredExercises, exercises, currentPage, exercisesPerPage } = getState();
  const totalExercises = filteredExercises ? filteredExercises.length : exercises.length;
  const totalPages = Math.ceil(totalExercises / exercisesPerPage);
  
  document.getElementById('current-page').textContent = currentPage;
  document.getElementById('total-pages').textContent = totalPages;
  
  document.getElementById('prev-page').disabled = currentPage === 1;
  document.getElementById('next-page').disabled = currentPage === totalPages;
}

function getCurrentPageExercises() {
  const { filteredExercises, exercises, currentPage, exercisesPerPage } = getState();
  const allExercises = filteredExercises || exercises;
  const startIndex = (currentPage - 1) * exercisesPerPage;
  const endIndex = startIndex + exercisesPerPage;
  return allExercises.slice(startIndex, endIndex);
}

function updateFilterUI() {
  const { filters } = getState();
  Object.keys(filters).forEach(key => {
    const element = document.getElementById(`${key}-filter`);
    if (element) {
      element.value = filters[key] || '';
    }
  });
}

function setupEventListeners() {
  document.getElementById('add-exercise-form').addEventListener('submit', handleAddExercise);
  document.getElementById('edit-exercise-form').addEventListener('submit', handleEditExercise);
  document.getElementById('prev-page').addEventListener('click', () => changePage(-1));
  document.getElementById('next-page').addEventListener('click', () => changePage(1));
  
  // Filter listeners
  document.querySelectorAll('.filter-select').forEach(select => {
    select.addEventListener('change', applyFilters);
  });
}

function handleAddExercise(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const exerciseData = Object.fromEntries(formData.entries());
  addExercise(exerciseData);
}

function handleEditExercise(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const exerciseData = Object.fromEntries(formData.entries());
  updateExercise(exerciseData);
}

export function changePage(delta) {
  const { currentPage, filteredExercises, exercises, exercisesPerPage } = getState();
  const totalExercises = filteredExercises ? filteredExercises.length : exercises.length;
  const totalPages = Math.ceil(totalExercises / exercisesPerPage);
  const newPage = Math.max(1, Math.min(currentPage + delta, totalPages));
  
  if (newPage !== currentPage) {
    setState({ currentPage: newPage });
    updateUI();
  }
}

export function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'block';
  } else {
    console.error(`Modal with id ${modalId} not found`);
  }
}

export function hideModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'none';
  } else {
    console.error(`Modal with id ${modalId} not found`);
  }
}

// Expose necessary functions to window for HTML event handlers
window.editExercise = (id) => {
  // Implement edit exercise logic
  showModal('edit-exercise-modal');
};

window.deleteExercise = (id) => {
  if (confirm(translate('confirmDelete'))) {
    deleteExercise(id);
  }
};

export async function populateDropdowns(prefix = '') {
  const { categories, difficulties, types, equipments } = getState();
  
  populateDropdown(`${prefix}category`, categories);
  populateDropdown(`${prefix}difficulty`, difficulties);
  populateDropdown(`${prefix}type`, types);
  populateDropdown(`${prefix}equipment`, equipments);
}

function populateDropdown(id, options) {
  const select = document.getElementById(id);
  if (!select) return;
  
  select.innerHTML = `<option value="">${translate('select')}...</option>`;
  options.forEach(option => {
    const optionElement = document.createElement('option');
    optionElement.value = option.id;
    optionElement.textContent = translate(option.name);
    select.appendChild(optionElement);
  });
}
