// state.js
const STORAGE_KEY = 'epicAppState';

let state = {
  exercises: [],
  filters: {
    categoryId: null,
    difficultyId: null,
    typeId: null,
    equipmentId: null
  },
  currentPage: 1,
  exercisesPerPage: 10,
  categories: [],
  difficulties: [],
  types: [],
  equipments: [],
  language: 'en'
};

export function initState() {
  const savedState = localStorage.getItem(STORAGE_KEY);
  if (savedState) {
    state = JSON.parse(savedState);
  }
}

export function getState() {
  return { ...state };
}

export function setState(newState) {
  state = { ...state, ...newState };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
  state = {
    exercises: [],
    filters: {
      categoryId: null,
      difficultyId: null,
      typeId: null,
      equipmentId: null
    },
    currentPage: 1,
    exercisesPerPage: 10,
    categories: [],
    difficulties: [],
    types: [],
    equipments: [],
    language: 'en'
  };
}
