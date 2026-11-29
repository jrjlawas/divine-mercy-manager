import { CreateDocument, UpdateDocument } from "./firestore.interface";
import { DocumentData, QueryConstraint } from "firebase/firestore";

export interface IFirestoreService<T extends DocumentData> {
  getAll(collectionName: string, constraints?: QueryConstraint[]): Promise<(T & { id: string })[]>;

  getById(collectionName: string, documentId: string): Promise<(T & { id: string }) | null>;

  create(collectionName: string, data: CreateDocument<T>): Promise<string>;

  update(collectionName: string, documentId: string, data: UpdateDocument<T>): Promise<void>;

  delete(collectionName: string, documentId: string): Promise<void>;
}
