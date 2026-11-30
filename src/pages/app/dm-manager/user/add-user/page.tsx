import AddIssueForm from "./sections/add-user-form";
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Box,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Fade,
  Grid,
  Menu,
  MenuItem,
  PopoverVirtualElement,
  Typography,
} from "@mui/material";

import NiSendUpRight from "@/icons/nexture/ni-send-up-right";

export default function Page() {
  const [anchorEl, setAnchorEl] = useState<EventTarget | Element | PopoverVirtualElement | null>(null);

  const open = Boolean(anchorEl);

  // ==========================================
  // DROPDOWN MENU HANDLERS
  // ==========================================

  const handleClose = () => {
    setAnchorEl(null);
  };

  // ==========================================
  // PAGE CONTENT
  // ==========================================
  return (
    <Grid container spacing={5} className="w-full" size={12}>
      {/* ====================================== */}
      {/* PAGE HEADER */}
      {/* ====================================== */}
      <Grid container spacing={2.5} className="w-full" size={12}>
        <Grid size={{ md: "grow", xs: 12 }}>
          <Typography variant="h1" component="h1" className="mb-0">
            Register User
          </Typography>

          <Breadcrumbs>
            <Link color="inherit" to="#">
              Administrative
            </Link>

            <Link color="inherit" to="#">
              User Management
            </Link>

            <Typography variant="body2">Register User</Typography>
          </Breadcrumbs>
        </Grid>

        {/* ====================================== */}
        {/* TOP PUBLISH BUTTON */}
        {/* ====================================== */}
        <Grid size={{ xs: 12, md: "auto" }} className="flex flex-row items-start gap-2">
          <ButtonGroup size="medium" variant="surface" color="grey" className="surface-standard">
            <Button
              type="submit"
              form="register-user-form"
              variant="surface"
              className="surface-standard"
              startIcon={<NiSendUpRight size={"medium"} />}
            >
              Register
            </Button>
          </ButtonGroup>

          {/* TOP DROPDOWN MENU */}
          <Menu
            anchorEl={anchorEl as Element}
            open={open}
            onClose={handleClose}
            className="mt-1"
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            slots={{
              transition: Fade,
            }}
          >
            <MenuItem onClick={handleClose}>Save</MenuItem>

            <MenuItem onClick={handleClose}>Draft</MenuItem>
          </Menu>
        </Grid>
      </Grid>

      {/* ====================================== */}
      {/* REGISTRATION FORM */}
      {/* ====================================== */}
      <Grid container size={12}>
        <Grid size={12}>
          <AddIssueForm />

          {/* ====================================== */}
          {/* BOTTOM FORM ACTIONS */}
          {/* ====================================== */}
          <Box className="flex flex-row gap-2">
            <ButtonGroup size="medium" variant="surface" color="grey" className="surface-standard">
              <Button
                type="submit"
                form="register-user-form"
                variant="surface"
                className="surface-standard"
                startIcon={<NiSendUpRight size={"medium"} />}
              >
                Register
              </Button>
            </ButtonGroup>
          </Box>
        </Grid>
      </Grid>
    </Grid>
  );
}
