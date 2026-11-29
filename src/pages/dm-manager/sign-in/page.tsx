import { useFormik } from "formik";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as yup from "yup";

import {
  Alert,
  AlertTitle,
  Box,
  Button,
  capitalize,
  FormControl,
  FormLabel,
  IconButton,
  Input,
  InputAdornment,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";

import Logo from "@/components/logo/logo";
import { DEFAULTS } from "@/config";
import NiCrossSquare from "@/icons/nexture/ni-cross-square";
import NiEyeClose from "@/icons/nexture/ni-eye-close";
import NiEyeOpen from "@/icons/nexture/ni-eye-open";
import { authService } from "@/services/auth.service";

const validationSchema = yup.object({
  username: yup.string().required("The field is required"),
  password: yup.string().required("The field is required"),
});

type InputErrorProps = {
  title: string;
};

const InputErrorTooltip = ({ title }: InputErrorProps) => {
  return (
    <Box className="relative">
      <Tooltip title={title} arrow className="absolute -top-1.5">
        <Button
          startIcon={<NiCrossSquare size="small" />}
          color="error"
          size="small"
          className="group icon-only bg-transparent! outline-0!"
        />
      </Tooltip>
    </Box>
  );
};

export default function Page() {
  const navigate = useNavigate();

  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: {
      username: "",
      password: "",
    },
    validationSchema,

    onSubmit: async (values) => {
      try {
        setLoading(true);
        setLoginError(null);
        setSubmitted(false);

        // Authenticate through your backend and Firebase Custom Token
        const result = await authService.login({
          username: values.username.trim(),
          password: values.password,
        });

        console.log("Authenticated user:", result.user);

        // Redirect after successful authentication
        navigate(DEFAULTS.appRoot, { replace: true });
      } catch (error) {
        console.error("Login failed:", error);

        setLoginError(error instanceof Error ? error.message : "Unable to sign in. Please try again.");
      } finally {
        setLoading(false);
      }
    },

    validateOnBlur: false,
    validateOnMount: false,
  });

  const handleClickShowPassword = () => {
    setShowPassword((show) => !show);
  };

  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const handleMouseUpPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  return (
    <Box className="bg-waves flex min-h-screen w-full items-center justify-center bg-cover bg-center p-4">
      <Paper elevation={3} className="bg-background-paper shadow-darker-xs w-lg max-w-full rounded-4xl py-14">
        <Box className="flex flex-col gap-4 px-8 sm:px-14">
          <Box className="flex flex-col">
            <Box className="mb-14 flex justify-center">
              <Logo classNameMobile="hidden" />
            </Box>

            <Box className="flex flex-col gap-10">
              <Box className="flex flex-col">
                <Typography variant="h1" component="h1" className="mb-2">
                  Sign in
                </Typography>

                <Typography variant="body1" className="text-text-primary">
                  Access your account quickly and securely to get started.
                </Typography>
              </Box>

              <Box className="flex flex-col gap-5">
                <Box
                  component="form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    setSubmitted(true);
                    formik.handleSubmit(event);
                  }}
                  className="flex flex-col"
                >
                  {/* Authentication error */}
                  {loginError && (
                    <Alert severity="error" icon={<NiCrossSquare />} className="neutral bg-background-paper/60! mb-4">
                      <AlertTitle variant="subtitle2">Authentication Failed</AlertTitle>
                      {loginError}
                    </Alert>
                  )}

                  {/* Username */}
                  <FormControl className="outlined" variant="standard" size="small" disabled={loading}>
                    <FormLabel component="label" htmlFor="username" className="flex flex-row">
                      Username
                      {formik.touched.username && formik.errors.username && (
                        <InputErrorTooltip title={formik.errors.username} />
                      )}
                    </FormLabel>

                    <Input
                      id="username"
                      name="username"
                      placeholder=""
                      autoComplete="username"
                      value={formik.values.username}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.username && Boolean(formik.errors.username)}
                    />
                  </FormControl>

                  {/* Password */}
                  <FormControl className="outlined" variant="standard" size="small" disabled={loading}>
                    <FormLabel component="label" htmlFor="password" className="flex flex-row">
                      Password
                      {formik.touched.password && formik.errors.password && (
                        <InputErrorTooltip title={formik.errors.password} />
                      )}
                    </FormLabel>

                    <Input
                      size="small"
                      id="password"
                      name="password"
                      placeholder=""
                      autoComplete="current-password"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      type={showPassword ? "text" : "password"}
                      error={formik.touched.password && Boolean(formik.errors.password)}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            onClick={handleClickShowPassword}
                            onMouseDown={handleMouseDownPassword}
                            onMouseUp={handleMouseUpPassword}
                            disabled={loading}
                            edge="end"
                          >
                            {showPassword ? (
                              <NiEyeClose size="medium" className="text-text-secondary" />
                            ) : (
                              <NiEyeOpen size="medium" className="text-text-secondary" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                  </FormControl>

                  {/* Form validation errors */}
                  {submitted && !formik.isValid && (
                    <Alert severity="error" icon={<NiCrossSquare />} className="neutral bg-background-paper/60! mb-4">
                      <AlertTitle variant="subtitle2">The following inputs have errors!</AlertTitle>

                      {Object.entries(formik.errors).map(([key, value]) => (
                        <Box className="flex flex-row gap-0.5" key={key}>
                          <Typography variant="body2" className="text-error">
                            {capitalize(key)}:
                          </Typography>

                          <Typography variant="body2" className="text-text-primary">
                            {value}
                          </Typography>
                        </Box>
                      ))}
                    </Alert>
                  )}

                  {/* Submit button */}
                  <Box className="flex flex-col gap-2">
                    <Button type="submit" variant="contained" className="mb-4" disabled={loading}>
                      {loading ? "Signing in..." : "Continue"}
                    </Button>
                  </Box>

                  <Typography variant="body2" className="text-text-secondary">
                    By clicking Continue, Sign in with Google, or Sign in with GitHub, you agree to the{" "}
                    <Link target="_blank" to="/auth/terms-and-conditions" className="link-primary link-underline-hover">
                      Terms and Conditions
                    </Link>{" "}
                    and{" "}
                    <Link target="_blank" to="/auth/privacy-policy" className="link-primary link-underline-hover">
                      Privacy Policy
                    </Link>
                    .
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
