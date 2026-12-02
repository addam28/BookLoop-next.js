// src/hooks/useIsbnLookup.js
import { useState, useEffect } from 'react';

/**
 * Known offline demo book cache for reliable college viva presentation
 * if external internet/firewall blocks Open Library API.
 */
const DEMO_ISBN_CACHE = {
  '9780132350884': {
    shortLabel: 'Clean Code',
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    publishDate: '2008',
    publishers: ['Prentice Hall'],
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600',
    pages: 464,
    category: 'Programming'
  },
  '9780262033848': {
    shortLabel: 'CLRS Algorithms',
    title: 'Introduction to Algorithms (CLRS 3rd Edition)',
    author: 'Thomas H. Cormen, Charles E. Leiserson',
    publishDate: '2009',
    publishers: ['MIT Press'],
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    pages: 1312,
    category: 'Data Structures & Algorithms'
  },
  '9780735211292': {
    shortLabel: 'Atomic Habits',
    title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits',
    author: 'James Clear',
    publishDate: '2018',
    publishers: ['Avery'],
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    pages: 320,
    category: 'Self Development'
  },
  '9781118063330': {
    shortLabel: 'Operating Systems',
    title: 'Operating System Concepts (9th Edition)',
    author: 'Abraham Silberschatz, Peter B. Galvin, Greg Gagne',
    publishDate: '2012',
    publishers: ['Wiley'],
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600',
    pages: 944,
    category: 'Operating Systems & Networks'
  },
  '9780073523323': {
    shortLabel: 'DBMS (Korth)',
    title: 'Database System Concepts (6th Edition)',
    author: 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan',
    publishDate: '2010',
    publishers: ['McGraw-Hill Education'],
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    pages: 1376,
    category: 'Computer Science'
  },
  '9780132126953': {
    shortLabel: 'Computer Networks',
    title: 'Computer Networks (5th Edition)',
    author: 'Andrew S. Tanenbaum, David J. Wetherall',
    publishDate: '2011',
    publishers: ['Pearson'],
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    pages: 960,
    category: 'Operating Systems & Networks'
  },
  '9780131103627': {
    shortLabel: 'C Programming (K&R)',
    title: 'The C Programming Language (2nd Edition)',
    author: 'Brian W. Kernighan, Dennis M. Ritchie',
    publishDate: '1988',
    publishers: ['Prentice Hall'],
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600',
    pages: 272,
    category: 'Programming'
  },
  '9781491950357': {
    shortLabel: 'Designing Data-Intensive Apps',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    publishDate: '2017',
    publishers: ["O'Reilly Media"],
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600',
    pages: 616,
    category: 'Computer Science'
  },
  '9788177091670': {
    shortLabel: 'H.C. Verma Physics',
    title: 'Concepts of Physics (Vol. 1)',
    author: 'H.C. Verma',
    publishDate: '2018',
    publishers: ['Bharati Bhawan'],
    coverUrl: 'https://images.unsplash.com/photo-1507842229451-772379980ee0?auto=format&fit=crop&q=80&w=600',
    pages: 462,
    category: 'Physics & Chemistry'
  },
  '9780201633610': {
    shortLabel: 'Design Patterns',
    title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    publishDate: '1994',
    publishers: ['Addison-Wesley'],
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600',
    pages: 395,
    category: 'Programming'
  },
  '9780143452126': {
    shortLabel: 'Psychology of Money',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    publishDate: '2020',
    publishers: ['Jaico Publishing House'],
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    pages: 252,
    category: 'Commerce & Finance'
  },
  '9780062316097': {
    shortLabel: 'Sapiens',
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    publishDate: '2015',
    publishers: ['Harper'],
    coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600',
    pages: 464,
    category: 'Literature & Humanities'
  }
};

export const SAMPLE_ISBNS = Object.entries(DEMO_ISBN_CACHE).map(([isbn, info]) => ({
  isbn,
  label: info.shortLabel,
  category: info.category,
}));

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
