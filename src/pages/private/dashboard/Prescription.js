import React, { useState, useEffect, useRef } from "react"
import { makeStyles } from "tss-react/mui"
import Grid from "@mui/material/Grid"
import moment from "moment"
import { API, NetworkManager } from "network/core"
import Slide from "@mui/material/Slide"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import { useSelector } from "react-redux"
import { GET_API_DATE } from "utils/dateUtils"
import Radio from "@mui/material/Radio"
import RadioGroup from "@mui/material/RadioGroup"
import FormControlLabel from "@mui/material/FormControlLabel"
import FormControl from "@mui/material/FormControl"
import FormLabel from "@mui/material/FormLabel"
import { Divider, Paper, Typography, Box, Button } from "@mui/material"

// Icons
import { IoPrintOutline } from "react-icons/io5"
import { RiMedicineBottleLine } from "react-icons/ri"
import { FaRegCalendarCheck } from "react-icons/fa"
import { MdOutlineHealthAndSafety } from "react-icons/md"
import { LuCalendarClock } from "react-icons/lu"
import { PiNotepadLight } from "react-icons/pi"
import { HiOutlineLocationMarker } from "react-icons/hi"

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="top" ref={ref} {...props} />
})

const Prescription = ({
  openPopup,
  closePopup,
  appointmentDate,
  appointmentTime,
  appointmentId
}) => {
  const { classes } = useStyles()
  const headerData = useSelector((state) => state)
  const data = headerData.userData.userData
  const [prescriptionData, setPrescriptionData] = useState({})
  const { patientData, treatment } = prescriptionData || {}
  const [language, setLanguage] = useState("Mara") // Default to Marathi

  const pdfRef = useRef()

  useEffect(() => {
    getPrescriptionList()
  }, [])

  // Function to get the content based on selected language
  const getDosageContent = (dosageObj) => {
    if (!dosageObj) return "N/A"

    if (language === "Mara" && dosageObj.marathi_content) {
      return dosageObj.marathi_content
    } else if (language === "Kann" && dosageObj.kannada_content) {
      return dosageObj.kannada_content
    } else if (language === "Engli" && dosageObj.english_content) {
      return dosageObj.english_content
    } else if (dosageObj.content) {
      // Fallback to content field if language-specific field doesn't exist
      return dosageObj.content
    }

    // Final fallback - use any available content
    return (
      dosageObj.marathi_content ||
      dosageObj.english_content ||
      dosageObj.kannada_content ||
      dosageObj.content ||
      "N/A"
    )
  }

  const handleLanguageChange = (event) => {
    setLanguage(event.target.value)
  }

  const printPrescription = () => {
    try {
      // Create a new window for printing
      const printWindow = window.open("", "_blank", "width=800,height=600,scrollbars=yes,resizable=yes")
      
      if (!printWindow) {
        alert("Please allow popups to print the prescription")
        return
      }

      const treatmentItems = treatment?.medicins[0]?.medicines
        ?.filter((element) => (element.name || element.medicine)?.trim())
        .map(
          (element, index) => `
        <tr>
          <td style="padding: 6px 8px; border-bottom: 1px solid #e0e0e0; text-align: left; font-size: 12px;">${element.name || element.medicine}</td>
          <td style="padding: 6px 8px; border-bottom: 1px solid #e0e0e0; text-align: left; font-size: 12px;">${
            element.dosageObj ? getDosageContent(element.dosageObj) : element.dosage || element.dose
          }</td>
          <td style="padding: 6px 8px; border-bottom: 1px solid #e0e0e0; text-align: left; font-size: 12px;">10 Days</td>
        </tr>
      `
        )
        .join("")

      const printContent = `
        <html>
          <head>
            <title>Medical Prescription</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
              body { 
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
                line-height: 1.4; 
                color: #000; 
                margin: 0;
                background: #fff;
                font-size: 12px;
              }
              .prescription { 
                max-width: 800px; 
                margin: 20px auto; 
                padding: 20px; 
                background: white;
                border: 1px solid #ddd;
              }
              .header { 
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 15px;
                padding-bottom: 10px;
                border-bottom: 1px solid #000;
              }
              .doctor-info {
                display: flex;
                align-items: center;
                gap: 10px;
              }
              .logo {
                width: 40px;
                height: 40px;
                background: #4CAF50;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
                font-size: 18px;
              }
              .doctor-name {
                font-size: 18px;
                font-weight: 600;
                margin: 0 0 4px 0;
              }
              .doctor-qual {
                font-size: 11px;
                color: #333;
                margin: 0;
              }
              .clinic-info {
                text-align: right;
              }
              .clinic-name {
                font-size: 16px;
                font-weight: 600;
                margin: 0 0 4px 0;
              }
              .clinic-details {
                font-size: 10px;
                color: #333;
                margin: 2px 0;
              }
              .patient-section {
                margin-bottom: 15px;
              }
              .patient-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
              }
              .patient-left {
                display: flex;
                gap: 20px;
              }
              .patient-right {
                text-align: right;
              }
              .patient-label {
                font-weight: 600;
                min-width: 80px;
              }
              .diagnosis {
                margin-bottom: 15px;
                font-weight: 600;
              }
              .medication-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 15px;
              }
              .medication-table th {
                background: #f5f5f5;
                border: 1px solid #000;
                padding: 6px 8px;
                text-align: left;
                font-weight: 600;
                font-size: 11px;
              }
              .medication-table td {
                border: 1px solid #ddd;
                padding: 6px 8px;
                font-size: 11px;
              }
              .advice-section {
                margin-bottom: 20px;
              }
              .advice-title {
                font-weight: 600;
                margin-bottom: 5px;
              }
              .advice-item {
                margin-left: 20px;
              }
              .footer {
                display: flex;
                justify-content: space-between;
                align-items: flex-end;
                margin-top: 20px;
              }
              .signature {
                text-align: right;
              }
              .signature-line {
                width: 150px;
                height: 1px;
                background: #000;
                margin: 5px 0;
              }
              .watermark {
                position: absolute;
                bottom: 50px;
                left: 50%;
                transform: translateX(-50%);
                color: #4CAF50;
                opacity: 0.3;
                font-size: 24px;
                font-weight: bold;
                z-index: -1;
              }
            </style>
          </head>
          <body>
            <div class="prescription">
              <div class="watermark">LOREM IPSUM</div>
              
              <div class="header">
                <div class="doctor-info">
                  <div class="logo">H</div>
                  <div>
                    <h2 class="doctor-name">${data?.details?.doctorName}</h2>
                    <p class="doctor-qual">${data?.details?.medicalDegree} | Reg. No. ${data?.details?.registrationNumber}</p>
                  </div>
                </div>
                <div class="clinic-info">
                  <h3 class="clinic-name">${data?.details?.hospitalName}</h3>
                  <p class="clinic-details">${data?.details?.address}</p>
                  <p class="clinic-details">Ph: ${data?.mobileNumber}</p>
                  <p class="clinic-details">Timing: 09:00 AM - 03:00 PM</p>
                  <p class="clinic-details">Closed: Thursday</p>
                </div>
              </div>
              
              <div class="patient-section">
                <div class="patient-row">
                  <div class="patient-left">
                    <span class="patient-label">ID:</span>
                    <span>${appointmentId} - ${patientData?.name} (${patientData?.gender || 'M'}) / ${patientData?.age || 'N/A'} Y</span>
                  </div>
                  <div class="patient-right">
                    <span class="patient-label">Date:</span>
                    <span>${moment().format("DD-MM-YYYY")}</span>
                  </div>
                </div>
                <div class="patient-row">
                  <div class="patient-left">
                    <span class="patient-label">Address:</span>
                    <span>${patientData?.address}</span>
                  </div>
                  <div class="patient-right">
                    <span class="patient-label">Referred By:</span>
                    <span>${patientData?.refferBy !== "N/A" ? patientData?.refferBy : "N/A"}</span>
                  </div>
                </div>
              </div>
              
              <div class="diagnosis">
                <span class="patient-label">Diagnosis:</span>
                <span>${treatment?.dignosed || "N/A"}</span>
              </div>
              
              <table class="medication-table">
                <thead>
                  <tr>
                    <th>Medicine Name</th>
                    <th>Dosage</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  ${treatmentItems}
                </tbody>
              </table>
              
              <div class="advice-section">
                <div class="advice-title">Advice Given:</div>
                <div class="advice-item">* ${treatment?.advice || "N/A"}</div>
              </div>
              
              <div class="footer">
                <div class="date">${moment().format("DD-MM-YYYY")}</div>
                <div class="signature">
                  <div class="signature-line"></div>
                  <p style="margin: 0; font-size: 11px;">${data?.details?.doctorName}</p>
                  <p style="margin: 0; font-size: 10px; color: #666;">${data?.details?.medicalDegree}</p>
                </div>
              </div>
            </div>
          </body>
        </html>
      `

      // Write content to print window
      printWindow.document.write(printContent)
      printWindow.document.close()

      // Wait for content to load then print
      printWindow.onload = function() {
        try {
          // Small delay to ensure content is fully rendered
          setTimeout(() => {
            printWindow.focus()
            printWindow.print()
            
            // Close window after printing (with delay to allow print dialog)
            setTimeout(() => {
              if (printWindow && !printWindow.closed) {
                printWindow.close()
              }
            }, 1000)
          }, 100)
        } catch (error) {
          if (printWindow && !printWindow.closed) {
            printWindow.close()
          }
        }
      }

      // Fallback: if onload doesn't fire, try printing anyway
      setTimeout(() => {
        if (printWindow && !printWindow.closed) {
          try {
            printWindow.focus()
            printWindow.print()
            
            setTimeout(() => {
              if (printWindow && !printWindow.closed) {
                printWindow.close()
              }
            }, 1000)
          } catch (error) {
            if (printWindow && !printWindow.closed) {
              printWindow.close()
            }
          }
        }
      }, 500)

    } catch (error) {
      alert("Error occurred while printing. Please try again.")
    }
  }

  const getPrescriptionList = async () => {
    const instance = NetworkManager(API.PRESCRIPTION.GET_PRESCRIPTION)
    const prescriptionData = await instance.request(
      {},
      {
        appointementDate: GET_API_DATE(appointmentDate),
        appointementTime: appointmentTime,
        appointmentId: appointmentId
      }
    )
    setPrescriptionData(prescriptionData?.data[0])
  }

  return (
    <Dialog
      className="Dialog"
      PaperProps={{ sx: { width: "800px", height: "600px", borderRadius: "8px" } }}
      maxWidth="md"
      open={openPopup}
      TransitionComponent={Transition}
      keepMounted
      onClose={closePopup}
      aria-describedby="alert-dialog-slide-description">
      <DialogContent sx={{ padding: 0 }}>
        <Paper elevation={0} ref={pdfRef} className={classes.container}>
          <Box className={classes.prescription}>
            {/* Header with Language and Print */}
            <Box className={classes.actionHeader}>
              <FormControl component="fieldset" size="small">
                <FormLabel component="legend" className={classes.formLabel}>
                  Display Language
                </FormLabel>
                <RadioGroup row value={language} onChange={handleLanguageChange}>
                  <FormControlLabel
                    value="Mara"
                    control={<Radio size="small" />}
                    label="Marathi"
                    className={classes.radioLabel}
                  />
                  <FormControlLabel
                    value="Engli"
                    control={<Radio size="small" />}
                    label="English"
                    className={classes.radioLabel}
                  />
                  <FormControlLabel
                    value="Kann"
                    control={<Radio size="small" />}
                    label="Kannada"
                    className={classes.radioLabel}
                  />
                </RadioGroup>
              </FormControl>
              <Button
                variant="outlined"
                startIcon={<IoPrintOutline />}
                onClick={printPrescription}
                className={classes.printButton}>
                Print
              </Button>
            </Box>

            {/* Doctor/Hospital Header */}
            <Box className={classes.header}>
              <Box className={classes.doctorInfo}>
                <Box className={classes.logo}>H</Box>
                <Box>
                  <Typography variant="h6" className={classes.doctorName}>
                    {data?.details?.doctorName}
                  </Typography>
                  <Typography variant="body2" className={classes.doctorQual}>
                    {data?.details?.medicalDegree} | Reg. No. {data?.details?.registrationNumber}
                  </Typography>
                </Box>
              </Box>
              
              <Box className={classes.clinicInfo}>
                <Typography variant="h6" className={classes.clinicName}>
                    {data?.details?.hospitalName}
                  </Typography>
                <Typography variant="body2" className={classes.clinicDetails}>
                  {data?.details?.address}
                </Typography>
                <Typography variant="body2" className={classes.clinicDetails}>
                  Ph: {data?.mobileNumber}
                </Typography>
                <Typography variant="body2" className={classes.clinicDetails}>
                  Timing: 09:00 AM - 03:00 PM
                </Typography>
                <Typography variant="body2" className={classes.clinicDetails}>
                  Closed: Thursday
                </Typography>
              </Box>
            </Box>

            <Divider className={classes.divider} />

            {/* Patient Info */}
            <Box className={classes.patientSection}>
              <Box className={classes.patientRow}>
                <Box className={classes.patientLeft}>
                  <Typography variant="body2" className={classes.patientLabel}>
                    ID:
                  </Typography>
                  <Typography variant="body2">
                    {appointmentId} - {patientData?.name} ({patientData?.gender || 'M'}) / {patientData?.age || 'N/A'} Y
                  </Typography>
                </Box>
                <Box className={classes.patientRight}>
                  <Typography variant="body2" className={classes.patientLabel}>
                    Date:
                  </Typography>
                  <Typography variant="body2">
                    {moment().format("DD-MM-YYYY")}
                  </Typography>
                </Box>
              </Box>
              <Box className={classes.patientRow}>
                <Box className={classes.patientLeft}>
                  <Typography variant="body2" className={classes.patientLabel}>
                    Address:
                  </Typography>
                    <Typography variant="body2">
                    {patientData?.address}
                    </Typography>
                </Box>
                <Box className={classes.patientRight}>
                  <Typography variant="body2" className={classes.patientLabel}>
                    Referred By:
                  </Typography>
                  <Typography variant="body2">
                    {patientData?.refferBy !== "N/A" ? patientData?.refferBy : "N/A"}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Diagnosis */}
            <Box className={classes.diagnosis}>
              <Typography variant="body2" className={classes.patientLabel}>
                Diagnosis:
              </Typography>
              <Typography variant="body2">
                {treatment?.dignosed || "N/A"}
              </Typography>
            </Box>

            {/* Medications */}
            <Box className={classes.medicationSection}>
              <Typography variant="subtitle1" className={classes.sectionTitle}>
                Medications
              </Typography>
              
              <Box className={classes.medicationTable}>
                <Box className={classes.tableHeader}>
                  <Grid container>
                <Grid item xs={4} className={classes.tableHeaderCell}>
                  <Typography variant="subtitle2">Medicine Name</Typography>
                </Grid>
                    <Grid item xs={5} className={classes.tableHeaderCell}>
                  <Typography variant="subtitle2">Dosage</Typography>
                </Grid>
                    <Grid item xs={3} className={classes.tableHeaderCell}>
                      <Typography variant="subtitle2">Duration</Typography>
                    </Grid>
              </Grid>
                </Box>

              {treatment?.medicins[0]?.medicines
                ?.filter((element) => (element.name || element.medicine)?.trim())
                .map((element, index) => (
                    <Box key={index} className={classes.medicationRow}>
                      <Grid container>
                    <Grid item xs={4} className={classes.tableCell}>
                          <Typography variant="body2">
                            {element.name || element.medicine}
                          </Typography>
                    </Grid>
                        <Grid item xs={5} className={classes.tableCell}>
                      <Typography variant="body2">
                        {element.dosageObj
                          ? getDosageContent(element.dosageObj)
                          : element.dosage || element.dose}
                      </Typography>
                    </Grid>
                        <Grid item xs={3} className={classes.tableCell}>
                          <Typography variant="body2">10 Days</Typography>
                        </Grid>
                  </Grid>
                    </Box>
                ))}
              </Box>
            </Box>

            {/* Advice */}
            <Box className={classes.adviceSection}>
              <Typography variant="subtitle1" className={classes.adviceTitle}>
                Advice Given:
                  </Typography>
              <Typography variant="body2" className={classes.adviceItem}>
                * {treatment?.advice || "N/A"}
                  </Typography>
            </Box>

            {/* Footer */}
            <Box className={classes.footer}>
              <Typography variant="body2">
                {moment().format("DD-MM-YYYY")}
              </Typography>
              <Box className={classes.signature}>
                <Box className={classes.signatureLine}></Box>
                <Typography variant="body2" className={classes.signatureName}>
                  {data?.details?.doctorName}
                </Typography>
                <Typography variant="body2" className={classes.signatureQual}>
                  {data?.details?.medicalDegree}
                </Typography>
              </Box>
            </Box>

            {/* Watermark */}
            <Box className={classes.watermark}>LOREM IPSUM</Box>
          </Box>
        </Paper>
      </DialogContent>
    </Dialog>
  )
}

const useStyles = makeStyles()(() => ({
  container: {
    width: "100%",
    height: "100%",
    background: "#ffffff",
    borderRadius: 8,
    overflow: "hidden"
  },
  prescription: {
    padding: "20px",
    position: "relative",
    height: "100%",
    display: "flex",
    flexDirection: "column"
  },
  actionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingBottom: 10,
    borderBottom: "1px solid #e0e0e0",
    flexShrink: 0
  },
  formLabel: {
    fontSize: 12,
    color: "#333",
    fontWeight: 500
  },
  radioLabel: {
    "& .MuiFormControlLabel-label": {
      fontSize: 12,
      color: "#333"
    }
  },
  printButton: {
    borderColor: "#4CAF50",
    color: "#4CAF50",
    padding: "6px 16px",
    borderRadius: "4px",
    textTransform: "none",
    fontSize: "12px",
    "&:hover": {
      borderColor: "#45a049",
      backgroundColor: "rgba(76, 175, 80, 0.04)"
    }
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 15,
    flexShrink: 0
  },
  doctorInfo: {
    display: "flex",
    alignItems: "center",
    gap: 10
  },
  logo: {
    width: 40,
    height: 40,
    background: "#4CAF50",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "bold",
    fontSize: 18
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 600,
    margin: 0,
    lineHeight: 1.2
  },
  doctorQual: {
    fontSize: 11,
    color: "#333",
    margin: 0,
    lineHeight: 1.2
  },
  clinicInfo: {
    textAlign: "right"
  },
  clinicName: {
    fontSize: 16,
    fontWeight: 600,
    margin: "0 0 4px 0",
    lineHeight: 1.2
  },
  clinicDetails: {
    fontSize: 10,
    color: "#333",
    margin: "2px 0",
    lineHeight: 1.2
  },
  divider: {
    margin: "15px 0",
    backgroundColor: "#000",
    height: 1,
    flexShrink: 0
  },
  patientSection: {
    marginBottom: 15,
    flexShrink: 0
  },
  patientRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 8
  },
  patientLeft: {
    display: "flex",
    gap: 20
  },
  patientRight: {
    textAlign: "right"
  },
  patientLabel: {
    fontWeight: 600,
    minWidth: 80,
    fontSize: "12px"
  },
  diagnosis: {
    display: "flex",
    gap: 20,
    marginBottom: 15,
    fontWeight: 600,
    flexShrink: 0
  },
  medicationSection: {
    marginBottom: 15,
    flexShrink: 0,
    flex: 1,
    minHeight: 0
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 8,
    color: "#000"
  },
  medicationTable: {
    border: "1px solid #000",
    borderRadius: 4,
    overflow: "auto",
    maxHeight: "200px"
  },
  tableHeader: {
    background: "#f5f5f5",
    padding: "6px 8px",
    borderBottom: "1px solid #000",
    flexShrink: 0
  },
  tableHeaderCell: {
    textAlign: "left"
  },
  medicationRow: {
    padding: "6px 8px",
    borderBottom: "1px solid #ddd",
    "&:last-child": {
      borderBottom: "none"
    }
  },
  tableCell: {
    display: "flex",
    alignItems: "center"
  },
  adviceSection: {
    marginBottom: 15,
    flexShrink: 0
  },
  adviceTitle: {
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 5,
    color: "#000"
  },
  adviceItem: {
    marginLeft: 20,
    fontSize: "12px"
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: "auto",
    paddingTop: 15,
    borderTop: "1px solid #e0e0e0",
    flexShrink: 0
  },
  signature: {
    textAlign: "right"
  },
  signatureLine: {
    width: 150,
    height: 1,
    background: "#000",
    margin: "5px 0"
  },
  signatureName: {
    fontSize: 11,
    margin: 0,
    lineHeight: 1.2
  },
  signatureQual: {
    fontSize: 10,
    color: "#666",
    margin: 0,
    lineHeight: 1.2
  },
  watermark: {
    position: "absolute",
    bottom: 80,
    left: "50%",
    transform: "translateX(-50%)",
    color: "#4CAF50",
    opacity: 0.2,
    fontSize: 20,
    fontWeight: "bold",
    pointerEvents: "none",
    zIndex: 1
  }
}))

export default Prescription
