import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const THEMES = {
  dark: {
    background: "#070B14",
    card: "rgba(22, 29, 45, 0.7)",
    primary: "#2ECC71",
    secondary: "#00E676",
    text: "#FFFFFF",
    textSecondary: "#8B949E",
    border: "rgba(255, 255, 255, 0.1)",
    tabBar: "rgba(15, 23, 42, 0.95)",
    status: "light-content",
  },
  light: {
    background: "#F8FAFC",
    card: "#FFFFFF",
    primary: "#2ECC71",
    secondary: "#27ae60",
    text: "#0F172A",
    textSecondary: "#64748B",
    border: "rgba(0, 0, 0, 0.05)",
    tabBar: "rgba(255, 255, 255, 0.95)",
    status: "dark-content",
  }
};

type ThemeContextType = {
  isDarkMode: boolean;
  toggleTheme: () => void;
  colors: typeof THEMES.dark;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('user_theme');
      if (savedTheme !== null) {
        setIsDarkMode(savedTheme === 'dark');
      } else {
        setIsDarkMode(systemColorScheme === 'dark');
      }
    } catch (e) {
      // Gracefully fall back to system theme if AsyncStorage is missing
      setIsDarkMode(systemColorScheme === 'dark');
    }
  };

  const toggleTheme = async () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    try {
      await AsyncStorage.setItem('user_theme', newMode ? 'dark' : 'light');
    } catch (e) {
      // Ignore save error if storage is unavailable
    }
  };

  const colors = isDarkMode ? THEMES.dark : THEMES.light;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
