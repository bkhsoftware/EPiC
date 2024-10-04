# EPiC (Exercise Programmer in Code)

EPiC is a Progressive Web App (PWA) that helps users browse and filter exercises, create custom workout plans, and manage their fitness routines. It offers offline functionality and multi-language support, and is designed to be accessible via web browsers and installable on Android devices through Google Play.

## New Direction

EPiC is evolving to prepare for potential integration with CosmicSyncCore, a P2P-based platform that will enable decentralized data storage and synchronization. While maintaining current functionality, we are refactoring the codebase to be more modular and adaptable to future P2P capabilities.

## Features

- Browse a comprehensive database of exercises
- Advanced filtering of exercises by category, difficulty, type, equipment, and muscle group
- Add, edit, and delete exercises
- Generate personalized workout plans based on user preferences
- Save and load custom workout plans
- Offline functionality for use without internet connection
- Multi-language support (currently English, Spanish, and Swedish)
- Responsive design for use on various devices
- Pagination for better navigation through exercise list
- Dark mode with a terminal-like theme
- Customizable settings for user preferences
- Installable as a PWA on supported devices
- Available on Google Play Store as a Trusted Web Activity (TWA)

## Latest Updates (v0.4.0)

- Implemented dark mode with a terminal-like theme
- Added a Settings component for user preferences
- Created a theme context for managing app-wide theme state
- Implemented image and video preview toggle functionality
- Enhanced overall UI with improved contrast and readability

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
