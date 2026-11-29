import { firestoreService } from "../../services/firestore/firestore.service";
import { QueryConstraint } from "firebase/firestore";
import { useCallback, useEffect, useMemo, useState } from "react";

// Stable default query constraints
const EMPTY_CONSTRAINTS: QueryConstraint[] = [];

interface UseFirestoreOptions {
  autoFetch?: boolean;
  constraints?: QueryConstraint[];
}

export function useFirestore<T extends object>(collectionName: string, options: UseFirestoreOptions = {}) {
  const { autoFetch = true, constraints = EMPTY_CONSTRAINTS } = options;

  const stableConstraints = useMemo(() => constraints, [constraints]);

  // States
  const [data, setData] = useState<(T & { id: string })[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // FETCH ALL
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await firestoreService.getAll<T>(collectionName, stableConstraints);

      setData(result);

      return result;
    } catch (err) {
      console.error(err);
      setError("Failed to retrieve records.");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [collectionName, stableConstraints]);

  // GET BY ID
  const getById = useCallback(
    async (id: string) => {
      try {
        setError(null);

        return await firestoreService.getById<T>(collectionName, id);
      } catch (err) {
        console.error(err);
        setError("Failed to retrieve record.");
        throw err;
      }
    },
    [collectionName],
  );

  // CREATE
  const create = useCallback(
    async (record: T) => {
      try {
        setError(null);

        const id = await firestoreService.create(collectionName, record);

        await fetchData();

        return id;
      } catch (err) {
        console.error(err);
        setError("Failed to create record.");
        throw err;
      }
    },
    [collectionName, fetchData],
  );

  // UPDATE
  const update = useCallback(
    async (id: string, record: Partial<T>) => {
      try {
        setError(null);

        await firestoreService.update<T>(collectionName, id, record);

        await fetchData();
      } catch (err) {
        console.error(err);
        setError("Failed to update record.");
        throw err;
      }
    },
    [collectionName, fetchData],
  );

  // DELETE
  const remove = useCallback(
    async (id: string) => {
      try {
        setError(null);

        await firestoreService.delete(collectionName, id);

        setData((previous) => previous.filter((item) => item.id !== id));
      } catch (err) {
        console.error(err);
        setError("Failed to delete record.");
        throw err;
      }
    },
    [collectionName],
  );

  // AUTO FETCH
  useEffect(() => {
    if (autoFetch) {
      void fetchData().catch(() => {
        // Error is already captured in fetchData.
      });
    }
  }, [autoFetch, fetchData]);

  return {
    data,
    loading,
    error,

    // Operations
    fetchData,
    getById,
    create,
    update,
    remove,

    // State helpers
    setData,
    clearError: () => setError(null),
  };
}
