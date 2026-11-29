// src/hooks/useLocalStorage.js
import { useState, useEffect } from 'react';

/**
 * Custom Hook: useLocalStorage
 * 
 * VIVA / PRACTICAL EXPLANATION:
 * -----------------------------
 * 1. What is a Custom Hook?
 *    A JavaScript function whose name starts with "use" and that may call other Hooks.
 *    It enables extracting and reusing component logic across multiple components without duplicating code.
 * 
 * 2. Why useLocalStorage?
 *    Encapsulates reading from and writing to browser localStorage with JSON serialization,
 *    graceful fallback handling, and synchronization with React's state lifecycle.
 * 
 * 3. Lazy Initialization:
 *    Passing a function to useState(() => ...) ensures localStorage is read only ONCE on mount,
 *    not on every component re-render.
 * 
 * @param {string} key - The localStorage storage key.
 * @param {*} initialValue - Fallback value if no data exists in localStorage.
 * @returns {[any, Function]} - [storedValue, setValue]
 */
export function useLocalStorage(key, initialValue) {
  // Lazy state initialization
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Synchronize state changes to localStorage
  useEffect(() => {
    try {
      if (storedValue === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(storedValue));
      }
    } catch (error) {
      console.warn(`Error writing to localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
