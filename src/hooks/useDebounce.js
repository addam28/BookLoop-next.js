"use client";

import { useState, useEffect } from "react";

/**
 * Custom React Hook: useDebounce
 * Demonstrates:
 * 1. Debouncing search inputs to prevent excessive re-renders / API calls
 * 2. Advanced useEffect cleanup patterns (clearing setTimeout timers)
 *
 * @param {any} value Input value to debounce
 * @param {number} delay Delay in milliseconds (default: 400ms)
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Set timer to update debounced value after specified delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup timer if value changes before delay has passed (avoids memory leaks)
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
