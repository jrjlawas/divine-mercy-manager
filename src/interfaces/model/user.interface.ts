import { FirestoreDocument } from "../common/firestore.interface";

export interface User extends FirestoreDocument {
  firstname: string;
  lastname: string;
  username: string;
  password: string;
  role: string;
  status: "ACTIVE" | "INACTIVE";
}

export type UserCreate = Omit<User, "id" | "createdAt" | "updatedAt">;

export type UserUpdate = Partial<UserCreate>;
