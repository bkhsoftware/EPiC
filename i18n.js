// i18n.js

let currentLanguage = 'en'; // Default language

const enTranslations = {
  welcome: "Welcome to EPiC",
  categories: "Exercise Categories",
  gym: "Gym",
  yoga: "Yoga",
  calisthenics: "Calisthenics",
  cardio: "Cardio",
  pilates: "Pilates",
  hiit: "HIIT",
  gymnastics: "Gymnastics",
  offlineTitle: "Oops! You're Offline",
  offlineMessage: "It looks like you've lost your internet connection. Don't worry, EPiC has got you covered!",
  offlineCapabilities: "You can still access your saved workouts and create new ones offline.",
  offlineTip: "Tip: Make sure you're connected to the internet to sync your latest workouts and access new features.",
  subtitle: "Exercise Programmer in Code",
  "choose-option": "Choose an option to get started:",
  "manage-exercises": "Manage Exercises",
  "create-workout": "Create Workout (Coming Soon)",
  "view-progress": "View Progress (Coming Soon)",
  copyright: "© 2024 Björn Kenneth Holmström. All rights reserved.",
  "exercise-manager": "EPiC Exercise Manager",
  "back-to-home": "Back to Home",
  filters: "Filters:",
  category: "Category",
  difficulty: "Difficulty",
  type: "Type",
  equipment: "Equipment",
  "clear-filters": "Clear Filters",
  "add-exercise": "Add Exercise",
  confirmDeleteMessage: "Are you sure you want to delete this exercise?",
  previous: "Previous",
  next: "Next",
  page: "Page",
  of: "of",
  wiki: "Wiki",
  video: "Video",
  "add-new-exercise": "Add New Exercise",
  "edit-exercise": "Edit Exercise",
  "save-exercise": "Save Exercise",
  "exercise-name": "Name:",
  "exercise-category": "Category:",
  "exercise-difficulty": "Difficulty:",
  "exercise-type": "Type:",
  "exercise-equipment": "Equipment:",
  "exercise-description": "Description:",
  "exercise-instructions": "Instructions:",
  "exercise-wiki-link": "Wiki Link:",
  "exercise-video-link": "Video Link:",
  "reset-database": "Reset Database to Default",
  "clear-database": "Clear Database",

  // Categories
  Calisthenics: "Calisthenics",
  Weightlifting: "Weightlifting",
  Cardio: "Cardio",
  Yoga: "Yoga",
  Pilates: "Pilates",

  // Difficulties
  Beginner: "Beginner",
  Intermediate: "Intermediate",
  Advanced: "Advanced",

  // Types
  Strength: "Strength",
  Endurance: "Endurance",
  Flexibility: "Flexibility",
  Balance: "Balance",

  // Equipment
  None: "None",
  Dumbbells: "Dumbbells",
  Barbell: "Barbell",
  "Resistance Bands": "Resistance Bands",
  "Yoga Mat": "Yoga Mat",
  "Pull-up Bar": "Pull-up Bar",
};

const esTranslations = {
  welcome: "Bienvenido a EPiC",
  categories: "Categorías de Ejercicios",
  gym: "Gimnasio",
  yoga: "Yoga",
  calisthenics: "Calistenia",
  cardio: "Cardio",
  pilates: "Pilates",
  hiit: "HIIT",
  gymnastics: "Gimnasia",
  offlineTitle: "¡Ups! Estás sin conexión",
  offlineMessage: "Parece que has perdido tu conexión a internet. ¡No te preocupes, EPiC te tiene cubierto!",
  offlineCapabilities: "Aún puedes acceder a tus entrenamientos guardados y crear nuevos sin conexión.",
  offlineTip: "Consejo: Asegúrate de estar conectado a internet para sincronizar tus últimos entrenamientos y acceder a nuevas funciones.",
  subtitle: "Programador de Ejercicios en Código",
  "choose-option": "Elige una opción para comenzar:",
  "manage-exercises": "Gestionar Ejercicios",
  "create-workout": "Crear Entrenamiento (Próximamente)",
  "view-progress": "Ver Progreso (Próximamente)",
  copyright: "© 2024 Björn Kenneth Holmström. Todos los derechos reservados.",
  "exercise-manager": "Gerente de Ejercicios EPiC",
  "back-to-home": "Volver al Inicio",
  filters: "Filtros:",
  "clear-filters": "Limpiar Filtros",
  "add-exercise": "Añadir Ejercicio",
  confirmDeleteMessage: "¿Estás seguro de que quieres eliminar este ejercicio?",
  category: "Categoría",
  difficulty: "Dificultad",
  type: "Tipo",
  equipment: "Equipo",
  previous: "Anterior",
  next: "Siguiente",
  page: "Página",
  of: "de",
  wiki: "Wiki",
  video: "Video",
  "add-new-exercise": "Añadir nuevo ejercicio",
  "edit-exercise": "Editar Ejercicio",
  "save-exercise": "Guardar Ejercicio",
  "exercise-name": "Nombre:",
  "exercise-category": "Categoría:",
  "exercise-difficulty": "Dificultad:",
  "exercise-type": "Tipo:",
  "exercise-equipment": "Equipo:",
  "exercise-description": "Descripción:",
  "exercise-instructions": "Instrucciones:",
  "exercise-wiki-link": "Enlace de Wiki:",
  "exercise-video-link": "Enlace de Video:",
  "reset-database": "Restablecer Base de Datos",
  "clear-database": "Limpiar Base de Datos",

  // Categories
  Calisthenics: "Calistenia",
  Weightlifting: "Levantamiento de pesas",
  Cardio: "Cardio",
  Yoga: "Yoga",
  Pilates: "Pilates",

  // Difficulties
  Beginner: "Principiante",
  Intermediate: "Intermedio",
  Advanced: "Avanzado",

  // Types
  Strength: "Fuerza",
  Endurance: "Resistencia",
  Flexibility: "Flexibilidad",
  Balance: "Equilibrio",

  // Equipment
  None: "Ninguno",
  Dumbbells: "Mancuernas",
  Barbell: "Barra",
  "Resistance Bands": "Bandas de resistencia",
  "Yoga Mat": "Esterilla de yoga",
  "Pull-up Bar": "Barra de dominadas",
};

const translations = {
  en: enTranslations,
  es: esTranslations
};

export function setLanguage(lang) {
  if (translations[lang]) {
    currentLanguage = lang;
    localStorage.setItem('epicLanguage', lang);
    document.documentElement.lang = lang;
    updatePageLanguage();
  } else {
    console.warn("Language " + lang + " not available, falling back to English");
    currentLanguage = 'en';
    localStorage.setItem('epicLanguage', 'en');
  }
}

export function getCurrentLanguage() {
  return localStorage.getItem('epicLanguage') || 'en';
}

export function translate(key) {
  // Use getCurrentLanguage() instead of currentLanguage to ensure we're always using the latest setting
  return translations[getCurrentLanguage()][key] || translations['en'][key] || key;
}

export function updatePageLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    element.textContent = translate(key);
  });
}

// Initialize the page language
document.addEventListener('DOMContentLoaded', function() {
  setLanguage(getCurrentLanguage());
});

export { translations };
