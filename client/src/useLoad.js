// Loads data from the API for a page.
// Usage: const { data, error, reload } = useLoad('/labs');
// data is null while the first request is still running.
import { useEffect, useState } from 'react';
import { api } from './api.js';

export function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let outdated = false; // true when the page has already asked for something newer
    api.get(path)
      .then((result) => {
        if (outdated) return;
        setData(result);
        setError(null);
      })
      .catch((err) => { if (!outdated) setError(err); });
    return () => { outdated = true; };
  }, [path, attempt]);

  // Adding 1 to "attempt" makes the effect run again.
  return { data, error, setError, reload: () => setAttempt((number) => number + 1) };
}
