import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, getDocs, limit, query, where } from "firebase/firestore";

import { auth, db } from "@/config/firebase";
import type { AuthUser, LoginCredentials } from "@/interfaces/auth.interface";

// Internal authentication domain.
// Users do not need real email addresses.
const USER_AUTH_DOMAIN = "dm-manager-9cdb3.firebaseapp.com";

export const authService = {
  async login(credentials: LoginCredentials) {
    const username = credentials.username.trim().toLowerCase();

    if (!username || !credentials.password) {
      throw new Error("Username and password are required.");
    }

    const internalEmail = `${username}@${USER_AUTH_DOMAIN}`;

    try {
      // 1. Authenticate using Firebase Authentication.
      const credential = await signInWithEmailAndPassword(auth, internalEmail, credentials.password);

      const firebaseUser = credential.user;

      // 2. Find the existing Firestore user document.
      const usersRef = collection(db, "users");

      const userQuery = query(
        usersRef,
        where("username", "==", username),
        where("authUid", "==", firebaseUser.uid),
        limit(1),
      );

      const userSnapshot = await getDocs(userQuery);
      console.log("Firebase Auth UID:", firebaseUser.uid);
      console.log("Login Username:", username);
      console.log("Firestore Profile Found:", !userSnapshot.empty);

      if (userSnapshot.empty) {
        await signOut(auth);

        throw new Error("Your account profile could not be found. Please contact your administrator.");
      }

      // 3. Retrieve the existing Firestore profile.
      const userDoc = userSnapshot.docs[0];

      const userData = userDoc.data();

      // 4. Verify account status.
      if (userData.status === "inactive") {
        await signOut(auth);

        throw new Error("Your account is inactive. Please contact your administrator.");
      }

      // 5. Return authenticated user information.
      const user: AuthUser = {
        uid: firebaseUser.uid,
        username: userData.username,
        firstname: userData.firstname,
        lastname: userData.lastname,
        role: userData.role,
        status: userData.status,
      };

      return {
        user,
        firebaseUser,
      };
    } catch (error: unknown) {
      // Preserve intentional application errors.

      if (
        error instanceof Error &&
        (error.message.includes("profile could not be found") || error.message.includes("account is inactive"))
      ) {
        throw error;
      }

      const firebaseError = error as { code?: string };

      switch (firebaseError.code) {
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
          throw new Error("Invalid username or password.");

        case "auth/user-disabled":
          throw new Error("This account has been disabled.");

        case "auth/too-many-requests":
          throw new Error("Too many login attempts. Please try again later.");

        case "auth/network-request-failed":
          throw new Error("Network error. Please check your internet connection.");

        default:
          console.error("Authentication error:", error);

          throw error instanceof Error ? error : new Error("Unable to sign in. Please try again.");
      }
    }
  },

  async logout() {
    await signOut(auth);
  },
};
