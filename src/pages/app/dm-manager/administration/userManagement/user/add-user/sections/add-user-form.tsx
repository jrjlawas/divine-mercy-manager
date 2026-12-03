import "react-quill-new/dist/quill.snow.css";

import { Form, Formik } from "formik";
import Icons from "quill/ui/icons";
import { useEffect, useState } from "react";
import ReactDOMServer from "react-dom/server";
import * as Yup from "yup";

import { Visibility, VisibilityOff } from "@mui/icons-material";
import {
  Alert,
  Card,
  CardContent,
  FormControl,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import NiCode from "@/icons/nexture/ni-code";
import NiDocumentCode from "@/icons/nexture/ni-document-code";
import NiLink from "@/icons/nexture/ni-link";
import NiList from "@/icons/nexture/ni-list";
import NiListCheck from "@/icons/nexture/ni-list-check";
import NiListNumber from "@/icons/nexture/ni-list-number";
import NiTextBold from "@/icons/nexture/ni-text-bold";
import NiTextItalic from "@/icons/nexture/ni-text-italic";
import NiTextQuote from "@/icons/nexture/ni-text-quote";
import NiTextStrikethrough from "@/icons/nexture/ni-text-strikethrough";
import { authService } from "@/services/auth.service";

// ==========================================
// VALIDATION SCHEMA
// ==========================================
const validationSchema = Yup.object({
  firstname: Yup.string().trim().required("First name is required."),

  lastname: Yup.string().trim().required("Last name is required."),

  username: Yup.string()
    .trim()
    .lowercase()
    .matches(
      /^[a-z0-9._-]{3,30}$/,
      "Username must be 3-30 characters and contain only letters, numbers, dots, underscores, or hyphens.",
    )
    .required("Username is required."),

  password: Yup.string().min(8, "Password must contain at least 8 characters.").required("Password is required."),
});

// ==========================================
// INITIAL FORM VALUES
// ==========================================
const initialValues = {
  firstname: "",
  lastname: "",
  username: "",
  password: "",
};

export default function AddIssueForm() {
  const [showPassword, setShowPassword] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // ==========================================
  // QUILL ICON INITIALIZATION
  // ==========================================
  useEffect(() => {
    Icons["bold"] = ReactDOMServer.renderToString(<NiTextBold size={"tiny"} />);

    Icons["italic"] = ReactDOMServer.renderToString(<NiTextItalic size={"tiny"} />);

    Icons["strike"] = ReactDOMServer.renderToString(<NiTextStrikethrough size={"tiny"} />);

    Icons["code-block"] = ReactDOMServer.renderToString(<NiCode size={"tiny"} />);

    Icons["code"] = ReactDOMServer.renderToString(<NiDocumentCode size={"tiny"} />);

    Icons["link"] = ReactDOMServer.renderToString(<NiLink size={"tiny"} />);

    Icons["blockquote"] = ReactDOMServer.renderToString(<NiTextQuote size={"tiny"} />);

    Icons["list"] = {
      ordered: ReactDOMServer.renderToString(<NiListNumber size={"tiny"} />),
      bullet: ReactDOMServer.renderToString(<NiList size={"tiny"} />),
      check: ReactDOMServer.renderToString(<NiListCheck size={"tiny"} />),
    };
  }, []);

  // ==========================================
  // FORM SUBMISSION
  // ==========================================
  const handleRegister = async (
    values: typeof initialValues,
    {
      resetForm,
      setSubmitting,
    }: {
      resetForm: () => void;
      setSubmitting: (isSubmitting: boolean) => void;
    },
  ) => {
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await authService.register({
        firstname: values.firstname.trim(),
        lastname: values.lastname.trim(),
        username: values.username.trim().toLowerCase(),
        password: values.password,
      });

      setSuccessMessage(`User "${response.user.username}" has been successfully registered.`);

      resetForm();
      setShowPassword(false);
    } catch (error: unknown) {
      console.error("User registration failed:", error);

      setErrorMessage(error instanceof Error ? error.message : "Unable to register user. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleRegister}>
      {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
        <Form id="register-user-form">
          <Card className="mb-5">
            <CardContent>
              <Stack spacing={3}>
                {/* FORM TITLE */}
                <Typography variant="h6" component="h6" className="card-title">
                  User Details
                </Typography>

                {/* SUCCESS MESSAGE */}
                {successMessage && (
                  <Alert severity="success" onClose={() => setSuccessMessage("")}>
                    {successMessage}
                  </Alert>
                )}

                {/* ERROR MESSAGE */}
                {errorMessage && (
                  <Alert severity="error" onClose={() => setErrorMessage("")}>
                    {errorMessage}
                  </Alert>
                )}

                {/* FIRST NAME */}
                <FormControl fullWidth>
                  <TextField
                    required
                    fullWidth
                    label="First Name"
                    name="firstname"
                    value={values.firstname}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.firstname && Boolean(errors.firstname)}
                    helperText={touched.firstname && errors.firstname}
                    disabled={isSubmitting}
                  />
                </FormControl>

                {/* LAST NAME */}
                <FormControl fullWidth>
                  <TextField
                    required
                    fullWidth
                    label="Last Name"
                    name="lastname"
                    value={values.lastname}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.lastname && Boolean(errors.lastname)}
                    helperText={touched.lastname && errors.lastname}
                    disabled={isSubmitting}
                  />
                </FormControl>

                {/* USERNAME */}
                <FormControl fullWidth>
                  <TextField
                    required
                    fullWidth
                    label="Username"
                    name="username"
                    value={values.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.username && Boolean(errors.username)}
                    helperText={
                      touched.username && errors.username
                        ? errors.username
                        : "3-30 characters. Letters, numbers, dots, underscores, and hyphens."
                    }
                    disabled={isSubmitting}
                  />
                </FormControl>

                {/* PASSWORD */}
                <FormControl fullWidth>
                  <TextField
                    required
                    fullWidth
                    label="Password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password && Boolean(errors.password)}
                    helperText={
                      touched.password && errors.password
                        ? errors.password
                        : "Password must contain at least 8 characters."
                    }
                    disabled={isSubmitting}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            edge="end"
                            onClick={() => setShowPassword((previous) => !previous)}
                            aria-label="Toggle password visibility"
                            disabled={isSubmitting}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </FormControl>
              </Stack>
            </CardContent>
          </Card>
        </Form>
      )}
    </Formik>
  );
}
