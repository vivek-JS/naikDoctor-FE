import React, { useState } from "react";
import { Button, Box, Typography, Paper } from "@mui/material";
import { makeStyles } from "tss-react/mui";
import PatientHealthDataModal from "./PatientHealthDataModal";

const PatientHealthDataDemo = () => {
  const { classes } = useStyles();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [patientData, setPatientData] = useState({
    vitalSigns: {
      bloodPressure: [
        {
          systolic: 120,
          diastolic: 80,
          date: new Date("2024-01-15"),
          notes: "Normal BP reading"
        }
      ],
      bloodSugar: [
        {
          fasting: 95,
          postPrandial: 140,
          random: 110,
          hba1c: 5.8,
          date: new Date("2024-01-15"),
          notes: "Good control"
        }
      ],
      weight: [
        {
          value: 70,
          unit: "kg",
          date: new Date("2024-01-15"),
          notes: "Stable weight"
        }
      ],
      height: [
        {
          value: 170,
          unit: "cm",
          date: new Date("2024-01-15"),
          notes: "Height measured"
        }
      ],
      temperature: [
        {
          value: 98.6,
          unit: "°F",
          date: new Date("2024-01-15"),
          notes: "Normal temperature"
        }
      ],
      pulse: [
        {
          value: 72,
          unit: "bpm",
          date: new Date("2024-01-15"),
          notes: "Regular pulse"
        }
      ]
    },
    medicalHistory: [
      {
        date: new Date("2024-01-10"),
        diagnosis: "Type 2 Diabetes",
        symptoms: ["Increased thirst", "Frequent urination", "Fatigue"],
        treatment: "Metformin 500mg twice daily, lifestyle modifications",
        medications: [
          {
            name: "Metformin",
            dosage: "500mg",
            duration: "Twice daily",
            instructions: "Take with meals"
          }
        ],
        doctorNotes: "Patient shows good response to treatment. Continue current regimen.",
        followUpDate: new Date("2024-02-10"),
        isActive: true
      }
    ]
  });

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSaveData = (newData) => {
    setPatientData(newData);
    console.log("Updated patient data:", newData);
  };

  return (
    <Box className={classes.container}>
      <Paper className={classes.demoPaper}>
        <Typography variant="h4" className={classes.title}>
          Patient Health Data Modal Demo
        </Typography>
        
        <Typography variant="body1" className={classes.description}>
          This demo shows how to use the PatientHealthDataModal component for managing patient vital signs and medical history.
        </Typography>
        
        <Box className={classes.demoSection}>
          <Typography variant="h6" className={classes.sectionTitle}>
            Current Patient Data Summary:
          </Typography>
          
          <Box className={classes.dataSummary}>
            <Typography variant="body2">
              <strong>Vital Signs:</strong> {Object.values(patientData.vitalSigns).flat().length} total entries
            </Typography>
            <Typography variant="body2">
              <strong>Medical History:</strong> {patientData.medicalHistory.length} records
            </Typography>
            <Typography variant="body2">
              <strong>Latest BP:</strong> {patientData.vitalSigns.bloodPressure[0]?.systolic}/{patientData.vitalSigns.bloodPressure[0]?.diastolic} mmHg
            </Typography>
            <Typography variant="body2">
              <strong>Latest Blood Sugar:</strong> Fasting: {patientData.vitalSigns.bloodSugar[0]?.fasting} mg/dL
            </Typography>
          </Box>
        </Box>
        
        <Button
          variant="contained"
          size="large"
          onClick={handleOpenModal}
          className={classes.openButton}
        >
          Open Patient Health Data Modal
        </Button>
      </Paper>

      <PatientHealthDataModal
        open={isModalOpen}
        handleClose={handleCloseModal}
        patientData={patientData}
        onSave={handleSaveData}
        patientId="demo-patient-123"
      />
    </Box>
  );
};

export default PatientHealthDataDemo;

const useStyles = makeStyles()(() => ({
  container: {
    padding: "24px",
    maxWidth: "800px",
    margin: "0 auto"
  },
  demoPaper: {
    padding: "32px",
    borderRadius: 16,
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
  },
  title: {
    fontWeight: 700,
    color: "#2c3e50",
    marginBottom: 16,
    textAlign: "center"
  },
  description: {
    color: "#7f8c8d",
    marginBottom: 32,
    textAlign: "center",
    lineHeight: 1.6
  },
  demoSection: {
    marginBottom: 32,
    padding: "20px",
    backgroundColor: "#f8f9fa",
    borderRadius: 12
  },
  sectionTitle: {
    fontWeight: 600,
    color: "#34495e",
    marginBottom: 16
  },
  dataSummary: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  openButton: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    borderRadius: 8,
    textTransform: "none",
    fontWeight: 600,
    fontSize: "18px",
    padding: "16px 32px",
    width: "100%",
    "&:hover": {
      background: "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)"
    }
  }
})); 