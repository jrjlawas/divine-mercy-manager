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
    [collectionName, enabled],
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

      (err: Error & { code?: string }) => {
        if (!active) return;

        console.error("Firestore realtime subscription failed:", {
          code: err.code,
          message: err.message,
          error: err,
          collection: collectionName,
        });

        setError(
          err.code
            ? `Firestore error (${err.code}): ${err.message}`
            : err.message || "Firestore real-time connection failed.",
        );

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
    data: enabled ? data : [],
    loading,
    error: enabled ? error : null,
  };
}
