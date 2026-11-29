import { db } from "../../config/firebase";
import {
  addDoc,
  collection,
  CollectionReference,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  //   orderBy,
  limit,
  onSnapshot,
  query,
  QueryConstraint,
  QueryDocumentSnapshot,
  serverTimestamp,
  setDoc,
  startAfter,
  Unsubscribe,
  updateDoc,
  where,
  WhereFilterOp,
} from "firebase/firestore";

export class FirestoreService {
  // Collection reference
  private getCollection(collectionName: string): CollectionReference {
    return collection(db, collectionName);
  }

  // Map Firestore document
  private mapDocument<T>(document: QueryDocumentSnapshot<DocumentData>): T & { id: string } {
    return {
      id: document.id,
      ...document.data(),
    } as T & { id: string };
  }

  // CREATE DOCUMENT (Auto-generated ID)
  async create<T extends object>(collectionName: string, data: T): Promise<string> {
    const docRef = await addDoc(this.getCollection(collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return docRef.id;
  }

  // CREATE DOCUMENT (Custom ID)
  async createWithId<T extends object>(collectionName: string, documentId: string, data: T): Promise<void> {
    const docRef = doc(db, collectionName, documentId);

    await setDoc(docRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  // GET ALL DOCUMENTS
  async getAll<T>(collectionName: string, constraints: QueryConstraint[] = []): Promise<(T & { id: string })[]> {
    const q = query(this.getCollection(collectionName), ...constraints);

    const snapshot = await getDocs(q);

    return snapshot.docs.map((document) => this.mapDocument<T>(document));
  }

  // GET DOCUMENT BY ID
  async getById<T>(collectionName: string, documentId: string): Promise<(T & { id: string }) | null> {
    const docRef = doc(db, collectionName, documentId);

    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) return null;

    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as T & { id: string };
  }

  // GET BY FIELD
  async getWhere<T>(
    collectionName: string,
    field: string,
    operator: WhereFilterOp,
    value: unknown,
  ): Promise<(T & { id: string })[]> {
    return this.getAll<T>(collectionName, [where(field, operator, value)]);
  }

  // UPDATE DOCUMENT
  async update<T extends object>(collectionName: string, documentId: string, data: Partial<T>): Promise<void> {
    const docRef = doc(db, collectionName, documentId);

    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  }

  // DELETE DOCUMENT
  async delete(collectionName: string, documentId: string): Promise<void> {
    const docRef = doc(db, collectionName, documentId);

    await deleteDoc(docRef);
  }

  // PAGINATED QUERY
  async getPaginated<T>(
    collectionName: string,
    pageSize: number,
    lastDocument?: QueryDocumentSnapshot<DocumentData>,
    constraints: QueryConstraint[] = [],
  ) {
    const q = query(
      this.getCollection(collectionName),
      ...constraints,
      ...(lastDocument ? [startAfter(lastDocument)] : []),
      limit(pageSize),
    );

    const snapshot = await getDocs(q);

    return {
      data: snapshot.docs.map((document) => this.mapDocument<T>(document)),
      lastDocument: snapshot.docs[snapshot.docs.length - 1] ?? null,
      hasMore: snapshot.docs.length === pageSize,
    };
  }

  // REAL-TIME SUBSCRIPTION
  subscribe<T>(
    collectionName: string,
    callback: (data: (T & { id: string })[]) => void,
    constraints: QueryConstraint[] = [],
    onError?: (error: Error) => void,
  ): Unsubscribe {
    const q = query(this.getCollection(collectionName), ...constraints);

    return onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((document) => this.mapDocument<T>(document));

        callback(data);
      },
      (error) => {
        if (onError) onError(error);
        else console.error("Firestore subscription error:", error);
      },
    );
  }
}

// Singleton instance
export const firestoreService = new FirestoreService();
