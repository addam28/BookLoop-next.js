"use client";

import { useState, useEffect } from "react";

/**
 * Custom React Hook: useLocalStorage
 * Demonstrates:
 * 1. Custom hook architecture (React concept)
 * 2. useState & useEffect combination
 * 3. Client-side storage synchronization with SSR hydration safety
 *
 * @param {string} key LocalStorage key
 * @param {any} initialValue Default value if key is not found
 */
export function useLocalStorage(key, initialValue) {
  // State to store value
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Return a wrapped version of useState's setter function that persists to localStorage
  const setValue = (value) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}
