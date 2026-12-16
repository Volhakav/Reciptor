import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { collectPantryNames } from '../lib/matchScore';

/** Loads the user's pantry product names (used for recipe match scores). */
export function usePantryNames(): string[] {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    api
      .get('/pantry')
      .then((res) => {
        if (active) setNames(collectPantryNames(res.data));
      })
      .catch((err) => {
        // Match scores are optional, so a failure only hides them.
        console.warn('Failed to load pantry for match scores:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  return names;
}
