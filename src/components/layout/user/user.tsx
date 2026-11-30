import UserModeSwitch from "./user-mode-switch";
import UserThemeSwitch from "./user-theme-switch";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { SyntheticEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { Avatar, Box, Card, CardContent, Divider, Fade, Typography } from "@mui/material";
import Button from "@mui/material/Button";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import MenuList from "@mui/material/MenuList";
import Popper from "@mui/material/Popper";

import { auth, db } from "@/config/firebase";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";

interface UserProfile {
  firstname?: string;
  lastname?: string;
  username?: string;
}

export default function User() {
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  const anchorRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Listen to Firebase authentication and retrieve the user's Firestore profile.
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

  const displayUsername = userProfile?.username ? `@${userProfile.username}` : "";

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event: Event | SyntheticEvent) => {
    if (anchorRef.current && anchorRef.current.contains(event.target as HTMLElement)) {
      return;
    }

    setOpen(false);
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      setOpen(false);

      await authService.logout();

      navigate("/auth/sign-in", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <Box ref={anchorRef}>
        <Button
          variant="text"
          color="text-primary"
          className={cn(
            "group hover:bg-grey-25 ms-2 hidden gap-2 rounded-lg py-0! pe-0! hover:py-1! hover:pe-1.5! md:flex",
            open && "active bg-grey-25 py-1! pe-1.5!",
          )}
          onClick={handleToggle}
        >
          <Box>{displayName}</Box>

          <Avatar
            alt={displayName}
            src="/images/avatars/profile2.jpg"
            className={cn(
              "large transition-all group-hover:ms-0.5 group-hover:h-8 group-hover:w-8",
              open && "ms-0.5 h-8! w-8!",
            )}
          />
        </Button>

        {/* Mobile button */}
        <Button
          variant="text"
          size="large"
          color="text-primary"
          className={cn(
            "icon-only hover:bg-grey-25 hover-icon-shrink [&.active]:text-primary group ms-1 me-1 p-0! hover:p-1.5! md:hidden",
            open && "active bg-grey-25 p-1.5!",
          )}
          onClick={handleToggle}
          startIcon={
            <Avatar
              alt={displayName}
              src="/images/avatars/profile2.jpg"
              className={cn("large transition-all group-hover:h-7 group-hover:w-7", open && "h-7! w-7!")}
            />
          }
        />
        {/* Mobile button */}
      </Box>

      <Popper
        open={open}
        anchorEl={() => anchorRef.current!}
        role={undefined}
        placement="bottom-end"
        className="mt-3!"
        transition
      >
        {({ TransitionProps }) => (
          <Fade {...TransitionProps}>
            <Box>
              <ClickAwayListener onClickAway={handleClose}>
                <Card className="shadow-darker-sm!">
                  <CardContent>
                    <Box className="max-w-64 sm:w-72 sm:max-w-none">
                      <Box className="mb-4 flex flex-col items-center">
                        <Avatar alt={displayName} src="/images/avatars/profile2.jpg" className="large mb-2" />

                        <Typography variant="subtitle1" component="p">
                          {displayName}
                        </Typography>

                        <Typography variant="body2" component="p" className="text-text-secondary -mt-2">
                          {displayUsername}
                        </Typography>
                      </Box>

                      <Divider className="large" />

                      <MenuList className="p-0">
                        <UserModeSwitch />
                        <UserThemeSwitch />
                      </MenuList>

                      <Box className="my-8"></Box>

                      <Button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        variant="outlined"
                        size="tiny"
                        color="grey"
                        className="w-full"
                      >
                        {isLoggingOut ? "Signing out..." : t("user-sign-out")}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </ClickAwayListener>
            </Box>
          </Fade>
        )}
      </Popper>
    </>
  );
}
