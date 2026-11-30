import { deleteApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { collection, doc, getDocs, limit, query, serverTimestamp, setDoc, where } from "firebase/firestore";

import { auth, createSecondaryFirebaseApp, db } from "@/config/firebase";
import type { AuthUser, LoginCredentials, RegisterCredentials } from "@/interfaces/auth.interface";

// ==========================================
// CONFIGURATION
// ==========================================

// Internal authentication domain.
// Users do not need real email addresses.
const USER_AUTH_DOMAIN = "dm-manager-9cdb3.firebaseapp.com";

// ==========================================
// AUTHENTICATION SERVICE
// ==========================================

export const authService = {
  // ==========================================
  // LOGIN
  // ==========================================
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

      // 2. Retrieve the corresponding Firestore user profile.
      const userQuery = query(
        collection(db, "users"),
        where("username", "==", username),
        where("authUid", "==", firebaseUser.uid),
        limit(1),
      );

      const userSnapshot = await getDocs(userQuery);

      if (userSnapshot.empty) {
        await signOut(auth);

        throw new Error("Your account profile could not be found. Please contact your administrator.");
      }

      const userData = userSnapshot.docs[0].data();

      // 3. Verify account status.
      if (userData.status === "inactive") {
        await signOut(auth);

        throw new Error("Your account is inactive. Please contact your administrator.");
      }

      // 4. Prepare authenticated user information.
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
      // Preserve application-specific errors.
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

  // ==========================================
  // REGISTER USER (ADMIN ONLY)
  // ==========================================
  async register(credentials: RegisterCredentials) {
    const firstname = credentials.firstname.trim();
    const lastname = credentials.lastname.trim();
    const username = credentials.username.trim().toLowerCase();
    const password = credentials.password;

    // 1. Validate required fields.
    if (!firstname || !lastname || !username || !password) {
      throw new Error("Please complete all required fields.");
    }

    // 2. Validate username.
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
      throw new Error(
        "Username must be 3-30 characters and contain only letters, numbers, dots, underscores, or hyphens.",
      );
    }

    // 3. Validate password.
    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    // 4. Verify the currently signed-in administrator.
    const admin = auth.currentUser;

    if (!admin) {
      throw new Error("You must be signed in as an administrator to register users.");
    }

    // 5. Retrieve the administrator's Firestore profile.
    const adminQuery = query(collection(db, "users"), where("authUid", "==", admin.uid), limit(1));

    const adminSnapshot = await getDocs(adminQuery);

    if (adminSnapshot.empty) {
      throw new Error("Administrator profile not found.");
    }

    const adminData = adminSnapshot.docs[0].data();

    if (adminData.role !== "admin" || adminData.status !== "active") {
      throw new Error("Only active administrators can register users.");
    }

    // 6. Check whether the username already exists.
    const usernameQuery = query(collection(db, "users"), where("username", "==", username), limit(1));

    const usernameSnapshot = await getDocs(usernameQuery);

    if (!usernameSnapshot.empty) {
      throw new Error("This username is already registered. Please choose another username.");
    }

    // 7. Generate the internal Firebase email address.
    const internalEmail = `${username}@${USER_AUTH_DOMAIN}`;

    // 8. Create a secondary Firebase app.
    // This keeps the administrator's primary authentication session intact.
    const secondaryApp = createSecondaryFirebaseApp();
    const secondaryAuth = getAuth(secondaryApp);

    try {
      // 9. Create the Firebase Authentication account.
      const credential = await createUserWithEmailAndPassword(secondaryAuth, internalEmail, password);

      const firebaseUser = credential.user;

      // 10. Prepare the new user's Firestore profile.
      const user: AuthUser = {
        uid: firebaseUser.uid,
        username,
        firstname,
        lastname,
        role: "user",
        status: "active",
      };

      // 11. Save the user profile in Firestore.
      try {
        await setDoc(doc(db, "users", firebaseUser.uid), {
          ...user,
          authUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
          createdBy: admin.uid,
        });
      } catch (firestoreError: unknown) {
        console.error("Unable to save Firestore user profile:", firestoreError);

        const firebaseError = firestoreError as {
          code?: string;
          message?: string;
        };

        // Roll back the Firebase Authentication account if
        // the Firestore profile cannot be saved.
        try {
          await deleteUser(firebaseUser);
        } catch (cleanupError) {
          console.error("Unable to clean up Firebase Authentication account:", cleanupError);
        }

        throw new Error(
          `The Firebase account was created, but the user profile could not be saved. Error: ${
            firebaseError.code ?? "unknown"
          } - ${firebaseError.message ?? "Unknown Firestore error"}`,
        );
      }

      // 12. Return the newly registered user.
      return {
        user,
        firebaseUser,
      };
    } catch (error: unknown) {
      // Preserve Firestore profile creation errors.
      if (error instanceof Error && error.message.includes("The Firebase account was created")) {
        throw error;
      }

      const firebaseError = error as { code?: string };

      switch (firebaseError.code) {
        case "auth/email-already-in-use":
          throw new Error("This username is already registered. Please choose another username.");

        case "auth/invalid-email":
          throw new Error("Invalid username format.");

        case "auth/weak-password":
          throw new Error("Password is too weak. Please use a stronger password.");

        case "auth/operation-not-allowed":
          throw new Error("Email/Password authentication is not enabled in Firebase.");

        case "auth/network-request-failed":
          throw new Error("Network error. Please check your internet connection.");

        case "permission-denied":
        case "firestore/permission-denied":
          throw new Error("Permission denied. Please check your Firestore security rules.");

        default:
          console.error("Registration error:", error);

          throw error instanceof Error ? error : new Error("Unable to register. Please try again.");
      }
    } finally {
      // 13. Clean up the secondary Firebase app.
      await signOut(secondaryAuth).catch(() => undefined);

      await deleteApp(secondaryApp).catch((error) => {
        console.error("Unable to delete secondary Firebase app:", error);
      });
    }
  },

  // ==========================================
  // LOGOUT
  // ==========================================
  async logout() {
    await signOut(auth);
  },
};
