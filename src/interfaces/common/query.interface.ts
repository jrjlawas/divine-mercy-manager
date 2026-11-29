import { QueryConstraint } from "firebase/firestore";

export interface FirestoreQueryOptions {
  constraints?: QueryConstraint[];
}

export interface FirestorePagination {
  pageSize: number;
  lastDocument?: unknown;
}

export interface FirestoreFilter {
  field: string;
  operator: "==" | "!=" | ">" | ">=" | "<" | "<=" | "array-contains" | "in" | "not-in" | "array-contains-any";
  value: unknown;
}

export interface FirestoreSort {
  field: string;
  direction: "asc" | "desc";
}
