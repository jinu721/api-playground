import React from 'react';
import { ApiIcon, SettingsIcon, SunIcon, MoonIcon, MenuIcon } from '../Icons';
import styles from './Header.module.css';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  onOpenSettings,
}) => {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.logo}>
          <span className={styles.logoText}>API Playground</span>
        </div>
      </div>

      <div className={styles.right}>
        <button
          className={styles.iconButton}
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
        </button>
        
        <button
          className={styles.iconButton}
          onClick={onOpenSettings}
          title="Settings"
        >
          <SettingsIcon size={16} />
        </button>
      </div>
    </header>
  );
};