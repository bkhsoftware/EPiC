# Changelog

All notable changes to the EPiC (Exercise Programmer in Code) project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Abstract data layer to support multiple backend options
- Enhanced custom hooks for data management
- Improved offline functionality in service worker
- Comprehensive error handling mechanism
- Unit tests for critical components and services

### Changed
- Refactored exerciseService to use the new abstract data layer
- Updated project structure to support future CosmicSyncCore integration
- Enhanced state management for improved data flow
- Improved documentation for code and architecture decisions

### Planned
- Integration with CosmicSyncCore for P2P data synchronization
- Implementation of more robust state management solution (e.g., Redux or MobX)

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
