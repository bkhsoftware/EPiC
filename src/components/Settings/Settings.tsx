import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import styles from './Settings.module.css';

interface SettingsProps {
  showPreviews: boolean;
  setShowPreviews: (show: boolean) => void;
}

const Settings: React.FC<SettingsProps> = ({ showPreviews, setShowPreviews }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className={styles.settings}>
      <h2>Settings</h2>
      <div className={styles.settingItem}>
        <label htmlFor="showPreviews">
          <input
            type="checkbox"
            id="showPreviews"
            checked={showPreviews}
            onChange={(e) => setShowPreviews(e.target.checked)}
          />
          Show image and video previews
        </label>
      </div>
      <div className={styles.settingItem}>
        <label htmlFor="darkMode">
          <input
            type="checkbox"
            id="darkMode"
            checked={theme === 'dark'}
            onChange={toggleTheme}
          />
          Dark Mode
        </label>
      </div>
    </div>
  );
};

export default Settings;
