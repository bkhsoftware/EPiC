# Changelog

All notable changes to the EPiC (Exercise Programmer in Code) project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.2] - 2024-11-29

### Added
- Advanced workout program controls for customization
  - Exercise variety preference slider
  - Workout intensity control
  - Strength vs cardio focus adjustment
  - Set and rep range controls
  - Session duration control
- Improved exercise selection algorithm with muscle group targeting
- Debug information panel for workout generation

### Changed
- Enhanced workout plan generation with better exercise distribution
- Improved type safety across components
- Updated exercise duration calculations for better accuracy
- Refined user interface for program controls

### Fixed
- Type conflicts in workout generation parameters
- Exercise duration calculation edge cases
- Component prop type mismatches
- Exercise selection algorithm bugs

## [0.4.1] - 2024-10-25

### Added
- Unified exercise service layer for consistent data handling
- Centralized exercise management functionality
- Dark mode support for Exercise Programmer components
- Debug panel for development troubleshooting

### Changed
- Refactored exercise data loading to use a single consistent approach
- Updated exercise service to handle both local storage and data layer
- Improved exercise manager to use the unified service layer
- Enhanced dark mode theming with better contrast ratios

### Fixed
- Exercise loading inconsistencies between components
- Button contrast issues in dark mode
- Data layer initialization issues
- Exercise filtering and loading edge cases

### Technical Changes
- Consolidated exercise loading logic into unified service
- Implemented proper TypeScript types for exercise management
- Added proper error handling for exercise operations
- Enhanced data layer initialization process

## [0.4.0] - 2024-10-11

### Added
- Implemented dark mode with a terminal-like theme
- Added a Settings component for user preferences
- Created a theme context for managing app-wide theme state
- Implemented image and video preview toggle functionality
- Added CSS variables for consistent theming across components

### Changed
- Updated the app's color scheme to use CSS variables for easy theming
- Improved contrast and readability in both light and dark modes
- Enhanced the Settings component with better styling and functionality

### Fixed
- Resolved styling issues in the Settings component
- Fixed contrast issues in various components for better accessibility

## [0.3.0] - 2024-09-27

### Added
- Implemented internationalization (i18n) support using i18next
- Added language selection feature with English, Spanish, and Swedish options
- Integrated search functionality for language selection
- Created a more welcoming and informative front page
- Implemented comprehensive error handling for i18n-related issues

### Changed
- Refactored App component to include language selection and improve overall layout
- Updated CSS styles for better visual appeal and responsiveness
- Improved user interface for language selection and navigation
- Enhanced the Exercise Manager component to use i18n translations

### Fixed
- Resolved issues with translation file loading and parsing
- Fixed styling issues related to language selector and page links

## [0.2.0] - 2024-08-15

### Added
- Advanced filtering options for exercises (by difficulty, equipment, category, type, and muscle group)
- Visual indicators for active filters
- "Clear Filters" button to reset all filters at once
- Workout plan generation based on user preferences
- Ability to save and load custom workout plans
- WorkoutPlanManager component for managing saved plans

### Changed
- Enhanced Exercise Manager with improved UI and functionality
- Updated ExerciseProgrammer component to include workout plan management
- Improved responsive design for better cross-device compatibility

### Technical Changes
- Initiated transition to PWA and TWA architecture
- Converted the application to a Progressive Web App (PWA)
- Implemented React for the user interface
- Added Web App Manifest for PWA support
- Integrated Trusted Web Activity (TWA) for Google Play Store distribution
- Improved offline capabilities using advanced Service Worker strategies
- Enhanced IndexedDB usage for robust local data management

## [0.1.0] - 2023-07-30
- Initial development version
