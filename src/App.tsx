import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Link, Routes } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './i18n';
import './theme.css'; 
import './App.css';
import ExerciseManagerPage from './pages/ExerciseManagerPage';
import ExerciseProgrammerPage from './pages/ExerciseProgrammerPage';
import UserProfilePage from './pages/UserProfilePage';
import Settings from './components/Settings/Settings';
import { UserProvider } from './context/UserContext';
import { ThemeProvider } from './context/ThemeContext';

const languageOptions = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'sv', name: 'Svenska' },
];

function App() {
  const { t, i18n } = useTranslation();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPreviews, setShowPreviews] = useState(true);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setIsLanguageMenuOpen(false);
  };

  const filteredLanguages = languageOptions.filter(lang =>
    lang.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ThemeProvider>
      <UserProvider>
        <Router>
          <div className="App">
            <header className="App-header">
              <h1>{t('common.welcome')}</h1>
              <nav>
                <ul>
                  <li><Link to="/">{t('common.home')}</Link></li>
                  <li><Link to="/exercises">{t('common.exerciseManager')}</Link></li>
                  <li><Link to="/programmer">{t('common.exerciseProgrammer')}</Link></li>
                  <li><Link to="/profile">{t('common.userProfile')}</Link></li>
                  <li><Link to="/settings">{t('common.settings')}</Link></li>
                </ul>
              </nav>
              <div className="language-selector">
                <button onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}>
                  {t('common.language')}
                </button>
                {isLanguageMenuOpen && (
                  <div className="language-dropdown">
                    <input
                      type="text"
                      placeholder={t('common.searchLanguage')}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <ul>
                      {filteredLanguages.map((lang) => (
                        <li 
                          key={lang.code} 
                          onClick={() => changeLanguage(lang.code)}
                          className={i18n.language === lang.code ? 'selected' : ''}
                        >
                          {lang.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </header>
            <main>
              <Routes>
                <Route path="/" element={<h2>{t('common.description')}</h2>} />
                <Route path="/exercises" element={<ExerciseManagerPage showPreviews={showPreviews} />} />
                <Route path="/programmer" element={<ExerciseProgrammerPage />} />
                <Route path="/profile" element={<UserProfilePage />} />
                <Route path="/settings" element={<Settings showPreviews={showPreviews} setShowPreviews={setShowPreviews} />} />
              </Routes>
            </main>
          </div>
        </Router>
      </UserProvider>
    </ThemeProvider>
  );
}

export default App;
