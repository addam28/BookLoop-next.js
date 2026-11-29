// src/hooks/useIsbnLookup.js
import { useState, useEffect } from 'react';

/**
 * Known offline demo book cache for reliable college viva presentation
 * if external internet/firewall blocks Open Library API.
 */
const DEMO_ISBN_CACHE = {
  '9780132350884': {
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    publishDate: '2008',
    publishers: ['Prentice Hall'],
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600',
    pages: 464,
    category: 'Programming'
  },
  '9780262033848': {
    title: 'Introduction to Algorithms (CLRS 3rd Edition)',
    author: 'Thomas H. Cormen, Charles E. Leiserson',
    publishDate: '2009',
    publishers: ['MIT Press'],
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    pages: 1312,
    category: 'Programming'
  },
  '9780735211292': {
    title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits',
    author: 'James Clear',
    publishDate: '2018',
    publishers: ['Avery'],
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    pages: 320,
    category: 'Self Development'
  }
};

/**
 * Custom Hook: useIsbnLookup
 * 
 * VIVA / PRACTICAL EXPLANATION:
 * -----------------------------
 * 1. Purpose:
 *    Fetches official bibliographic data from the public Open Library API based on an ISBN number.
 * 
 * 2. Why AbortController in useEffect cleanup?
 *    If the user types a new ISBN or navigates away while a request is in flight,
 *    the cleanup function aborts the pending fetch to prevent race conditions
 *    and "Can't perform a React state update on an unmounted component" memory leaks.
 * 
 * 3. Loading, Error, Empty States:
 *    - `loading`: True while network request is actively in-flight.
 *    - `error`: Populated if network fails or ISBN is not found.
 *    - `book`: The normalized book data object or null.
 * 
 * @param {string} isbn - The ISBN-10 or ISBN-13 string to query.
 * @returns {{ book: Object|null, loading: boolean, error: string|null, refetch: Function }}
 */
export function useIsbnLookup(isbn) {
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Clean ISBN: remove hyphens and spaces
  const cleanIsbn = (isbn || '').replace(/[-\s]/g, '').trim();

  useEffect(() => {
    // Empty state: don't search if ISBN is too short
    if (!cleanIsbn || cleanIsbn.length < 10) {
      setBook(null);
      setLoading(false);
      setError(null);
      return;
    }

    // Setup AbortController for request cancellation
    const controller = new AbortController();
    const { signal } = controller;

    async function fetchBookData() {
      setLoading(true);
      setError(null);

      // Check offline demo cache first for instant response
      if (DEMO_ISBN_CACHE[cleanIsbn]) {
        // Small delay to simulate async network response
        await new Promise((res) => setTimeout(res, 350));
        if (!signal.aborted) {
          setBook(DEMO_ISBN_CACHE[cleanIsbn]);
          setLoading(false);
        }
        return;
      }

      try {
        const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${cleanIsbn}&format=json&jscmd=data`;
        const response = await fetch(url, { signal });

        if (!response.ok) {
          throw new Error(`Open Library API responded with status ${response.status}`);
        }

        const data = await response.json();
        const key = `ISBN:${cleanIsbn}`;

        if (!data || !data[key]) {
          throw new Error('No book found matching this ISBN on Open Library.');
        }

        const raw = data[key];

        // Normalize raw Open Library schema
        const normalized = {
          title: raw.title || 'Untitled Book',
          author: raw.authors ? raw.authors.map((a) => a.name).join(', ') : 'Unknown Author',
          publishDate: raw.publish_date || 'N/A',
          publishers: raw.publishers ? raw.publishers.map((p) => p.name) : ['Unknown Publisher'],
          coverUrl: raw.cover?.large || raw.cover?.medium || 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600',
          pages: raw.number_of_pages || null,
          category: raw.subjects && raw.subjects.length > 0 ? raw.subjects[0].name : 'Academics'
        };

        if (!signal.aborted) {
          setBook(normalized);
          setLoading(false);
        }
      } catch (err) {
        if (!signal.aborted) {
          setError(err.message || 'Failed to lookup ISBN from Open Library.');
          setBook(null);
          setLoading(false);
        }
      }
    }

    fetchBookData();

    // Cleanup function: aborts active request if ISBN changes or component unmounts
    return () => {
      controller.abort();
    };
  }, [cleanIsbn]);

  return { book, loading, error };
}
