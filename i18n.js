// i18n.js

let currentLanguage = 'en'; // Default language
const translations = {
  en: {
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
    "browse-exercises": "Browse Exercises",
    "create-workout": "Create Workout (Coming Soon)",
    "view-progress": "View Progress (Coming Soon)",
    copyright: "© 2024 Björn Kenneth Holmström. All rights reserved.",
    "exercise-browser": "EPiC Exercise Browser",
    "back-to-home": "Back to Home",
    filters: "Filters:",
    "clear-filters": "Clear Filters",
    difficulty: "Difficulty",
    type: "Type",
    equipment: "Equipment",
    previous: "Previous",
    next: "Next",
    page: "Page",
    of: "of",
    wiki: "Wiki",
    video: "Video"
  },
  es: {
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
    "browse-exercises": "Explorar Ejercicios",
    "create-workout": "Crear Entrenamiento (Próximamente)",
    "view-progress": "Ver Progreso (Próximamente)",
    copyright: "© 2024 Björn Kenneth Holmström. Todos los derechos reservados.",
    "exercise-browser": "Explorador de Ejercicios EPiC",
    "back-to-home": "Volver al Inicio",
    filters: "Filtros:",
    "clear-filters": "Limpiar Filtros",
    difficulty: "Dificultad",
    type: "Tipo",
    equipment: "Equipo",
    previous: "Anterior",
    next: "Siguiente",
    page: "Página",
    of: "de",
    wiki: "Wiki",
    video: "Video"
  }
};

export function setLanguage(lang) {
  if (translations[lang]) {
    currentLanguage = lang;
    document.documentElement.lang = lang;
    updatePageLanguage();
  } else {
    console.warn("Language " + lang + " not available, falling back to English");
    currentLanguage = 'en';
  }
}

export function translate(key) {
  return translations[currentLanguage][key] || translations['en'][key] || key;
}

export function getCurrentLanguage() {
  return currentLanguage;
}

function updatePageLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(function(element) {
    var key = element.getAttribute('data-i18n');
    element.textContent = translate(key);
  });
}

// Initialize the page language
document.addEventListener('DOMContentLoaded', function() {
  setLanguage(getCurrentLanguage());
});
