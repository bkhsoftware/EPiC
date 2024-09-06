// exercise-browser.js
window.addEventListener('error', function(event) {
  console.error('Global error:', event.error);
  console.error('Stack trace:', event.error.stack);
});

import { setLanguage, translate, getCurrentLanguage } from './i18n.js';
import { 
  getAllCategories, getAllDifficulties, getAllTypes, getAllEquipments, 
  getCategoryName, getDifficultyName, getTypeName, getEquipmentName,
  addNewExercise, deleteExercise as dbDeleteExercise, getAllExercises,
  updateExercise
} from './databaseOperations.js';
import { populateInitialData } from './dataManagement.js';
import database from './database.js';

function showSpinner() {
  document.getElementById('loading-spinner').style.display = 'flex';
}

function hideSpinner() {
  document.getElementById('loading-spinner').style.display = 'none';
}

let exercises = [];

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

let addExerciseModal = document.getElementById("add-exercise-modal");
let editExerciseModal = document.getElementById("edit-exercise-modal");

async function initExerciseBrowser() {
  try {
    await database.open();
    const isInitialized = localStorage.getItem('databaseInitialized') === 'true';

    if (!isInitialized) {
      console.log('Database not initialized, populating initial data');
      await populateInitialData();
    } else {
      console.log('Database already initialized, skipping initial population');
    }

    setLanguage(getCurrentLanguage());
    await loadExercises();
    await initializeFilters();
    setupEventListeners();
    await displayExercisesWithFilters();
  } catch (error) {
    console.error('Error in initExerciseBrowser:', error);
  }
}

async function loadExercises() {
  exercises = await getAllExercises();
  console.log(`Loaded ${exercises.length} exercises`);
}

function setupEventListeners() {
  const languageSelect = document.getElementById('language-select');
  if (languageSelect) {
    languageSelect.value = getCurrentLanguage();
    languageSelect.addEventListener('change', handleLanguageChange);
  }

  setupPagination();
  setupClearFilters();

  document.getElementById('resetDatabase').addEventListener('click', resetDatabase);
  document.getElementById('clearDatabase').addEventListener('click', clearDatabase);
}

function handleLanguageChange(event) {
  setLanguage(event.target.value);
  updateUITranslations();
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
      
      filterElement.addEventListener('change', () => {
        filters[`${setup.id}Id`] = filterElement.value || null;
        currentPage = 1;
        displayExercisesWithFilters();
      });
    } else {
      console.warn(`Filter element not found: ${setup.id}-filter`);
    }
  }
}

function populateFilterOptions(selectElement, options) {
  selectElement.innerHTML = `<option value="">${translate('All')}</option>`;
  options.forEach(option => {
    const optionElement = document.createElement('option');
    optionElement.value = option.id;
    optionElement.textContent = translate(option.name);
    selectElement.appendChild(optionElement);
  });
}

async function displayExercisesWithFilters() {
  console.log('displayExercisesWithFilters started');
  try {
    console.log('Applying filters:', filters);
    const exerciseList = document.querySelector('.exercise-list');
    if (!exerciseList) {
      console.error("Exercise list element not found");
      return;
    }
    exerciseList.innerHTML = '<p>Fetching exercises, please wait...</p>';
    exerciseList.innerHTML = '';

    // Fetch the latest exercises from the database
    exercises = await getAllExercises();

    const filteredExercises = exercises.filter(exercise => {
      for (let key in filters) {
        if (filters[key] && exercise[key] != filters[key]) {
          return false;
        }
      }
      return true;
    });

    console.log(`Filtered to ${filteredExercises.length} exercises`);

    if (filteredExercises.length === 0) {
      exerciseList.innerHTML = '<p>No exercises found matching the current filters.</p>';
    } else {
      await displayExercises(filteredExercises);
    }
  } catch (error) {
    console.error('Error in displayExercisesWithFilters:', error);
    const exerciseList = document.querySelector('.exercise-list');
    if (exerciseList) {
      exerciseList.innerHTML = '<p>An error occurred while fetching exercises. Please try again.</p>';
    }
  }
}

async function displayExercises(exercisesToDisplay) {
  console.log(`displayExercises called with ${exercisesToDisplay.length} exercises`);
  const exerciseList = document.querySelector('.exercise-list');
  if (!exerciseList) {
    console.error("Exercise list element not found");
    return;
  }

  exerciseList.innerHTML = '';

  const startIndex = (currentPage - 1) * exercisesPerPage;
  const endIndex = Math.min(startIndex + exercisesPerPage, exercisesToDisplay.length);
  const paginatedExercises = exercisesToDisplay.slice(startIndex, endIndex);

  for (const exercise of paginatedExercises) {
    const exerciseElement = await createExerciseElement(exercise);
    exerciseList.appendChild(exerciseElement);
  }

  updatePagination(exercisesToDisplay.length);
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

function updatePagination(totalExercises) {
  const totalPages = Math.max(1, Math.ceil(totalExercises / exercisesPerPage));
  currentPage = Math.min(Math.max(1, currentPage), totalPages);
  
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

function setupPagination() {
  const prevPageButton = document.getElementById('prev-page');
  const nextPageButton = document.getElementById('next-page');

  if (prevPageButton) prevPageButton.addEventListener('click', () => changePage(-1));
  if (nextPageButton) nextPageButton.addEventListener('click', () => changePage(1));
}

function updateUITranslations() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    element.textContent = translate(key);
  });

  // Update filter labels and options
  document.querySelectorAll('.filter-item').forEach(item => {
    const label = item.querySelector('label');
    const select = item.querySelector('select');
    if (label && select) {
      const key = select.id.split('-')[0]; // Assumes IDs like 'category-filter'
      label.textContent = translate(key.charAt(0).toUpperCase() + key.slice(1));
      Array.from(select.options).forEach(option => {
        if (option.value !== '') {
          option.textContent = translate(option.textContent);
        } else {
          option.textContent = translate('All');
        }
      });
    }
  });

  // Update filter labels
  const filterLabels = ['category', 'difficulty', 'type', 'equipment'];
  filterLabels.forEach(id => {
    const labelElement = document.querySelector(`label[for="${id}-filter"]`);
    if (labelElement) {
      labelElement.textContent = translate(id);
    }
  });

  // Re-display exercises to update their labels
  displayExercisesWithFilters();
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

function setupClearFilters() {
  const clearFiltersButton = document.getElementById('clear-filters');
  if (clearFiltersButton) {
    clearFiltersButton.addEventListener('click', clearFilters);
  } else {
    console.warn("'clear-filters' element not found");
  }
}

function editExercise(id) {
    openEditExerciseModal(id);
}

function confirmDelete(id) {
    if (confirm('Are you sure you want to delete this exercise?')) {
        deleteExercise(id);
    }
}

async function deleteExercise(id) {
    try {
        console.log(`Attempting to delete exercise with id: ${id}`);
        await dbDeleteExercise(id);
        console.log(`Deleted exercise with id: ${id} from database`);
        
        // Remove the exercise from the local array
        exercises = exercises.filter(exercise => exercise.id !== id);
        console.log(`Removed exercise from local array. New count: ${exercises.length}`);
        
        // Refresh the display
        await displayExercisesWithFilters();
        console.log('Display refreshed after deletion');
    } catch (error) {
        console.error('Error deleting exercise:', error);
        alert('Failed to delete exercise. Please try again.');
    }
}

// Make these functions available globally
window.editExercise = editExercise;
window.confirmDelete = confirmDelete;

// Get the modal
var modal = document.getElementById("add-exercise-modal");

// Get the button that opens the modal
var btn = document.getElementById("add-exercise");

// Get the <span> element that closes the modal
var span = document.getElementsByClassName("close")[0];

// When the user clicks the button, open the modal 
btn.onclick = function() {
  modal.style.display = "block";
}

// When the user clicks on <span> (x), close the modal
span.onclick = function() {
  modal.style.display = "none";
}

// When the user clicks anywhere outside of the modal, close it
window.onclick = function(event) {
  if (event.target == modal) {
    modal.style.display = "none";
  }
}

// Handle form submission
document.getElementById("add-exercise-form").onsubmit = async function(event) {
  event.preventDefault();
  
  const newExercise = {
    name: document.getElementById("exercise-name").value,
    categoryId: parseInt(document.getElementById("exercise-category").value),
    difficultyId: parseInt(document.getElementById("exercise-difficulty").value),
    typeId: parseInt(document.getElementById("exercise-type").value),
    equipmentId: parseInt(document.getElementById("exercise-equipment").value),
    description: document.getElementById("exercise-description").value,
    instructions: document.getElementById("exercise-instructions").value,
    wikiLink: document.getElementById("exercise-wiki-link").value,
    videoLink: document.getElementById("exercise-video-link").value
  };

  console.log("New exercise data:", newExercise); // Add this line for debugging

  try {
    await addNewExercise(newExercise);
    modal.style.display = "none";
    await displayExercisesWithFilters(); // Refresh the exercise list
  } catch (error) {
    console.error("Error adding exercise:", error);
    alert("Failed to add exercise. Please try again.");
  }
}

async function openEditExerciseModal(exerciseId) {
    const exercise = exercises.find(ex => ex.id === exerciseId);
    if (!exercise) {
        console.error(`Exercise with id ${exerciseId} not found`);
        return;
    }

    // Populate dropdowns first
    await populateDropdowns();

    // Now set the values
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

    editExerciseModal.style.display = "block";
}

async function handleAddExerciseSubmit(event) {
    event.preventDefault();
  
    const newExercise = {
        name: document.getElementById("exercise-name").value,
        categoryId: parseInt(document.getElementById("exercise-category").value),
        difficultyId: parseInt(document.getElementById("exercise-difficulty").value),
        typeId: parseInt(document.getElementById("exercise-type").value),
        equipmentId: parseInt(document.getElementById("exercise-equipment").value),
        description: document.getElementById("exercise-description").value,
        instructions: document.getElementById("exercise-instructions").value,
        wikiLink: document.getElementById("exercise-wiki-link").value,
        videoLink: document.getElementById("exercise-video-link").value
    };

    console.log("New exercise data:", newExercise);

    try {
        await addNewExercise(newExercise);
        addExerciseModal.style.display = "none";
        await loadExercises(); // Refresh the exercises array
        await displayExercisesWithFilters(); // Refresh the exercise list
        alert("Exercise added successfully!");
    } catch (error) {
        console.error("Error adding exercise:", error);
        alert("Failed to add exercise. Please try again.");
    }
}

async function handleEditExerciseSubmit(event) {
    event.preventDefault();
    
    const exerciseId = parseInt(document.getElementById("edit-exercise-id").value);
    const updatedExercise = {
        id: exerciseId,
        name: document.getElementById("edit-exercise-name").value,
        categoryId: parseInt(document.getElementById("edit-exercise-category").value),
        difficultyId: parseInt(document.getElementById("edit-exercise-difficulty").value),
        typeId: parseInt(document.getElementById("edit-exercise-type").value),
        equipmentId: parseInt(document.getElementById("edit-exercise-equipment").value),
        description: document.getElementById("edit-exercise-description").value,
        instructions: document.getElementById("edit-exercise-instructions").value,
        wikiLink: document.getElementById("edit-exercise-wiki-link").value,
        videoLink: document.getElementById("edit-exercise-video-link").value
    };

    try {
        await updateExercise(updatedExercise);
        exercises = await getAllExercises(); // Refresh the local exercises array
        await displayExercisesWithFilters(); // Refresh the display
        editExerciseModal.style.display = "none";
        alert("Exercise updated successfully!");
    } catch (error) {
        console.error("Error updating exercise:", error);
        alert("Failed to update exercise. Please try again.");
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Add exercise modal
    var addExerciseBtn = document.getElementById("add-exercise");
    var addExerciseSpan = document.querySelector("#add-exercise-modal .close");

    addExerciseBtn.onclick = function() {
        addExerciseModal.style.display = "block";
    }

    addExerciseSpan.onclick = function() {
        addExerciseModal.style.display = "none";
    }

    // Edit exercise modal
    var editExerciseSpan = document.querySelector("#edit-exercise-modal .close");

    editExerciseSpan.onclick = function() {
        editExerciseModal.style.display = "none";
    }

    // Close modals when clicking outside
    window.onclick = function(event) {
        if (event.target == addExerciseModal) {
            addExerciseModal.style.display = "none";
        }
        if (event.target == editExerciseModal) {
            editExerciseModal.style.display = "none";
        }
    }

    // Set up form submission handlers
    document.getElementById("add-exercise-form").onsubmit = handleAddExerciseSubmit;
    document.getElementById("edit-exercise-form").onsubmit = handleEditExerciseSubmit;
});

// Populate category, difficulty, type, and equipment dropdowns
async function populateDropdowns() {
  const categories = await getAllCategories();
  const difficulties = await getAllDifficulties();
  const types = await getAllTypes();
  const equipments = await getAllEquipments();

  // Populate dropdowns for both add and edit forms
  populateSelect("exercise-category", categories);
  populateSelect("exercise-difficulty", difficulties);
  populateSelect("exercise-type", types);
  populateSelect("exercise-equipment", equipments);

  populateSelect("edit-exercise-category", categories);
  populateSelect("edit-exercise-difficulty", difficulties);
  populateSelect("edit-exercise-type", types);
  populateSelect("edit-exercise-equipment", equipments);
}

function populateSelect(selectId, options) {
  const select = document.getElementById(selectId);
  if (!select) {
    console.warn(`Select element with id "${selectId}" not found`);
    return;
  }
  select.innerHTML = `<option value="">${translate('Select')}...</option>`;
  options.forEach(option => {
    const optionElement = document.createElement("option");
    optionElement.value = option.id;
    optionElement.textContent = translate(option.name);
    select.appendChild(optionElement);
  });
}

async function resetDatabase() {
  if (confirm("Are you sure you want to reset the database to its default state? This will remove all custom exercises and restore the initial set.")) {
    try {
      await database.close();
      await deleteDatabase();
      localStorage.removeItem('databaseInitialized'); // Ensure this line is here
      await database.open();
      await populateInitialData();
      await loadExercises();
      currentPage = 1;
      await displayExercisesWithFilters();
      localStorage.setItem('databaseInitialized', 'true'); // Set the flag after successful initialization
      alert("Database has been reset to its default state.");
    } catch (error) {
      console.error("Error during database reset:", error);
      alert("An error occurred while resetting the database. Please try again.");
    }
  }
}

async function clearDatabase() {
  if (confirm("Are you sure you want to clear the database? This will remove ALL exercises and cannot be undone.")) {
    try {
      await database.close();
      const dbName = 'EPiCDatabase';
      await new Promise((resolve, reject) => {
        const request = indexedDB.deleteDatabase(dbName);
        request.onerror = () => reject(new Error("Error deleting database."));
        request.onsuccess = () => {
          console.log("Database deleted successfully");
          resolve();
        };
      });

      exercises = []; // Clear the local exercises array
      //localStorage.removeItem('databaseInitialized'); // Ensure the flag is removed

      console.log("Database cleared and initialized flag reset");
      await database.open();
      await displayExercisesWithFilters(); // Refresh the display
      window.location.reload();
    } catch (error) {
      console.error("Error during database clear:", error);
      alert("An error occurred while clearing the database. Please try again.");
    }
  }
}

async function deleteDatabase() {
  const dbName = 'EPiCDatabase';
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(dbName);
    request.onerror = () => reject(new Error("Error deleting database."));
    request.onsuccess = () => {
      console.log("Database deleted successfully");
      resolve();
    };
  });
}

async function getExercisesWithFilters(filters) {
    console.log('getExercisesWithFilters called with filters:', filters);
    try {
        const allExercises = await database.getAll('exercises');
        console.log(`Retrieved ${allExercises.length} exercises from database`);

        const filteredExercises = allExercises.filter(exercise => {
            for (let key in filters) {
                if (filters[key] && exercise[key] != filters[key]) {
                    return false;
                }
            }
            return true;
        });

        console.log(`Filtered to ${filteredExercises.length} exercises`);
        return filteredExercises;
    } catch (error) {
        console.error('Error in getExercisesWithFilters:', error);
        throw error;
    }
}

async function initPage() {
    try {
        await initExerciseBrowser();
        await populateDropdowns();
    } catch (error) {
        console.error('Error during page initialization:', error);
        alert('An error occurred while initializing the page. Please refresh and try again.');
    }
}

window.editExercise = editExercise;
window.confirmDelete = confirmDelete;

// Single event listener for DOMContentLoaded
document.addEventListener('DOMContentLoaded', initPage);
