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
- Multi-language support (currently English and Spanish)
- Responsive design for use on various devices
- Pagination for better navigation through exercise list
- Installable as a PWA on supported devices
- Available on Google Play Store as a Trusted Web Activity (TWA)

## Upcoming Features

- Modular data layer to support multiple backend options
- Enhanced offline capabilities
- Improved state management for complex data flows
- Preparation for P2P data synchronization (via CosmicSyncCore)

## Technologies Used

- React for building the user interface
- TypeScript for type-safe code
- HTML5, CSS3, and JavaScript (ES6+)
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
   git clone https://github.com/yourusername/EPiC.git
   ```
2. Navigate to the project directory:
   ```
   cd EPiC/epic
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

## Development

To set up the development environment:

1. Ensure you have Node.js and npm installed.
2. Follow the installation instructions above.
3. For PWA development, test using Chrome's Lighthouse tool.
4. For TWA development, refer to the [TWA Quick Start Guide](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start/).

## Contributing

We welcome contributions to EPiC! Please read our contributing guidelines before submitting pull requests.

## License

This project is licensed under a custom license - see the [LICENSE.md](LICENSE.md) file for details.

## Acknowledgments

- React community for providing a robust framework
- Google's PWA and TWA documentation
- MDN Web Docs for reference on web technologies
- The open-source community for inspiration and resources
- Claude 3.5 Sonnet for development assistance and brainstorming

## Future Plans

- Implement user accounts and data synchronization
- Integrate diet and meal planning features
- Expand exercise database and add more languages
- Implement data export and import functionality
- Explore additional native features using Capacitor
- Integration with CosmicSyncCore for P2P capabilities
