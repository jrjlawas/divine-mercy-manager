import { firestoreService } from "../../services/firestore/firestore.service";
import { QueryConstraint } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";

const EMPTY_CONSTRAINTS: QueryConstraint[] = [];

interface UseFirestoreRealtimeOptions {
  enabled?: boolean;
  constraints?: QueryConstraint[];
}

export function useFirestoreRealtime<T extends object>(
  collectionName: string,
  options: UseFirestoreRealtimeOptions = {},
) {
  const { enabled = true, constraints = EMPTY_CONSTRAINTS } = options;

  const stableConstraints = useMemo(() => constraints, [constraints]);

  const [data, setData] = useState<(T & { id: string })[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [subscriptionState, setSubscriptionState] = useState<{
    key: string;
    loading: boolean;
  }>({
    key: "",
    loading: true,
  });

  const subscriptionKey = useMemo(
    () => `${collectionName}-${enabled ? "enabled" : "disabled"}`,
    [collectionName, enabled, stableConstraints],
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    const unsubscribe = firestoreService.subscribe<T>(
      collectionName,

      (result) => {
        if (!active) return;

        setData(result);
        setError(null);
        setSubscriptionState({
          key: subscriptionKey,
          loading: false,
        });
      },

      stableConstraints,

      (err) => {
        if (!active) return;

        console.error(err);
        setError("Firestore real-time connection failed.");

        setSubscriptionState({
          key: subscriptionKey,
          loading: false,
        });
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [collectionName, enabled, stableConstraints, subscriptionKey]);

  const loading = enabled ? subscriptionState.key !== subscriptionKey || subscriptionState.loading : false;

  return {
    data,
    loading,
    error,
  };
}
