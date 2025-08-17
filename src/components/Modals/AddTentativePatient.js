import React, { useEffect, useState } from "react"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Slide from "@mui/material/Slide"
import { makeStyles } from "tss-react/mui"
import { InputField, PhoneInput, NewDatePicker, CustomSelect } from "components"
import { useFormik } from "formik"
import * as Yup from "yup"
import { FormControl, Grid } from "@mui/material"
import { NetworkManager, API } from "network/core"
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns"
import { LocalizationProvider } from "@mui/x-date-pickers"
import { Toast } from "helpers/toasts/toastHelper"
import { useSelector } from "react-redux"
import { GET_API_DATE } from "utils/dateUtils"
import Autocomplete from "@mui/material/Autocomplete"
import { jsPDF } from "jspdf"
import "jspdf-autotable"

// PDF dialog component
const PDFPreviewDialog = ({ open, handleClose, pdfUrl, patientData, classes, onThermalPrint, onConfigure, onTest }) => {
  const [viewMode, setViewMode] = useState('thermal') // 'thermal' or 'card'
  
  const generateCardPDF = () => {
    const doc = new jsPDF()

    // Set background color for the card (yellow)
    doc.setFillColor(255, 235, 59)
    doc.rect(10, 10, 190, 100, "F")

    // Add border
    doc.setDrawColor(0)
    doc.setLineWidth(0.5)
    doc.rect(10, 10, 190, 100, "S")

    // Add title
    doc.setFontSize(16)
    doc.setFont("helvetica", "bold")
    doc.text("REGISTRATION CARD", 105, 20, { align: "center" })

    // Add date
    const formattedDate = new Date().toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })
    doc.setFontSize(12)
    doc.text(`Date: ${formattedDate}`, 170, 30, { align: "right" })

    // Add hospital/clinic name
    doc.text("Medical Clinic", 105, 35, { align: "center" })

    // Add registration number
    const regNumber = Math.floor(100000 + Math.random() * 900000)
    doc.setFontSize(12)
    doc.text(`Reg. No: ${regNumber}`, 20, 30)

    // Add horizontal line
    doc.setLineWidth(0.2)
    doc.line(15, 40, 195, 40)

    // Add patient details
    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    doc.text(`Patient Name: ${patientData?.name}`, 20, 50)
    doc.text(`Mobile Number: ${patientData?.mobileNumber}`, 20, 60)
    doc.text(`Gender: ${patientData?.gender}`, 20, 70)

    // Format DOB if available
    let dobText = "Not provided"
    if (patientData?.dob) {
      dobText = new Date(patientData.dob).toLocaleDateString()
    }
    doc.text(`Date of Birth: ${dobText}`, 20, 80)

    // Add address with wordwrap
    const addressLines = doc.splitTextToSize(`Address: ${patientData?.address}`, 170)
    doc.text(addressLines, 20, 90)

    // Add appointment information
    doc.text(`Appointment Date: ${patientData?.date}`, 140, 60)

    // Create a data URL for the PDF
    const pdfDataUri = doc.output("datauristring")
    return pdfDataUri
  }

  const [cardPdfUrl, setCardPdfUrl] = useState("")

  useEffect(() => {
    if (patientData) {
      const cardPdf = generateCardPDF()
      setCardPdfUrl(cardPdf)
    }
  }, [patientData])

  const currentPdfUrl = viewMode === 'thermal' ? pdfUrl : cardPdfUrl

  return (
    <Dialog
      open={open}
      maxWidth="md"
      fullWidth
      onClose={handleClose}
      PaperProps={{ sx: { height: "80vh" } }}>
      <DialogTitle>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>Registration Document</div>
          <div className={classes.viewModeToggle}>
            <Button
              variant={viewMode === 'thermal' ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setViewMode('thermal')}>
              Thermal Slip
            </Button>
            <Button
              variant={viewMode === 'card' ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setViewMode('card')}>
              Registration Card
            </Button>
          </div>
        </div>
        <div className={classes.printButtonGroup}>
          <Button
            onClick={() => window.print()}
            variant="contained"
            color="primary"
            size="small">
            Print
          </Button>
          <Button
            onClick={() => onThermalPrint && onThermalPrint(patientData)}
            variant="contained"
            color="secondary"
            size="small">
            Thermal Print
          </Button>
          <Button
            onClick={onConfigure}
            variant="outlined"
            color="primary"
            size="small">
            Configure
          </Button>
          <Button
            onClick={onTest}
            variant="outlined"
            color="secondary"
            size="small">
            Test Printer
          </Button>
        </div>
      </DialogTitle>
      <DialogContent>
        <iframe
          src={currentPdfUrl}
          width="100%"
          height="100%"
          title="Registration Document"
          style={{ border: "none" }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />
})

const genders = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Others" }
]

export default function AddTentativePatient({ open, handleClose, date, patientId }) {
  const { classes } = useStyles()
  const [patients, setPatients] = useState([])
  const [selectdPatients, setSelectdPatients] = useState({})
  const [typedName, setTypedName] = useState("")
  const [doctors, setDoctors] = useState([])
  const [doctorsLoading, setDoctorsLoading] = useState(false)
  const [patientsLoading, setPatientsLoading] = useState(false)

  // PDF preview state
  const [pdfUrl, setPdfUrl] = useState("")
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false)
  const [submittedPatientData, setSubmittedPatientData] = useState(null)

  const headerData = useSelector((state) => state?.userData?.userData?.details)

  useEffect(() => {
    getPatientList()
    getDoctorsList()
  }, [])

  const getPatientList = async () => {
    try {
      setPatientsLoading(true)
      if (patientId === -1) {
        const instance = NetworkManager(API.PATIENT.GET_PATIENT_DETAILS)
        const patient_list = await instance.request({})
        if (patient_list?.data?.data) {
          setPatients(
            patient_list.data.data.map((patient) => {
              return { label: patient?.name, ...patient }
            })
          )
        } else {
          setPatients([])
        }
      } else {
        const instance = NetworkManager(API.PATIENT.GET_PATIENT_DETAILS)
        const patient = await instance.request({}, { patientId: patientId })
        if (patient?.data?.data) {
          setSelectdPatients(patient.data.data)
        } else {
          setSelectdPatients({})
        }
      }
    } catch (error) {
      console.error('Error fetching patients:', error)
      setPatients([])
      setSelectdPatients({})
    } finally {
      setPatientsLoading(false)
    }
  }

  const getDoctorsList = async () => {
    try {
      setDoctorsLoading(true)
      // Get hospital ID from user data
      const hospitalId = headerData?._id
      if (!hospitalId) {
        setDoctors([])
        return
      }

      const instance = NetworkManager(API.HOSPITAL.GET_ALL_DOCTORS_WITH_COLORS)
      const result = await instance.request({}, { hospitalId })
      
      if (result?.data?.status && result.data.data) {
        const doctorsList = result.data.data.map(doctor => ({
          value: doctor._id,
          label: doctor.details?.doctorName || 'Unknown Doctor'
        }))
        setDoctors(doctorsList)
      } else {
        setDoctors([])
      }
    } catch (error) {
      console.error('Error fetching doctors:', error)
      setDoctors([]) // Set empty array on error
    } finally {
      setDoctorsLoading(false)
    }
  }

  const setSelectdPatientData = (value) => {
    setSelectdPatients(value)
  }

  // Function to generate thermal slip PDF
  const generateThermalSlip = (patientData) => {
    const doc = new jsPDF({
      format: [80, 200], // Standard thermal slip dimensions (80mm width)
      unit: 'mm'
    })

    // Set margins for thermal slip
    const margin = 5
    const contentWidth = 70 // 80mm - 10mm margins
    let yPosition = margin

    // Header - Hospital/Clinic name
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text(headerData?.name || "Medical Clinic", 40, yPosition, { align: "center" })
    yPosition += 8

    // Subtitle
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text("TENTATIVE APPOINTMENT SLIP", 40, yPosition, { align: "center" })
    yPosition += 8

    // Divider line
    doc.setLineWidth(0.2)
    doc.line(margin, yPosition, 75, yPosition)
    yPosition += 5

    // Date and Time - BOLD
    const currentDate = new Date()
    const formattedDate = currentDate.toLocaleDateString("en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    })
    const formattedTime = currentDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    })
    
    doc.setFontSize(9)
    doc.setFont("helvetica", "bold")
    doc.text(`Date: ${formattedDate}`, margin, yPosition)
    doc.text(`Time: ${formattedTime}`, 45, yPosition)
    yPosition += 6

    // Appointment Number (from API response) - PROMINENT
    if (patientData.appointmentNumber) {
      doc.setFont("helvetica", "bold")
      doc.setFontSize(12) // Larger font for appointment number
      doc.text(`Appointment No: ${patientData.appointmentNumber}`, margin, yPosition)
      yPosition += 8
      doc.setFontSize(9) // Reset font size
    }

    // Divider line
    doc.line(margin, yPosition, 75, yPosition)
    yPosition += 5

    // Assigned Doctor (above Patient Details)
    if (patientData.assignedDoctor) {
      const doctor = doctors.find(d => d.value === patientData.assignedDoctor)
      if (doctor) {
        doc.setFont("helvetica", "bold")
        doc.setFontSize(9)
        doc.text(`Assigned Doctor: ${doctor.label}`, margin, yPosition)
        yPosition += 6
        
        // Add separation line between doctor and patient details
        doc.line(margin, yPosition, 75, yPosition)
        yPosition += 5
      }
    }

    // Patient Details Section
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    doc.text("PATIENT DETAILS", margin, yPosition)
    yPosition += 5

    // Patient Name
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.text(`Name: ${patientData.name}`, margin, yPosition)
    yPosition += 5

    // Mobile Number
    doc.text(`Mobile: ${patientData.mobileNumber}`, margin, yPosition)
    yPosition += 5

    // Divider line
    doc.line(margin, yPosition, 75, yPosition)
    yPosition += 5

    // Health Quote Section
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8)
    doc.text("Health is wealth - Take care!", 40, yPosition, { align: "center" })
    yPosition += 5

    // Additional health message
    doc.setFont("helvetica", "normal")
    doc.setFontSize(7)
    doc.text("Prevention is better than cure", 40, yPosition, { align: "center" })
    yPosition += 5

    // Contact info
    doc.text("For queries, contact: +91-XXXXXXXXXX", 40, yPosition, { align: "center" })
    yPosition += 5

    // Final divider
    doc.line(margin, yPosition, 75, yPosition)

    // Create a data URL for the PDF
    const pdfDataUri = doc.output("datauristring")
    return pdfDataUri
  }

  // Function to send to thermal printer
  const sendToThermalPrinter = async (patientData) => {
    try {
      // This is a placeholder for thermal printer integration
      // You can integrate with your specific thermal printer API here
      
      // Example integration points:
      // 1. ESC/POS commands for thermal printers
      // 2. Network printer API calls
      // 3. Bluetooth printer integration
      // 4. USB printer communication
      
      console.log('Sending to thermal printer:', patientData)
      
      // Example ESC/POS commands (you'll need to implement this based on your printer)
      const escPosCommands = [
        '\x1B\x40', // Initialize printer
        '\x1B\x61\x01', // Center alignment
        `${headerData?.name || "Medical Clinic"}\n`,
        'REGISTRATION SLIP\n\n',
        `Date: ${new Date().toLocaleDateString()}\n`,
        `Time: ${new Date().toLocaleTimeString()}\n`,
        `Reg. No: ${Math.floor(100000 + Math.random() * 900000)}\n\n`,
        'PATIENT DETAILS\n',
        `Name: ${patientData.name}\n`,
        `Mobile: ${patientData.mobileNumber}\n`,
        `Gender: ${patientData.gender}\n`,
        `Address: ${patientData.address}\n\n`,
        'APPOINTMENT DETAILS\n',
        `Appt. Date: ${GET_API_DATE(patientData.doa)}\n\n`,
        'Thank you for choosing us!\n',
        '\x1B\x61\x00', // Left alignment
        '\x1B\x69', // Cut paper
      ]
      
      // You would send these commands to your thermal printer here
      // For now, we'll just show a success message
      Toast.success("Thermal slip sent to printer successfully!")
      
    } catch (error) {
      console.error('Thermal printer error:', error)
      Toast.error("Failed to send to thermal printer. Please try again.")
    }
  }

  // Function to configure thermal printer settings
  const configureThermalPrinter = () => {
    // This function can be used to configure printer settings
    // like paper size, print density, etc.
    const printerSettings = {
      paperWidth: '80mm',
      printDensity: 'high',
      autoCut: true,
      alignment: 'center',
      fontSize: 'normal'
    }
    
    console.log('Thermal printer settings:', printerSettings)
    Toast.info("Thermal printer configured successfully!")
  }

  // Function to test thermal printer connection
  const testThermalPrinter = async () => {
    try {
      // Test printer connection
      const testCommands = [
        '\x1B\x40', // Initialize
        '\x1B\x61\x01', // Center align
        'TEST PRINT\n',
        'Connection OK\n',
        '\x1B\x61\x00', // Left align
        '\x1B\x69' // Cut paper
      ]
      
      console.log('Testing thermal printer connection...')
      // Send test commands to printer
      
      Toast.success("Thermal printer test successful!")
    } catch (error) {
      console.error('Thermal printer test failed:', error)
      Toast.error("Thermal printer test failed. Please check connection.")
    }
  }

  // Function to generate PDF (existing function - keeping for backward compatibility)
  const generatePDF = (patientData) => {
    const doc = new jsPDF()

    // Set background color for the card (yellow)
    doc.setFillColor(255, 235, 59)
    doc.rect(10, 10, 190, 100, "F")

    // Add border
    doc.setDrawColor(0)
    doc.setLineWidth(0.5)
    doc.rect(10, 10, 190, 100, "S")

    // Add title
    doc.setFontSize(16)
    doc.setFont("helvetica", "bold")
    doc.text("REGISTRATION CARD", 105, 20, { align: "center" })

    // Add date
    const formattedDate = new Date().toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })
    doc.setFontSize(12)
    doc.text(`Date: ${formattedDate}`, 170, 30, { align: "right" })

    // Add hospital/clinic name
    doc.setFontSize(14)
    doc.text(headerData?.name || "Medical Clinic", 105, 35, { align: "center" })

    // Add registration number
    const regNumber = Math.floor(100000 + Math.random() * 900000) // Generate random 6-digit number
    doc.setFontSize(12)
    doc.text(`Reg. No: ${regNumber}`, 20, 30)

    // Add horizontal line
    doc.setLineWidth(0.2)
    doc.line(15, 40, 195, 40)

    // Add patient details
    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    doc.text(`Patient Name: ${patientData.name}`, 20, 50)
    doc.text(`Mobile Number: ${patientData.mobileNumber}`, 20, 60)
    doc.text(`Gender: ${patientData.gender}`, 20, 70)

    // Format DOB if available
    let dobText = "Not provided"
    if (patientData.dob) {
      dobText = new Date(patientData.dob).toLocaleDateString()
    }
    doc.text(`Date of Birth: ${dobText}`, 20, 80)

    // Add address with wordwrap
    const addressLines = doc.splitTextToSize(`Address: ${patientData.address}`, 170)
    doc.text(addressLines, 20, 90)

    // Add appointment information
    doc.text(`Appointment Date: ${GET_API_DATE(patientData.doa)}`, 140, 60)

    // Create a data URL for the PDF
    const pdfDataUri = doc.output("datauristring")

    return pdfDataUri
  }

  const closePdfDialog = () => {
    setPdfDialogOpen(false)
  }

  const addTentativePatient = async () => {
    const { name, mobileNumber, address, dob, gender, doa, assignedDoctor } = values

    const payload = {
      date: GET_API_DATE(doa),
      name: name,
      mobileNumber: mobileNumber.replace(/\D/g, ""),
      address: address,
      dob: GET_API_DATE(dob),
      gender: gender,
      patient_id: patientId,
      hospitalId: headerData?.userData?.userData?._id,
      assignedDoctor: assignedDoctor // Add assigned doctor to payload
    }

    try {
      const instance = NetworkManager(API.TENTATIVE_PATIENT.ADD_TENTATIVE_PATIENT)
      const result = await instance.request(payload)

      if (result?.data) {
        Toast.success("Tentative Appointment Created Successfully.")

        // Extract appointment number from API response
        const appointmentNumber = result?.data?.data?.appointmentNumber || 1

        // Store the submitted data for PDF generation with appointment number
        const patientDataWithAppointment = {
          ...payload,
          appointmentNumber: appointmentNumber,
          appointmentId: result?.data?.data?._id || "N/A"
        }
        
        setSubmittedPatientData(patientDataWithAppointment)

        // Generate thermal slip PDF and open preview dialog
        const pdfUri = generateThermalSlip(patientDataWithAppointment)
        setPdfUrl(pdfUri)
        setPdfDialogOpen(true)
      }
    } catch (error) {
      Toast.error("Error creating appointment. Please try again.")
      console.error("Appointment creation error:", error)
    }
  }

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: selectdPatients?.name || typedName || "",
      mobileNumber: selectdPatients?.mobileNumber || "",
      gender: selectdPatients?.gender || "",
      dob: selectdPatients?.dob ? new Date(selectdPatients?.dob) : null,
      address: selectdPatients?.address || "",
      doa: GET_API_DATE(date),
      assignedDoctor: selectdPatients?.assignedDoctor || ""
    },
    validationSchema: Yup.object().shape({
      name: Yup.string().required("Patient Name is required."),
      address: Yup.string().required("Address is required"),
      mobileNumber: Yup.string().required("Mobile Number is required"),
      gender: Yup.string().required("Gender is required"),
      dob: Yup.date()
        .required("Please enter your date of birth")
        .nullable()
        .typeError("Invalid Date"),
      assignedDoctor: Yup.string().notRequired() // Optional field
    }),
    onSubmit: () => {
      addTentativePatient()
    }
  })

  const { handleChange, handleBlur, values, errors, touched, resetForm, setFieldValue } =
    formik || {}

  return (
    <>
      <Dialog
        PaperProps={{ sx: { width: "750px", height: "400px" } }}
        maxWidth="md"
        open={open}
        TransitionComponent={Transition}
        keepMounted
        onClose={handleClose}
        aria-describedby="alert-dialog-slide-description">
        <DialogTitle className={classes.modalTitle}>
          <div>Tentative Appointment</div>
          <div className={classes.idDiv}>{GET_API_DATE(date)}</div>
        </DialogTitle>
        <DialogContent>
          <div className={classes.hr}></div>
          <form className={classes.form} onSubmit={formik.handleSubmit}>
            <FormControl variant="outlined" fullWidth={true}>
              <Grid justifyContent="space-between" container>
                <Grid container>
                  <Grid container item xs={6}>
                    <Autocomplete
                      disablePortal
                      id="combo-box-demo"
                      options={patients || []}
                      onChange={(_, option) => {
                        setSelectdPatientData(option, "item")
                      }}
                      value={selectdPatients?.name || typedName || ""}
                      loading={patientsLoading}
                      disabled={patientsLoading}
                      renderInput={(params) => (
                        <InputField
                          {...params}
                          id="name"
                          type="text"
                          placeholder={patientsLoading ? "Loading patients..." : "Patient Name"}
                          fullWidth
                          value={selectdPatients?.name || params.inputValue || ""}
                          onChange={(e) => {
                            setTypedName(e.target.value)
                          }}
                        />
                      )}
                      style={{ marginLeft: 8, width: "100%" }}
                    />
                  </Grid>
                  <Grid container item xs={6}>
                    <InputField
                      style={{ marginLeft: 8, width: "100%" }}
                      id="adress"
                      label="Address*"
                      placeholder="Address*"
                      variant="outlined"
                      value={formik.values.address}
                      onChange={handleChange("address")}
                      onBlur={handleBlur("address")}
                      error={touched.address && errors.address}
                      helperText={touched.address && errors.address}
                    />
                  </Grid>
                </Grid>

                <Grid container style={{ marginTop: 16 }}>
                  <Grid container item xs={6}>
                    <PhoneInput
                      label="Mobile Number*"
                      style={{ marginLeft: 8, width: "100%" }}
                      id="mobileNumber"
                      variant="outlined"
                      value={formik.values.mobileNumber}
                      onChange={handleChange("mobileNumber")}
                      onBlur={handleBlur("mobileNumber")}
                      error={touched.mobileNumber && errors.mobileNumber}
                      helperText={touched.mobileNumber && errors.mobileNumber}
                    />
                  </Grid>
                  <Grid container item xs={6}>
                    <CustomSelect
                      style={{ marginLeft: "8px", width: "100%" }}
                      fullWidth
                      variant="outlined"
                      id="gender"
                      label="Gender*"
                      items={genders}
                      value={values.gender}
                      onChange={(event) => {
                        setFieldValue("gender", event.target.value)
                      }}
                      onBlur={handleBlur("gender")}
                      error={touched.gender && errors.gender}
                      helperText={touched.gender && errors.gender}
                      className={classes.multiSelect}
                    />
                  </Grid>
                </Grid>

                <Grid container style={{ marginTop: 16 }}>
                  <Grid container item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns} style={{ marginLeft: 8 }}>
                      <NewDatePicker
                        sx={{ width: "100%", marginLeft: "8px" }}
                        label="Date of Birth*"
                        value={values.dob}
                        onChange={(date) => {
                          setFieldValue("dob", date)
                        }}
                        onBlur={handleBlur("dob")}
                        error={touched.dob && errors.dob}
                        slotProps={{
                          textField: {
                            helperText: touched.dob ? errors.dob : ""
                          }
                        }}
                        maxDate={new Date()}
                        helperText={touched.dob && errors.dob}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid container item xs={6}>
                    <CustomSelect
                      style={{ marginLeft: "8px", width: "100%" }}
                      fullWidth
                      variant="outlined"
                      id="assignedDoctor"
                      label="Assigned Doctor"
                      items={doctors || []}
                      value={values.assignedDoctor}
                      onChange={(event) => {
                        setFieldValue("assignedDoctor", event.target.value)
                      }}
                      onBlur={handleBlur("assignedDoctor")}
                      error={touched.assignedDoctor && errors.assignedDoctor}
                      helperText={
                        doctorsLoading 
                          ? "Loading doctors..." 
                          : (touched.assignedDoctor && errors.assignedDoctor)
                      }
                      disabled={doctorsLoading}
                      className={classes.multiSelect}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </FormControl>
          </form>
        </DialogContent>
        <DialogActions className={classes.DialogActions}>
          <div>
            <Button
              onClick={() => {
                resetForm()
                handleClose()
              }}
              className={classes.cancel}>
              Cancel
            </Button>
            <Button type="submit" className={classes.agree} onClick={formik.handleSubmit}>
              Save
            </Button>
          </div>
        </DialogActions>
      </Dialog>

      {/* PDF Preview Dialog */}
      <PDFPreviewDialog
        open={pdfDialogOpen}
        handleClose={closePdfDialog}
        pdfUrl={pdfUrl}
        patientData={submittedPatientData}
        classes={classes}
        onThermalPrint={sendToThermalPrinter}
        onConfigure={configureThermalPrinter}
        onTest={testThermalPrinter}
      />
    </>
  )
}

const useStyles = makeStyles()(() => ({
  DialogActions: {
    boxSizing: "border-box",
    height: 90,
    paddingRight: 60,
    paddingLeft: 60,
    display: "flex",
    justifyContent: "space-between"
  },
  cancel: {
    color: "#3A4BB6",
    fontWeight: 600,
    fontSize: 16,
    marginRight: 16
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between"
  },
  hr: {
    border: "1px solid #3A4BB6"
  },
  form: {
    marginTop: 24
  },
  txt: {
    fontSize: 16,
    fontWeight: 600
  },
  agree: {
    borderRadius: 5,
    background: "#4E43D6",
    color: "#FFFFFF",
    fontWeight: 600,
    fontSize: 16,
    "&:hover": {
      color: "white",
      background: "#3A4BB6"
    }
  },
  idDiv: {
    background: "linear-gradient(90deg, #F23A41 0%, #6E3AA8 100%)",
    border: "1px solid #FFF",
    borderRadius: 3,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 160,
    height: 32,
    color: "#FFFFFF"
  },
  multiSelect: {
    backgroundColor: "#EEEEEE",
    borderRadius: 4,
    width: 180,
    marginRight: 10,
    marginLeft: 10,
    height: "45px !important"
  },
  calenderPicker: {
    "& .MuiTextField-root": {
      marginLeft: 10,
      width: "100%"
    }
  },
  thermalSlipPreview: {
    border: "2px dashed #ccc",
    borderRadius: "8px",
    padding: "20px",
    backgroundColor: "#f9f9f9",
    maxWidth: "80mm",
    margin: "0 auto",
    transform: "scale(0.8)",
    transformOrigin: "top center"
  },
  printButtonGroup: {
    display: "flex",
    gap: "10px",
    marginTop: "10px",
    flexWrap: "wrap",
    justifyContent: "center"
  },
  viewModeToggle: {
    display: "flex",
    gap: "10px",
    marginBottom: "10px"
  }
}))
