import * as React from "react";
import { IMaskInput } from "react-imask";

import {
  Box,
  Card,
  CardContent,
  Grid,
  InputBaseComponentProps,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import Logo from "@/components/logo/logo";
import { getBarangays, getCities, getProvinces, PSGCCity, PSGCOption, PSGCProvince } from "@/services/psgc.service";

type CustomProps = Omit<InputBaseComponentProps, "onChange"> & {
  name: string;
  onChange: (event: {
    target: {
      name: string;
      value: string;
    };
  }) => void;
};

const TextMaskCustom = React.forwardRef<HTMLInputElement, CustomProps>(function TextMaskCustom(props, ref) {
  const { onChange, name, ...other } = props;

  return (
    <IMaskInput
      {...other}
      mask="+63 900 000 0000"
      inputRef={ref}
      onAccept={(value) => {
        onChange({
          target: {
            name,
            value: String(value),
          },
        });
      }}
      overwrite
    />
  );
});

export default function Page() {
  const [values, setValues] = React.useState({
    textmask: "",
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const [provinces, setProvinces] = React.useState<PSGCProvince[]>([]);
  const [cities, setCities] = React.useState<PSGCCity[]>([]);
  const [barangays, setBarangays] = React.useState<PSGCOption[]>([]);

  const [selectedProvince, setSelectedProvince] = React.useState("");
  const [selectedCity, setSelectedCity] = React.useState("");
  const [selectedBarangay, setSelectedBarangay] = React.useState("");

  const [loadingProvinces, setLoadingProvinces] = React.useState(false);
  const [loadingCities, setLoadingCities] = React.useState(false);
  const [loadingBarangays, setLoadingBarangays] = React.useState(false);

  const [psgcError, setPsgcError] = React.useState("");

  // const selectedProvinceData = React.useMemo(
  //   () => provinces.find((item) => item.code === selectedProvince),
  //   [provinces, selectedProvince],
  // );

  // Load provinces when the component mounts
  React.useEffect(() => {
    let active = true;

    const loadProvinces = async () => {
      try {
        setLoadingProvinces(true);
        setPsgcError("");

        const data = await getProvinces();

        if (active) {
          setProvinces(data);
        }
      } catch (error) {
        console.error("PSGC province loading error:", error);

        if (active) {
          setPsgcError("Unable to load Philippine locations. Please try again.");
        }
      } finally {
        if (active) {
          setLoadingProvinces(false);
        }
      }
    };

    loadProvinces();

    return () => {
      active = false;
    };
  }, []);

  // Load cities and municipalities when province changes
  React.useEffect(() => {
    let active = true;

    setCities([]);
    setBarangays([]);
    setSelectedCity("");
    setSelectedBarangay("");

    if (!selectedProvince) return;

    const loadCities = async () => {
      try {
        setLoadingCities(true);
        setPsgcError("");

        const data = await getCities(selectedProvince);

        if (active) {
          setCities(data);
        }
      } catch (error) {
        console.error("PSGC city loading error:", error);

        if (active) {
          setPsgcError("Unable to load cities and municipalities.");
        }
      } finally {
        if (active) {
          setLoadingCities(false);
        }
      }
    };

    loadCities();

    return () => {
      active = false;
    };
  }, [selectedProvince]);

  // Load barangays when city/municipality changes
  React.useEffect(() => {
    let active = true;

    setBarangays([]);
    setSelectedBarangay("");

    if (!selectedProvince || !selectedCity) return;

    const loadBarangays = async () => {
      try {
        setLoadingBarangays(true);
        setPsgcError("");

        const data = await getBarangays(selectedProvince, selectedCity);

        if (active) {
          setBarangays(data);
        }
      } catch (error) {
        console.error("PSGC barangay loading error:", error);

        if (active) {
          setPsgcError("Unable to load barangays.");
        }
      } finally {
        if (active) {
          setLoadingBarangays(false);
        }
      }
    };

    loadBarangays();

    return () => {
      active = false;
    };
  }, [selectedProvince, selectedCity]);

  return (
    <Box className="bg-waves flex min-h-screen w-full items-center justify-center bg-cover bg-center p-4">
      <Paper elevation={3} className="bg-background-paper shadow-darker-xs w-240 max-w-full rounded-4xl py-14">
        <Box className="flex flex-col gap-4 px-8 sm:px-14">
          <Box className="flex flex-col">
            <Box className="mb-14 flex justify-start">
              <Logo classNameMobile="hidden" />
            </Box>

            <Box className="flex flex-col gap-10">
              {/* Form Header */}
              <Box className="flex flex-col">
                <Typography variant="h1" component="h1" className="mb-2">
                  DMMS ID Appointment Form
                </Typography>

                <Typography variant="body1" className="text-text-primary">
                  Schedule your appointment for DMMS ID registration through this form. Provide the required personal
                  information and select your preferred appointment date to facilitate a smooth and convenient
                  registration process.
                </Typography>

                <br />

                <Typography variant="body1" className="text-text-primary block italic">
                  "Gamita kini nga porma aron makapa-iskedyul og appointment para sa imong DMMS ID registration. Palihog
                  kompletoha ang gikinahanglang impormasyon ug pilia ang petsa nga gusto nimo para sa imong appointment
                  aron mas dali ug hapsay ang proseso sa pagparehistro."
                </Typography>
              </Box>

              {/* Personal Information Section */}
              <Grid size={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" component="h6" className="card-title">
                      Personal Information
                    </Typography>

                    <Box className="flex flex-row flex-wrap items-start gap-1">
                      <TextField required className="w-64" size="small" label="First Name" />

                      <TextField required className="w-64" size="small" label="Last Name" />

                      <TextField required className="w-64" size="small" label="Middle Name" />

                      <TextField
                        required
                        className="w-64"
                        type="date"
                        size="small"
                        label="Birthdate"
                        slotProps={{
                          inputLabel: { shrink: true },
                        }}
                      />

                      <TextField required select className="w-64" size="small" label="Gender" defaultValue="">
                        <MenuItem value="male">Male (Lalaki)</MenuItem>
                        <MenuItem value="female">Female (Babaye)</MenuItem>
                      </TextField>

                      <TextField required select className="w-64" size="small" label="Civil Status" defaultValue="">
                        <MenuItem value="single">Single (Dili Minyo)</MenuItem>
                        <MenuItem value="married">Married (Minyo)</MenuItem>
                        <MenuItem value="widowed">Widowed (Balo)</MenuItem>
                      </TextField>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Contact Information Section */}
              <Grid size={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" component="h6" className="card-title">
                      Contact Information
                    </Typography>

                    <Box className="flex flex-row flex-wrap items-start gap-1">
                      {/* Contact Number */}
                      <TextField
                        required
                        className="w-64"
                        size="small"
                        label="Contact Number"
                        name="textmask"
                        value={values.textmask}
                        onChange={handleChange}
                        placeholder="+63 900 000 0000"
                        slotProps={{
                          input: {
                            inputComponent: TextMaskCustom,
                            inputProps: {
                              name: "textmask",
                            },
                          },
                        }}
                      />

                      <TextField className="w-64" size="small" label="Alternative Contact Number" />

                      <TextField className="w-64" type="email" size="small" label="Email Address" />

                      {/* Country */}
                      <TextField required select className="w-64" size="small" label="Country" defaultValue="PH">
                        <MenuItem value="PH">Philippines</MenuItem>
                      </TextField>

                      {/* Province */}
                      <TextField
                        required
                        select
                        className="w-64"
                        size="small"
                        label="Province"
                        value={selectedProvince}
                        onChange={(event) => setSelectedProvince(event.target.value)}
                        disabled={loadingProvinces}
                        slotProps={{
                          select: {
                            displayEmpty: true,
                          },
                          inputLabel: {
                            shrink: true,
                            sx: {
                              fontSize: "0.75rem",
                            },
                          },
                        }}
                      >
                        <MenuItem value="" disabled>
                          {loadingProvinces ? "Loading provinces..." : "Select Province"}
                        </MenuItem>

                        {provinces.map((province) => (
                          <MenuItem key={province.code} value={province.code}>
                            {province.name}
                            {province.kind === "independent_city" ? " (Independent City)" : ""}
                          </MenuItem>
                        ))}
                      </TextField>

                      {/* City / Municipality */}
                      <TextField
                        required
                        select
                        className="w-64"
                        size="small"
                        label="City/Municipality"
                        value={selectedCity}
                        onChange={(event) => setSelectedCity(event.target.value)}
                        disabled={!selectedProvince || loadingCities}
                      >
                        <MenuItem value="" disabled>
                          {loadingCities ? "Loading cities..." : "Select City/Municipality"}
                        </MenuItem>

                        {cities.map((city) => (
                          <MenuItem key={city.code} value={city.code}>
                            {city.name} ({city.type === "city" ? "City" : "Municipality"})
                          </MenuItem>
                        ))}
                      </TextField>

                      {/* Barangay */}
                      <TextField
                        required
                        select
                        className="w-64"
                        size="small"
                        label="Barangay"
                        value={selectedBarangay}
                        onChange={(event) => setSelectedBarangay(event.target.value)}
                        disabled={!selectedCity || loadingBarangays}
                      >
                        <MenuItem value="" disabled>
                          {loadingBarangays ? "Loading barangays..." : "Select Barangay"}
                        </MenuItem>

                        {barangays.map((barangay) => (
                          <MenuItem key={barangay.code} value={barangay.code}>
                            {barangay.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Box>

                    {psgcError && (
                      <Typography color="error" variant="body2" className="mt-2">
                        {psgcError}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              {/* Appointment Details Section */}
              <Grid size={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" component="h6" className="card-title">
                      Appointment Details
                    </Typography>

                    <Box className="flex flex-row flex-wrap items-start gap-1">
                      <TextField
                        required
                        className="w-64"
                        size="small"
                        type="date"
                        label="Appointment Date"
                        slotProps={{
                          inputLabel: { shrink: true },
                        }}
                      />

                      <TextField
                        required
                        className="w-64"
                        size="small"
                        type="time"
                        label="Appointment Time"
                        slotProps={{
                          inputLabel: { shrink: true },
                        }}
                      />

                      <TextField required select className="w-64" size="small" label="Appointment Type" defaultValue="">
                        <MenuItem value="id-registration">ID Registration</MenuItem>
                      </TextField>

                      <TextField className="w-192" label="Notes" size="small" multiline rows={4} defaultValue="" />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
