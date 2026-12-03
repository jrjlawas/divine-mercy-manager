// import DashboardDefaultStats from "./sections/dashboard-default-stats";
import DashboardDefaultStats from "./sections/analytics-stats";
import DashboardDefaultActivity from "./sections/dashboard-default-activity";
import DashboardDefaultBanner from "./sections/dashboard-default-banner";
import dayjs from "dayjs";
import weekday from "dayjs/plugin/weekday";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Breadcrumbs, Typography } from "@mui/material";
import { Grid } from "@mui/material";

import { auth, db } from "@/config/firebase";

dayjs.extend(weekday);

interface UserProfile {
  firstname?: string;
  lastname?: string;
  username?: string;
}

export default function Page() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  useEffect(() => {
    let active = true;
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const currentRequest = ++requestId;

      if (!firebaseUser) {
        setUserProfile(null);
        setIsLoadingProfile(false);
        return;
      }

      try {
        setIsLoadingProfile(true);

        const userQuery = query(collection(db, "users"), where("authUid", "==", firebaseUser.uid), limit(1));

        const snapshot = await getDocs(userQuery);

        if (!active || currentRequest !== requestId) return;

        if (!snapshot.empty) {
          const profile = snapshot.docs[0].data() as UserProfile;
          setUserProfile(profile);
        } else {
          setUserProfile(null);
          console.warn("User profile not found in Firestore.");
        }
      } catch (error) {
        if (active && currentRequest === requestId) {
          console.error("Failed to retrieve user profile:", error);
          setUserProfile(null);
        }
      } finally {
        if (active && currentRequest === requestId) {
          setIsLoadingProfile(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const displayName = userProfile
    ? [userProfile.firstname, userProfile.lastname].filter(Boolean).join(" ") || userProfile.username || "User"
    : isLoadingProfile
      ? "Loading..."
      : "User";

  // const displayUsername = userProfile?.username ? `@${userProfile.username}` : "";

  return (
    <Grid container spacing={5}>
      <Grid container spacing={2.5} className="w-full" size={12}>
        <Grid size={{ xs: 12, md: "grow" }}>
          <Typography variant="h1" component="h1" className="mb-0">
            Welcome {displayName}!
          </Typography>
          <Breadcrumbs>
            <Link color="inherit" to="#">
              Home
            </Link>
            <Typography variant="body2">Dashboards</Typography>
          </Breadcrumbs>
        </Grid>
      </Grid>

      <Grid container size={12}>
        <Grid size={{ lg: 8, xs: 12 }}>
          <DashboardDefaultStats />
          <DashboardDefaultBanner />
        </Grid>
        <Grid size={{ lg: 4, xs: 12 }}>
          <DashboardDefaultActivity />
        </Grid>
      </Grid>
    </Grid>
  );
}
