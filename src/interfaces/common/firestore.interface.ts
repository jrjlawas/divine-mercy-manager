import { Timestamp } from "firebase/firestore";

// Base document shared by all collections
export interface FirestoreDocument {
  id: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// Generic create input
export type CreateDocument<T> = Omit<T, "id" | "createdAt" | "updatedAt">;

// Generic update input
export type UpdateDocument<T> = Partial<CreateDocument<T>>;

// Generic document result
export interface FirestoreResult<T> {
  data: T[];
  total?: number;
}

// Generic single document result
export interface FirestoreSingleResult<T> {
  data: T | null;
}

// Generic operation response
export interface FirestoreResponse<T = void> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
