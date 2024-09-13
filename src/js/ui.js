import { getState, setState } from './state.js';
import { translate } from './i18n.js';
import { applyFilters } from './filters.js';
import { addExercise, updateExercise, deleteExercise } from './exerciseOperations.js';
import { getCategoryName, getDifficultyName, getTypeName, getEquipmentName } from './databaseOperations.js';

// Main UI functions
export function initUI() {
  setupEventListeners();
  handleResize();
  updateUI();
}

export function updateUI() {
  updateExerciseList();
  updatePagination();
  updateFilterUI();
}

// Responsive layout functions
function handleResize() {
  const width = window.innerWidth;
  const container = document.querySelector('.container');
  const filters = document.querySelector('.filters');
  const exerciseList = document.querySelector('.exercise-list');

  if (width < 768) {
    // Mobile layout
    container.classList.remove('tablet', 'desktop');
    container.classList.add('mobile');
    filters.classList.add('collapsible');
    exerciseList.classList.remove('grid');
  } else if (width < 1024) {
    // Tablet layout
    container.classList.remove('mobile', 'desktop');
    container.classList.add('tablet');
    filters.classList.remove('collapsible');
    exerciseList.classList.add('grid');
  } else {
    // Desktop layout
    container.classList.remove('mobile', 'tablet');
    container.classList.add('desktop');
    filters.classList.remove('collapsible');
    exerciseList.classList.add('grid');
  }
}

// Exercise list functions
async function updateExerciseList() {
  const exercisesToDisplay = getCurrentPageExercises();
  const exerciseList = document.querySelector('.exercise-list');
  exerciseList.innerHTML = '';
  for (const exercise of exercisesToDisplay) {
    const exerciseElement = await createExerciseElement(exercise);
    exerciseList.appendChild(exerciseElement);
  }
}

async function createExerciseElement(exercise) {
  const exerciseElement = document.createElement('div');
  exerciseElement.className = 'exercise-item';

  const [categoryName, difficultyName, typeName, equipmentName] = await Promise.all([
    getCategoryName(exercise.categoryId),
    getDifficultyName(exercise.difficultyId),
    getTypeName(exercise.typeId),
    getEquipmentName(exercise.equipmentId)
  ]);

  exerciseElement.innerHTML = `
    <h3 class="exercise-name">${exercise.name}</h3>
    <div class="exercise-details">
      <p><strong>${translate('category')}:</strong> ${translate(categoryName)}</p>
      <p><strong>${translate('difficulty')}:</strong> ${translate(difficultyName)}</p>
      <p><strong>${translate('type')}:</strong> ${translate(typeName)}</p>
      <p><strong>${translate('equipment')}:</strong> ${translate(equipmentName)}</p>
    </div>
    <div class="exercise-description ${window.innerWidth < 768 ? 'collapsible' : ''}">
      ${exercise.description ? `<p><strong>${translate('description')}:</strong> ${exercise.description}</p>` : ''}
      ${exercise.instructions ? `<p><strong>${translate('instructions')}:</strong> ${exercise.instructions}</p>` : ''}
    </div>
    <div class="exercise-links">
      ${exercise.wikiLink ? `<a href="${exercise.wikiLink}" target="_blank" rel="noopener noreferrer" class="wiki-btn">${translate('wiki')}</a>` : ''}
      ${exercise.videoLink ? `<a href="${exercise.videoLink}" target="_blank" rel="noopener noreferrer" class="video-btn">${translate('video')}</a>` : ''}
    </div>
    <div class="exercise-actions">
      <button class="edit-btn" onclick="editExercise(${exercise.id})">${translate('edit')}</button>
      <button class="delete-btn" onclick="confirmDelete(${exercise.id})">${translate('delete')}</button>
    </div>
  `;

  if (window.innerWidth < 768) {
    const descriptionToggle = document.createElement('button');
    descriptionToggle.className = 'description-toggle';
    descriptionToggle.textContent = translate('showMore');
    descriptionToggle.onclick = () => toggleDescription(exerciseElement);
    exerciseElement.querySelector('.exercise-description').before(descriptionToggle);
  }

  return exerciseElement;
}

function toggleDescription(exerciseElement) {
  const description = exerciseElement.querySelector('.exercise-description');
  const toggle = exerciseElement.querySelector('.description-toggle');
  description.classList.toggle('show');
  toggle.textContent = description.classList.contains('show') ? translate('showLess') : translate('showMore');
}

// Pagination functions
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

// Filter functions
function updateFilterUI() {
  const { filters } = getState();
  Object.keys(filters).forEach(key => {
    const element = document.getElementById(`${key}-filter`);
    if (element) {
      element.value = filters[key] || '';
    }
  });
}

// Event listeners
function setupEventListeners() {
  window.addEventListener('resize', handleResize);
  document.getElementById('add-exercise-form').addEventListener('submit', handleAddExercise);
  document.getElementById('edit-exercise-form').addEventListener('submit', handleEditExercise);
  document.getElementById('prev-page').addEventListener('click', () => changePage(-1));
  document.getElementById('next-page').addEventListener('click', () => changePage(1));
  
  document.querySelectorAll('.filter-select').forEach(select => {
    select.addEventListener('change', applyFilters);
  });

  const filterToggle = document.querySelector('.filter-toggle');
  if (filterToggle) {
    filterToggle.addEventListener('click', toggleFilters);
  }
}

function toggleFilters() {
  const filters = document.querySelector('.filters');
  filters.classList.toggle('show');
}

// Form handlers
function handleAddExercise(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const exerciseData = Object.fromEntries(formData.entries());
  addExercise(exerciseData);
  hideModal('add-exercise-modal');
}

function handleEditExercise(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const exerciseData = Object.fromEntries(formData.entries());
  updateExercise(exerciseData);
  hideModal('edit-exercise-modal');
}

// Modal functions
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

// Dropdown population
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

// Window functions for HTML event handlers
window.editExercise = (id) => {
  showModal('edit-exercise-modal');
};

window.confirmDelete = (id) => {
  if (confirm(translate('confirmDelete'))) {
    deleteExercise(id);
  }
};
