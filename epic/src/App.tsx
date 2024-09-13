import React from 'react';
import { BrowserRouter as Router, Route, Link, Routes } from 'react-router-dom';
import './App.css';
import ExerciseManager from './components/ExerciseManager/ExerciseManager';
import ExerciseProgrammer from './pages/ExerciseProgrammer';
import UserProfile from './pages/UserProfile';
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
              <Route path="/exercises" element={<ExerciseManager />} />
              <Route path="/programmer" element={<ExerciseProgrammer />} />
              <Route path="/profile" element={<UserProfile />} />
            </Routes>
          </main>
        </div>
      </Router>
    </UserProvider>
  );
}

export default App;
