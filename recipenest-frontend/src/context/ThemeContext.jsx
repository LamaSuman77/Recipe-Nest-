import { createContext, useContext, useEffect, useMemo, useState } from 'react';

// Handles global light and dark theme state.
const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  // Applies theme class after mount and mode changes.
  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Toggles theme mode.
  const toggleDarkMode = () => setDarkMode((value) => !value);

  const value = useMemo(() => ({ darkMode, toggleDarkMode }), [darkMode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
