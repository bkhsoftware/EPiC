// exercise-browser.js
window.addEventListener('error', function(event) {
  console.error('Global error:', event.error);
  console.error('Stack trace:', event.error.stack);
});

import { setLanguage, translate, getCurrentLanguage, translations } from './i18n.js';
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

let currentPage = 1;
const exercisesPerPage = 10;

function clearFilters() {
  filters = {
    categoryId: null,
    difficultyId: null,
    typeId: null,
    equipmentId: null
  };

  document.querySelectorAll('select').forEach(select => {
    select.value = '';
  });

  currentPage = 1;
  displayExercisesWithFilters();
}

async function initExerciseBrowser() {
  try {
    setLanguage(getCurrentLanguage());

    const languageSelect = document.getElementById('language-select');
    if (languageSelect) {
      languageSelect.value = getCurrentLanguage();
      languageSelect.addEventListener('change', (event) => {
        setLanguage(event.target.value);
        updateUITranslations();
        displayExercisesWithFilters();
      });
    }

    await initializeFilters();
    updateUITranslations();
    await displayExercisesWithFilters();

    const prevPageButton = document.getElementById('prev-page');
    const nextPageButton = document.getElementById('next-page');
    const clearFiltersButton = document.getElementById('clear-filters');

    if (prevPageButton) {
      prevPageButton.addEventListener('click', () => changePage(-1));
    } else {
      console.warn("'prev-page' element not found");
    }

    if (nextPageButton) {
      nextPageButton.addEventListener('click', () => changePage(1));
    } else {
      console.warn("'next-page' element not found");
    }

    if (clearFiltersButton) {
      clearFiltersButton.addEventListener('click', clearFilters);
    } else {
      console.warn("'clear-filters' element not found");
    }
  } catch (error) {
    console.error('Error in initExerciseBrowser:', error);
  }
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
    if (filterElement) {
      const options = await setup.getAll();
      populateFilterOptions(filterElement, options);
      
      filterElement.addEventListener('change', (event) => {
        filters[`${setup.id}Id`] = event.target.value || null;
        currentPage = 1;
        displayExercisesWithFilters();
      });
    } else {
      console.warn(`Filter element not found: ${setup.id}-filter`);
    }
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
  try {
    const exercises = await getExercisesWithFilters(filters);
    await displayExercises(exercises);
  } catch (error) {
    console.error('Error in displayExercisesWithFilters:', error);
  }
}

async function displayExercises(exercises) {
  const exerciseList = document.getElementById('exercise-list');
  if (!exerciseList) {
    console.warn("Exercise list element not found");
    return;
  }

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
  if (!template) {
    console.warn("Exercise item template not found");
    return document.createElement('div');
  }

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
  const currentPageElement = document.getElementById('current-page');
  const totalPagesElement = document.getElementById('total-pages');
  const prevPageButton = document.getElementById('prev-page');
  const nextPageButton = document.getElementById('next-page');

  if (currentPageElement) currentPageElement.textContent = currentPage;
  if (totalPagesElement) totalPagesElement.textContent = totalPages;
  
  if (prevPageButton) prevPageButton.disabled = currentPage === 1;
  if (nextPageButton) nextPageButton.disabled = currentPage === totalPages;
}

function changePage(delta) {
  currentPage += delta;
  displayExercisesWithFilters();
}

function updateUITranslations() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    element.textContent = translate(key);
  });

  updateFilterTranslations();
}

function updateFilterTranslations() {
  const filterIds = ['category', 'difficulty', 'type', 'equipment'];
  filterIds.forEach(id => {
    const filterElement = document.getElementById(`${id}-filter`);
    if (filterElement) {
      Array.from(filterElement.options).forEach(option => {
        if (option.value !== '') {
          option.textContent = translate(option.textContent);
        }
      });
    }
  });
}

document.addEventListener('DOMContentLoaded', initExerciseBrowser);
