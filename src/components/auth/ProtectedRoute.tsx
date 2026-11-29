import { onAuthStateChanged, type User } from "firebase/auth";
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import { Box, CircularProgress } from "@mui/material";

import { auth } from "@/config/firebase";

export default function ProtectedRoute() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Wait until Firebase determines the authentication state.
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  // Redirect unauthenticated users to the login page.
  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  // Allow authenticated users to access protected routes.
  return <Outlet />;
}
