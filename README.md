# EPiC (Exercise Programmer in Code)

EPiC is a Progressive Web App (PWA) that helps users browse and filter exercises, create custom workout plans, and manage their fitness routines. It offers offline functionality and multi-language support, and is designed to be accessible via web browsers and installable on Android devices through Google Play.

## New Direction

EPiC is evolving to prepare for potential integration with CosmicSyncCore, a P2P-based platform that will enable decentralized data storage and synchronization. While maintaining current functionality, we are refactoring the codebase to be more modular and adaptable to future P2P capabilities.

## Features

- Browse a comprehensive database of exercises
- Advanced filtering of exercises by category, difficulty, type, equipment, and muscle group
- Add, edit, and delete exercises
- Generate personalized workout plans based on user preferences
- Fine-grained control over workout program generation:
  - Exercise variety level
  - Workout intensity
  - Strength vs cardio focus
  - Set and rep ranges
  - Session duration
- Save and load custom workout plans
- Offline functionality for use without internet connection
- Multi-language support (currently English, Spanish, and Swedish)
- Responsive design for use on various devices
- Dark mode with a terminal-like theme
- Customizable settings for user preferences
- Installable as a PWA on supported devices
- Available on Google Play Store as a Trusted Web Activity (TWA)

## Program Generation Controls

The new program generation interface allows users to customize their workout plans with the following parameters:

- **Exercise Variety**: Control how much variation there is between workout sessions
- **Workout Intensity**: Adjust the overall intensity of the generated program
- **Strength vs Cardio**: Balance between strength training and cardiovascular exercises
- **Sets and Reps**: Define custom ranges for exercise sets and repetitions
- **Session Duration**: Set the desired length of workout sessions

These controls help create more personalized and effective workout programs that match individual preferences and goals.

## Latest Updates (v0.4.2)

- Advanced workout program controls for customization
  - Exercise variety preference slider
  - Workout intensity control
  - Strength vs cardio focus adjustment
  - Set and rep range controls
  - Session duration control
- Improved exercise selection algorithm with muscle group targeting
- Debug information panel for workout generation

## Technologies Used

- React for building the user interface
- TypeScript for type-safe code
- i18next for internationalization
- HTML5, CSS3, and JavaScript (ES6+)
- CSS variables for theming
- IndexedDB for client-side storage
- Service Workers for offline functionality
- Web App Manifest for PWA support
- Trusted Web Activities (TWA) for Google Play Store distribution

## Getting Started

### Prerequisites

- Node.js and npm
- Modern web browser with JavaScript enabled

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/bjornkennethholmstrom/EPiC.git
   ```
2. Navigate to the project directory:
   ```
   cd EPiC
   ```
3. Install dependencies:
   ```
   npm install
   ```

### Running the Application

1. Start the development server:
   ```
   npm start
   ```
2. Open your web browser and navigate to `http://localhost:3000`.

### File and folder tree
.
├── CHANGELOG.md
├── docs
├── LICENSE.md
├── package.json
├── package-lock.json
├── public
│   ├── app-icons
│   ├── index.html
│   ├── locales
│   │   ├── en
│   │   │   └── translation.json
│   │   ├── es
│   │   │   └── translation.json
│   │   └── sv
│   │       └── translation.json
│   ├── manifest.json
│   └── robots.txt
├── README.md
├── service-worker.js
├── src
│   ├── App.css
│   ├── App.tsx
│   ├── assets
│   │   └── favicon.ico
│   ├── components
│   │   ├── common
│   │   │   ├── ErrorBoundary.tsx
│   │   │   └── Toast
│   │   │       └── Toast.tsx
│   │   ├── ExerciseManager
│   │   │   ├── ConfirmationDialog.module.css
│   │   │   ├── ConfirmationDialog.tsx
│   │   │   ├── ExerciseForm.module.css
│   │   │   ├── ExerciseForm.tsx
│   │   │   ├── ExerciseList.module.css
│   │   │   ├── ExerciseList.tsx
│   │   │   ├── ExerciseManager.module.css
│   │   │   ├── ExerciseManager.tsx
│   │   │   ├── ExerciseView.module.css
│   │   │   ├── ExerciseView.tsx
│   │   │   ├── ImagePreview.module.css
│   │   │   ├── ImagePreview.tsx
│   │   │   ├── Modal.module.css
│   │   │   ├── Modal.tsx
│   │   │   ├── Pagination.module.css
│   │   │   ├── Pagination.tsx
│   │   │   ├── SearchFilter.module.css
│   │   │   ├── SearchFilter.tsx
│   │   │   ├── TagInput.module.css
│   │   │   ├── TagInput.tsx
│   │   │   ├── VideoPreview.module.css
│   │   │   └── VideoPreview.tsx
│   │   ├── ExerciseProgrammer
│   │   │   ├── ProgramGenerator.module.css
│   │   │   ├── ProgramGenerator.tsx
│   │   │   ├── WorkoutPlanManager.module.css
│   │   │   └── WorkoutPlanManager.tsx
│   │   ├── Settings
│   │   │   ├── Settings.module.css
│   │   │   └── Settings.tsx
│   │   └── UserProfile
│   │       ├── UserProfileForm.module.css
│   │       └── UserProfileForm.tsx
│   ├── context
│   │   ├── ThemeContext.tsx
│   │   └── UserContext.tsx
│   ├── css
│   │   ├── cssdesktop.css
│   │   ├── cssmobile.css
│   │   ├── csstablet.css
│   │   ├── old styles.css
│   │   └── styles.css
│   ├── data
│   │   ├── exercises
│   │   │   ├── ...
│   │   │   ...
│   │   └── generate_imports.py
│   ├── hooks
│   │   └── useUserProfile.ts
│   ├── html
│   │   ├── exercise-manager.html
│   │   ├── index.html
│   │   └── offline.html
│   ├── i18n.ts
│   ├── index.css
│   ├── index.tsx
│   ├── js
│   │   ├── app.js
│   │   ├── cache.js
│   │   ├── database.js
│   │   ├── databaseOperations.js
│   │   ├── dataManagement.js
│   │   ├── exercise-manager.js
│   │   ├── exerciseOperations.js
│   │   ├── filters.js
│   │   ├── i18n.js
│   │   ├── serviceWorkerManager.js
│   │   ├── state.js
│   │   ├── ui.js
│   │   └── utils.js
│   ├── models
│   │   └── modelDefinitions.ts
│   ├── pages
│   │   ├── ExerciseManagerPage.module.css
│   │   ├── ExerciseManagerPage.tsx
│   │   ├── ExerciseProgrammerPage.module.css
│   │   ├── ExerciseProgrammerPage.tsx
│   │   ├── UserProfile.module.css
│   │   └── UserProfilePage.tsx
│   ├── react-app-env.d.ts
│   ├── reportWebVitals.ts
│   ├── services
│   │   ├── dataLayer.ts
│   │   ├── exerciseService.ts
│   │   ├── IndexedDBService.ts
│   │   └── userService.ts
│   ├── serviceWorkerRegistration.ts
│   ├── service-worker.ts
│   ├── setupTests.ts
│   ├── __tests__
│   │   ├── components
│   │   │   ├── ExerciseManager
│   │   │   │   ├── ExerciseForm.test.tsx
│   │   │   │   ├── ExerciseList.test.tsx
│   │   │   │   ├── ExerciseManager.test.tsx
│   │   │   │   ├── Pagination.test.tsx
│   │   │   │   └── SearchFilter.test.tsx
│   │   │   ├── ExerciseProgrammer
│   │   │   │   ├── ProgramGenerator.test.tsx
│   │   │   │   └── WorkoutPlanManager.test.tsx
│   │   │   └── UserProfile
│   │   │       └── UserProfileForm.test.tsx
│   │   ├── context
│   │   │   └── UserContext.test.tsx
│   │   ├── hooks
│   │   │   └── useUserProfile.test.ts
│   │   └── integration
│   │       └── ExerciseManager.test.tsx
│   ├── theme.css
│   ├── types
│   │   ├── index.ts
│   │   └── workout.ts
│   └── utils
│       ├── localStorage.ts
│       └── workoutUtils.ts
├── temp
├── tsconfig.json
└── updated-readme.md


## Usage

1. Open the app in your web browser or install it as a PWA.
2. Use the language selector to choose your preferred language.
3. Navigate through the app using the menu options.
4. Use the Exercise Manager to view, add, edit, or delete exercises.
5. Generate personalized workout plans using the Exercise Programmer.
6. Save your favorite workout plans and load them later.
7. Use the advanced filters to find exercises based on various criteria.

## Development

To set up the development environment:

1. Ensure you have Node.js and npm installed.
2. Follow the installation instructions above.
3. For PWA development, test using Chrome's Lighthouse tool.
4. For TWA development, refer to the [TWA Quick Start Guide](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start/).

## License

This project is licensed under a custom license - see the [LICENSE.md](LICENSE.md) file for details.

## Acknowledgments

- React community for providing a robust framework
- i18next for internationalization support
- Google's PWA and TWA documentation
- MDN Web Docs for reference on web technologies
- The open-source community for inspiration and resources

## Future Plans

- Integration with CosmicSyncCore for P2P data synchronization
- Implement user accounts and data synchronization
- Integrate diet and meal planning features
- Expand exercise database and add more languages
- Implement data export and import functionality
- Explore additional native features using Capacitor
