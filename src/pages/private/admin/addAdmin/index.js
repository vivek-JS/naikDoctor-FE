import React from "react"
import { Formik, Form, Field } from "formik"
import * as Yup from "yup"
import { makeStyles } from "tss-react/mui"
import {
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  FormHelperText,
  Box,
  Collapse
} from "@mui/material"
import { InputField } from "components"
import { NetworkManager, API } from "network/core"
import { Toast } from "helpers/toasts/toastHelper"
import { useSelector } from "react-redux"
import DoctorColorPicker from "components/DoctorColorPicker"

const AddAdmin = () => {
  const { classes } = useStyles()
  
  // Get current user data from Redux state
  const currentUser = useSelector((state) => state?.userData?.userData)
  const currentUserId = currentUser?._id
  const currentUserType = currentUser?.type

  // Determine the actual hospital ID based on user type
  const getActualHospitalId = () => {
    if (currentUserType === "hospital") {
      // If current user is a hospital, use their ID
      return currentUserId
    } else if (currentUserType === "doctor" || currentUserType === "compounder") {
      // If current user is a doctor or compounder, use their hospitalId
      return currentUser?.hospitalId
    } else {
      // Fallback to current user ID
      return currentUserId
    }
  }

  const actualHospitalId = getActualHospitalId()

  const initialValues = {
    email: "",
    password: "",
    mobileNumber: "",
    type: "",
    doctorName: "",
    medicalDegree: "",
    doctorColor: "#3B82F6"
  }

  const validationSchema = Yup.object({
    email: Yup.string().email("Invalid email format").required("Email is required"),
    password: Yup.string()
      .required("Password is required")
      .matches(/^(?=.*[A-Z])/, "One Uppercase required")
      .matches(/^(?=.*[!@#$%^&])/, "One Special Character required")
      .matches(/^(?=.*\d)/, "One Number required")
      .min(8, "Password must be at least 8 characters")
      .max(24, "Password must not exceed 24 characters"),
    mobileNumber: Yup.string()
      .matches(/^[0-9]{10}$/, "Mobile Number must be 10 digits")
      .required("Mobile number is required"),
    type: Yup.string().required("Role is required"),
    doctorName: Yup.string().when("type", {
      is: "doctor",
      then: Yup.string().required("Doctor name is required"),
      otherwise: Yup.string()
    }),
    medicalDegree: Yup.string().when("type", {
      is: "doctor",
      then: Yup.string().required("Medical degree is required"),
      otherwise: Yup.string()
    }),
    doctorColor: Yup.string().when("type", {
      is: "doctor",
      then: Yup.string().required("Doctor color is required"),
      otherwise: Yup.string()
    })
  })

  // Updated onSubmit function with proper payload structure
  const onSubmit = async (values, { setSubmitting }) => {
    try {
      // Validate that we have a valid hospital ID
      if (!actualHospitalId) {
        Toast.error("Unable to determine hospital ID. Please contact support.")
        return
      }

      // Construct the payload according to the Hospital schema
      const payload = {
        email: values.email,
        password: values.password,
        mobileNumber: parseInt(values.mobileNumber, 10),
        type: values.type,
        hospitalId: actualHospitalId, // Use the correctly determined hospital ID
        details: {}
      }

      // Add doctor-specific fields if the type is doctor
      if (values.type === "doctor") {
        payload.details = {
          doctorName: values.doctorName,
          medicalDegree: values.medicalDegree,
          color: values.doctorColor
        }
      }

      console.log('Creating admin/doctor with payload:', payload)

      // Send the request
      const instance = NetworkManager(API.HOSPITAL.CREATE_HOSPITAL_USER)
      const response = await instance.request(payload)

      if (response.code === 201) {
        Toast.success("Admin created successfully")
      } else {
        Toast.error(response?.message)
      }
    } catch (error) {
      console.log(error)
      Toast.error(error.message || "Failed to create admin")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={classes.details}>
      <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={onSubmit}>
        {({ errors, touched, handleChange, handleBlur, values }) => (
          <Form className={classes.form}>
            <FormControl variant="outlined">
              <Grid container spacing={2} style={{ maxWidth: "800px", margin: "0 auto" }}>
                {/* <Grid item xs={6}>
                  <InputField
                    label="Username*"
                    name="username"
                    variant="outlined"
                    fullWidth
                    value={values.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.username && errors.username}
                    helperText={touched.username && errors.username}
                  />
                </Grid> */}
                <Grid item xs={6}>
                  <InputField
                    label="Email*"
                    name="email"
                    variant="outlined"
                    fullWidth
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.email && errors.email}
                    helperText={touched.email && errors.email}
                  />
                </Grid>
                <Grid item xs={6}>
                  <InputField
                    label="Password*"
                    name="password"
                    type="password"
                    variant="outlined"
                    fullWidth
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password && errors.password}
                    helperText={touched.password && errors.password}
                  />
                </Grid>
                <Grid item xs={6}>
                  <InputField
                    label="Mobile Number*"
                    name="mobileNumber"
                    variant="outlined"
                    fullWidth
                    value={values.mobileNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.mobileNumber && errors.mobileNumber}
                    helperText={touched.mobileNumber && errors.mobileNumber}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl
                    variant="outlined"
                    fullWidth
                    style={{ height: 50 }}
                    error={touched.type && Boolean(errors.type)}>
                    <InputLabel>Role*</InputLabel>
                    <Field
                      as={Select}
                      name="type"
                      label="Role*"
                      onChange={handleChange}
                      onBlur={handleBlur}>
                      <MenuItem value="doctor">Doctor</MenuItem>
                      <MenuItem value="compounder">Receptionist</MenuItem>
                    </Field>
                    {touched.type && errors.type && <FormHelperText>{errors.type}</FormHelperText>}
                  </FormControl>
                </Grid>

                {/* Doctor-specific fields - Only show for doctors */}
                <Grid item xs={6}>
                  <Collapse in={values.type === "doctor"}>
                    <InputField
                      label="Doctor Name*"
                      name="doctorName"
                      variant="outlined"
                      fullWidth
                      value={values.doctorName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.doctorName && errors.doctorName}
                      helperText={touched.doctorName && errors.doctorName}
                    />
                  </Collapse>
                </Grid>
                <Grid item xs={6}>
                  <Collapse in={values.type === "doctor"}>
                    <InputField
                      label="Medical Degree*"
                      name="medicalDegree"
                      variant="outlined"
                      fullWidth
                      value={values.medicalDegree}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.medicalDegree && errors.medicalDegree}
                      helperText={touched.medicalDegree && errors.medicalDegree}
                    />
                  </Collapse>
                </Grid>
                
                {/* Doctor Color Picker - Only show for doctors */}
                <Grid item xs={12}>
                  <Collapse in={values.type === "doctor"}>
                    <Box mt={3}>
                                              <DoctorColorPicker
                          selectedColor={values.doctorColor}
                          onColorChange={(color) => {
                            // Update the form value - color is now just a hex string
                            const event = {
                              target: {
                                name: 'doctorColor',
                                value: color
                              }
                            };
                            handleChange(event);
                          }}
                          doctorName={values.doctorName}
                          specialty={values.medicalDegree}
                        />
                    </Box>
                  </Collapse>
                </Grid>
              </Grid>
              <Grid item xs={6} style={{ textAlign: "left", marginTop: 18 }}>
                <Button
                  type="button"
                  onClick={() => {
                    // Handle cancel action
                  }}
                  className={classes.cancel}>
                  Cancel
                </Button>
                <Button onSubmit={onSubmit} type="submit" className={classes.agree}>
                  submit
                </Button>
              </Grid>
            </FormControl>
          </Form>
        )}
      </Formik>
    </div>
  )
}

export default AddAdmin
const useStyles = makeStyles()(() => ({
  details: {
    height: 650,
    margin: 10
  },
  title: {
    marginTop: 20,
    marginLeft: 35,
    marginRight: 35,
    fontSize: 24,
    fontWeight: 700
  },

  agree: {
    borderRadius: 5,
    background: "#4E43D6",
    color: "#FFFFFF",
    fontWeight: 600,
    fontSize: 16,
    "&:hover": {
      backgroundColor: "#8F88E5 !important",
      borderColor: "#d8dcf3",
      boxShadow: "none"
    },
    float: "right"
  },
  cancel: {
    color: "#3A4BB6",
    fontWeight: 600,
    fontSize: 16,
    marginRight: 16,
    float: "right"
  }
}))
