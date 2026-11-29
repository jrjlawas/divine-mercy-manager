import { adminAuth, adminDb } from "../config/firebase-admin";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    // Validate request
    if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    // Find user in Firestore
    const usersRef = adminDb.collection("users");

    const userSnapshot = await usersRef.where("username", "==", username.trim()).limit(1).get();

    if (userSnapshot.empty) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const userDoc = userSnapshot.docs[0];
    const userData = userDoc.data();

    // Verify hashed password
    if (typeof userData.passwordHash !== "string" || !(await bcrypt.compare(password, userData.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    // Generate Firebase Custom Token
    const customToken = await adminAuth.createCustomToken(userDoc.id, {
      role: userData.role ?? "USER",
    });

    // Return only safe user information
    return res.status(200).json({
      success: true,
      customToken,
      user: {
        id: userDoc.id,
        username: userData.username,
        firstname: userData.firstname ?? "",
        lastname: userData.lastname ?? "",
        role: userData.role ?? "USER",
      },
    });
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to authenticate. Please try again.",
    });
  }
};
