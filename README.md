# EPiC (Exercise Programmer in Code)

EPiC is a Progressive Web App (PWA) that helps users browse and filter exercises, with offline functionality and multi-language support. Future versions will include features for creating and managing custom workout routines.

## Features

- Browse a comprehensive database of exercises
- Filter exercises by category, difficulty, type, and equipment
- Add, edit, and delete exercises
- Reset database to default state or clear all exercises
- Offline functionality for use without internet connection
- Multi-language support (currently English and Spanish)
- Responsive design for use on various devices
- Pagination for better navigation through exercise list

## Technologies Used

- HTML5, CSS3, and JavaScript (ES6+)
- IndexedDB for client-side storage
- Service Workers for offline functionality

## Getting Started

### Prerequisites

- Modern web browser with JavaScript enabled (e.g., Chrome, Firefox, Safari)
- Node.js and npm (for running a local development server)

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/bjornkennethholmstrom/EPiC.git
   ```
2. Navigate to the project directory:
   ```
   cd EPiC
   ```
3. Install http-server globally (if not already installed):
   ```
   npm install -g http-server
   ```

### Running the Application

1. Start the local development server:
   ```
   http-server
   ```
2. Open your web browser and navigate to `http://localhost:8080` (or the port number provided by http-server).

Note: Using a local development server is necessary to avoid CORS issues when loading module scripts.

## Usage

1. Open the app in your web browser at `http://localhost:8080`.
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
3. Make sure all script tags in your HTML files use the `type="module"` attribute for ES6 module support.
4. When using import statements in your JavaScript files, include the `.js` extension:
   ```javascript
   import { someFunction } from './someModule.js';
   ```

## Contributing

While this project is primarily for personal use and learning, suggestions and feedback are welcome. Please open an issue to discuss potential changes or improvements.

## License

This project is licensed under a custom license - see the [LICENSE.md](LICENSE.md) file for details.

## Acknowledgments

- Claude AI for assisting with development and problem-solving
- MDN Web Docs for reference on web technologies
- The open-source community for inspiration and resources

## Future Plans

- Implement custom workout creation and management
- Add user accounts and data synchronization
- Integrate diet and meal planning features
- Expand exercise database and add more languages
- Implement data export and import functionality
