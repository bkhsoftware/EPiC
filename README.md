# EPiC (Exercise Programmer in Code)

EPiC is a Progressive Web App (PWA) that helps users browse and filter exercises, with offline functionality and multi-language support. It's designed to be accessible via web browsers and installable on Android devices through Google Play.

## Features

- Browse a comprehensive database of exercises
- Filter exercises by category, difficulty, type, and equipment
- Add, edit, and delete exercises
- Reset database to default state or clear all exercises
- Offline functionality for use without internet connection
- Multi-language support (currently English and Spanish)
- Responsive design for use on various devices
- Pagination for better navigation through exercise list
- Installable as a PWA on supported devices
- Available on Google Play Store as a Trusted Web Activity (TWA)

## Technologies Used

- React for building the user interface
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
2. Use the filters to find exercises based on category, difficulty, type, or equipment.
3. Click on an exercise to view more details.
4. Use the "Add Exercise" button to add new exercises to the database.
5. Use the "Edit" and "Delete" buttons to modify or remove existing exercises.
6. Use the "Reset Database" button to restore the default set of exercises.
7. Use the "Clear Database" button to remove all exercises from the database.
8. Use the language selector to switch between English and Spanish.
9. Navigate through exercise pages using the pagination controls.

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
- Google's PWA and TWA documentation
- MDN Web Docs for reference on web technologies
- The open-source community for inspiration and resources

## Future Plans

- Implement custom workout creation and management
- Add user accounts and data synchronization
- Integrate diet and meal planning features
- Expand exercise database and add more languages
- Implement data export and import functionality
- Explore additional native features using Capacitor
