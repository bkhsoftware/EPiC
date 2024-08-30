// exercise-browser.js
window.addEventListener('error', function(event) {
  console.error('Global error:', event.error);
  console.error('Stack trace:', event.error.stack);
});

import { setLanguage, translate, getCurrentLanguage, translations } from './i18n.js';
import { 
  getAllCategories, getAllDifficulties, getAllTypes, getAllEquipments, 
  getExercisesWithFilters, getCategoryName, getDifficultyName, getTypeName, getEquipmentName,
  addNewExercise, deleteExercise as dbDeleteExercise
} from './databaseOperations.js';

function showSpinner() {
  document.getElementById('loading-spinner').style.display = 'flex';
}

function hideSpinner() {
  document.getElementById('loading-spinner').style.display = 'none';
}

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
    //showSpinner();
    try {
        console.log('Fetching exercises with filters:', filters);
        const exerciseList = document.querySelector('.exercise-list');
        if (!exerciseList) {
            console.error("Exercise list element not found");
            return;
        }
        exerciseList.innerHTML = '<p>Fetching exercises, please wait...</p>';
        
        const exercises = await getExercisesWithFilters(filters);
        console.log(`Fetched ${exercises.length} exercises`);
        
        if (exercises.length === 0) {
            console.log('No exercises found matching the current filters');
            exerciseList.innerHTML = '<p>No exercises found matching the current filters.</p>';
        } else {
            console.log('Calling displayExercises');
            await displayExercises(exercises);
            console.log('displayExercises completed');
        }
    } catch (error) {
        console.error('Error in displayExercisesWithFilters:', error);
        const exerciseList = document.querySelector('.exercise-list');
        if (exerciseList) {
            exerciseList.innerHTML = '<p>An error occurred while fetching exercises. Please try again.</p>';
        }
    } finally {
        //hideSpinner();
        console.log('displayExercisesWithFilters completed');
    }
}

async function displayExercises(exercises) {
    console.log(`displayExercises called with ${exercises.length} exercises`);
    const exerciseList = document.querySelector('.exercise-list');
    if (!exerciseList) {
        console.error("Exercise list element not found");
        return;
    }

    exerciseList.innerHTML = '';

    const startIndex = (currentPage - 1) * exercisesPerPage;
    const endIndex = startIndex + exercisesPerPage;
    const paginatedExercises = exercises.slice(startIndex, endIndex);

    for (const exercise of paginatedExercises) {
        const exerciseElement = document.createElement('div');
        exerciseElement.className = 'exercise-item';
        exerciseElement.innerHTML = `
            <h3 class="exercise-name">${exercise.name}</h3>
            <div class="exercise-details">
                <p><strong>${translate('Category')}:</strong> ${translate(await getCategoryName(exercise.categoryId))}</p>
                <p><strong>${translate('Difficulty')}:</strong> ${translate(await getDifficultyName(exercise.difficultyId))}</p>
                <p><strong>${translate('Type')}:</strong> ${translate(await getTypeName(exercise.typeId))}</p>
                <p><strong>${translate('Equipment')}:</strong> ${translate(await getEquipmentName(exercise.equipmentId))}</p>
                ${exercise.description ? `<p><strong>${translate('Description')}:</strong> ${exercise.description}</p>` : ''}
                ${exercise.instructions ? `<p><strong>${translate('Instructions')}:</strong> ${exercise.instructions}</p>` : ''}
            </div>
            <div class="exercise-links">
                ${exercise.wikiLink ? `<p><strong>${translate('Wiki')}:</strong> <a href="${exercise.wikiLink}" target="_blank" rel="noopener noreferrer">${translate('Wiki')}</a></p>` : ''}
                ${exercise.videoLink ? `<p><strong>${translate('Video')}:</strong> <a href="${exercise.videoLink}" target="_blank" rel="noopener noreferrer">${translate('Video')}</a></p>` : ''}
            </div>
            <div class="exercise-actions">
                <button class="edit-btn" onclick="editExercise(${exercise.id})">${translate('Edit')}</button>
                <button class="delete-btn" onclick="confirmDelete(${exercise.id})">${translate('Delete')}</button>
            </div>
        `;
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

function editExercise(id) {
    // Implement edit functionality
    console.log(`Editing exercise with id: ${id}`);
    // You might want to open a modal or navigate to an edit page
    // For now, we'll just log the action
}

function confirmDelete(id) {
    if (confirm('Are you sure you want to delete this exercise?')) {
        deleteExercise(id);
    }
}

async function deleteExercise(id) {
    try {
        await dbDeleteExercise(id);
        console.log(`Deleted exercise with id: ${id}`);
        // Refresh the exercise list
        await displayExercisesWithFilters();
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
    alert("Exercise added successfully!");
  } catch (error) {
    console.error("Error adding exercise:", error);
    alert("Failed to add exercise. Please try again.");
  }
}

// Populate category, difficulty, type, and equipment dropdowns
async function populateDropdowns() {
  const categories = await getAllCategories();
  const difficulties = await getAllDifficulties();
  const types = await getAllTypes();
  const equipments = await getAllEquipments();

  populateSelect("exercise-category", categories);
  populateSelect("exercise-difficulty", difficulties);
  populateSelect("exercise-type", types);
  populateSelect("exercise-equipment", equipments);
}

function populateSelect(selectId, options) {
  const select = document.getElementById(selectId);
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
        const dbName = 'EPiCDatabase';
        const request = indexedDB.deleteDatabase(dbName);

        request.onerror = function(event) {
            console.error("Error resetting database.");
        };

        request.onsuccess = async function(event) {
            console.log("Database reset successfully");
            alert("Database has been reset to its default state. The page will now reload.");
            await database.open(); // Reopen the database
            await populateInitialData(); // Populate initial data
            window.location.reload();
        };
    }
}


async function clearDatabase() {
    if (confirm("Are you sure you want to clear the database? This will remove ALL exercises and cannot be undone.")) {
        const dbName = 'EPiCDatabase';
        const request = indexedDB.deleteDatabase(dbName);

        request.onerror = function(event) {
            console.error("Error clearing database.");
        };

        request.onsuccess = async function(event) {
            console.log("Database cleared successfully");
            alert("Database has been cleared. The page will now reload.");
            await database.open(); // Reopen the database
            window.location.reload();
        };
    }
}

document.getElementById('resetDatabase').addEventListener('click', resetDatabase);
document.getElementById('clearDatabase').addEventListener('click', clearDatabase);

document.getElementById('language-select').addEventListener('change', (event) => {
  setLanguage(event.target.value);
  updateUITranslations();
});

// Call updateUITranslations on page load
document.addEventListener('DOMContentLoaded', () => {
  updateUITranslations();
});

// Call this function when the page loads
document.addEventListener("DOMContentLoaded", populateDropdowns);

document.addEventListener('DOMContentLoaded', initExerciseBrowser);
