import React from 'react';
import { BrowserRouter as Router, Route, Link, Routes } from 'react-router-dom';
import './App.css';
import ExerciseManagerPage from './pages/ExerciseManagerPage';
import ExerciseProgrammerPage from './pages/ExerciseProgrammerPage';
import UserProfilePage from './pages/UserProfilePage';
import { UserProvider } from './context/UserContext';

function App() {
  return (
    <UserProvider>
      <Router>
        <div className="App">
          <header className="App-header">
            <h1>EPiC - Exercise Programmer in Code</h1>
            <nav>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/exercises">Exercise Manager</Link></li>
                <li><Link to="/programmer">Exercise Programmer</Link></li>
                <li><Link to="/profile">User Profile</Link></li>
              </ul>
            </nav>
          </header>
          <main>
            <Routes>
              <Route path="/" element={<h2>Welcome to EPiC</h2>} />
              <Route path="/exercises" element={<ExerciseManagerPage />} />
              <Route path="/programmer" element={<ExerciseProgrammerPage />} />
              <Route path="/profile" element={<UserProfilePage />} />
            </Routes>
          </main>
        </div>
      </Router>
    </UserProvider>
  );
}

export default App;
