// filters.js
import { getState, setState } from './state.js';
import { updateUI } from './ui.js';
import { translate } from './i18n.js';
import { filterExercises } from './exerciseOperations.js';

export async function initFilters() {
  const { categories, difficulties, types, equipments } = getState();
  
  populateFilterDropdown('category-filter', categories);
  populateFilterDropdown('difficulty-filter', difficulties);
  populateFilterDropdown('type-filter', types);
  populateFilterDropdown('equipment-filter', equipments);

  setupFilterListeners();
}

export function applyFilters() {
  const filters = {
    categoryId: document.getElementById('category-filter').value || null,
    difficultyId: document.getElementById('difficulty-filter').value || null,
    typeId: document.getElementById('type-filter').value || null,
    equipmentId: document.getElementById('equipment-filter').value || null
  };
  
  setState({ filters });
  filterExercises();
}

function populateFilterDropdown(elementId, options) {
  const select = document.getElementById(elementId);
  select.innerHTML = `<option value="">${translate('all')}</option>`;
  options.forEach(option => {
    const optionElement = document.createElement('option');
    optionElement.value = option.id;
    optionElement.textContent = translate(option.name);
    select.appendChild(optionElement);
  });
}

function setupFilterListeners() {
  const filterIds = ['category-filter', 'difficulty-filter', 'type-filter', 'equipment-filter'];
  filterIds.forEach(id => {
    document.getElementById(id).addEventListener('change', applyFilters);
  });

  document.getElementById('clear-filters').addEventListener('click', clearFilters);
}

export function clearFilters() {
  const filterIds = ['category-filter', 'difficulty-filter', 'type-filter', 'equipment-filter'];
  filterIds.forEach(id => {
    document.getElementById(id).value = '';
  });
  applyFilters();
}

export function updateFilterUI() {
  const { filters } = getState();
  Object.keys(filters).forEach(key => {
    const elementId = `${key.replace('Id', '')}-filter`;
    const element = document.getElementById(elementId);
    if (element) {
      element.value = filters[key] || '';
    }
  });
}
