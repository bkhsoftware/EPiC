// exercise-browser.js
import { setLanguage, translate, getCurrentLanguage } from './i18n.js';
import { 
  getAllCategories, getAllDifficulties, getAllTypes, getAllEquipments, 
  getExercisesWithFilters, getCategoryName, getDifficultyName, getTypeName, getEquipmentName 
} from './databaseOperations.js';

let filters = {
  categoryId: null,
  difficultyId: null,
  typeId: null,
  equipmentId: null
};

// Add this function to handle clearing filters
function clearFilters() {
  filters = {
    categoryId: null,
    difficultyId: null,
    typeId: null,
    equipmentId: null
  };

  // Reset all select elements to their default option
  document.querySelectorAll('select').forEach(select => {
    select.value = '';
  });

  // Refresh the exercise list
  currentPage = 1;
  displayExercisesWithFilters();
}


let currentPage = 1;
const exercisesPerPage = 10;

async function initExerciseBrowser() {
  // ... (keep existing language setup code)

  await initializeFilters();
  updateUITranslations();

  document.getElementById('prev-page').addEventListener('click', () => changePage(-1));
  document.getElementById('next-page').addEventListener('click', () => changePage(1));
  document.getElementById('clear-filters').addEventListener('click', clearFilters);

  // Initial display of exercises
  await displayExercisesWithFilters();
}

async function initializeFilters() {
  const filterSetups = [
    { id: 'category', getAll: getAllCategories },
    { id: 'difficulty', getAll: getAllDifficulties },
    { id: 'type', getAll: getAllTypes },
    { id: 'equipment', getAll: getAllEquipments }
  ];

  for (const setup of filterSetups) {
    const filterElement = document.getElementById(`${setup.id}-filter`);
    const options = await setup.getAll();
    populateFilterOptions(filterElement, options);
    
    filterElement.addEventListener('change', (event) => {
      filters[`${setup.id}Id`] = event.target.value || null;
      currentPage = 1;
      displayExercisesWithFilters();
    });
  }
}

function populateFilterOptions(selectElement, options) {
  selectElement.innerHTML = '<option value="">All</option>';
  options.forEach(option => {
    const optionElement = document.createElement('option');
    optionElement.value = option.id;
    optionElement.textContent = translate(option.name);
    selectElement.appendChild(optionElement);
  });
}



async function displayExercisesWithFilters() {
  const exercises = await getExercisesWithFilters(filters);
  displayExercises(exercises);
}

async function displayExercises(exercises) {
  const exerciseList = document.getElementById('exercise-list');
  exerciseList.innerHTML = '';

  const startIndex = (currentPage - 1) * exercisesPerPage;
  const endIndex = startIndex + exercisesPerPage;
  const paginatedExercises = exercises.slice(startIndex, endIndex);

  for (const exercise of paginatedExercises) {
    const exerciseElement = await createExerciseElement(exercise);
    exerciseList.appendChild(exerciseElement);
  }

  updatePagination(exercises.length);
}

async function createExerciseElement(exercise) {
  const template = document.getElementById('exercise-item-template');
  const exerciseElement = template.content.cloneNode(true);

  exerciseElement.querySelector('.exercise-name').textContent = exercise.name;

  const categoryName = await getCategoryName(exercise.categoryId);
  const difficultyName = await getDifficultyName(exercise.difficultyId);
  const typeName = await getTypeName(exercise.typeId);
  const equipmentName = await getEquipmentName(exercise.equipmentId);

  exerciseElement.querySelector('.exercise-details').textContent = 
    `${translate(categoryName)} | ${translate(difficultyName)} | ${translate(typeName)} | ${translate(equipmentName)}`;
  
  const wikiLink = exerciseElement.querySelector('.wiki-link');
  wikiLink.href = exercise.wikiLink;
  wikiLink.textContent = translate('wiki');

  const videoLink = exerciseElement.querySelector('.video-link');
  videoLink.href = exercise.videoLink;
  videoLink.textContent = translate('video');

  return exerciseElement;
}

function updatePagination(totalExercises) {
  const totalPages = Math.ceil(totalExercises / exercisesPerPage);
  document.getElementById('current-page').textContent = currentPage;
  document.getElementById('total-pages').textContent = totalPages;
  
  document.getElementById('prev-page').disabled = currentPage === 1;
  document.getElementById('next-page').disabled = currentPage === totalPages;
}

// Update changePage function
function changePage(delta) {
  currentPage += delta;
  displayExercisesWithFilters();
}

function updateUITranslations() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    element.textContent = translate(key);
  });
}

// Initialize the exercise browser
initExerciseBrowser();
