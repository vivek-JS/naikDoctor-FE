import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  Typography,
  Box,
  IconButton,
  Chip,
  Divider,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Card,
  CardContent,
  Alert,
  Snackbar
} from "@mui/material";
import { makeStyles } from "tss-react/mui";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { 
  Add as AddIcon, 
  Delete as DeleteIcon, 
  Edit as EditIcon, 
  Save as SaveIcon,
  Favorite as FavoriteIcon,
  LocalHospital as LocalHospitalIcon,
  MonitorHeart as MonitorHeartIcon,
  Timeline as TimelineIcon,
  FavoriteBorder as FavoriteBorderIcon,
  LocalFireDepartment as LocalFireDepartmentIcon,
  Height as HeightIcon,
  Thermostat as ThermostatIcon,
  Speed as SpeedIcon,
  Bloodtype as BloodtypeIcon
} from "@mui/icons-material";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  ComposedChart,
  Area,
  AreaChart
} from 'recharts';
import CrossIcon from "assets/icons/cross-icon.svg";
import Slide from "@mui/material/Slide";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const PatientHealthDataModal = ({ 
  open, 
  handleClose, 
  patientData, 
  onSave,
  patientId,
  isViewMode = false
}) => {
  const { classes } = useStyles();

  // Helper function to safely parse dates
  const parseDate = (dateValue) => {
    if (!dateValue) return new Date();
    try {
      const parsed = new Date(dateValue);
      return isNaN(parsed.getTime()) ? new Date() : parsed;
    } catch (error) {
      console.warn('Invalid date value:', dateValue, error);
      return new Date();
    }
  };

  // Helper function to validate and format dates for display
  const formatDateForDisplay = (dateValue) => {
    const parsed = parseDate(dateValue);
    return parsed;
  };

  // Helper function to get icon for each vital sign type
  const getVitalSignIcon = (type) => {
    switch (type) {
      case 'bloodPressure':
        return <BloodtypeIcon className={classes.vitalSignIcon} />;
      case 'bloodSugar':
        return <LocalFireDepartmentIcon className={classes.vitalSignIcon} />;
      case 'weight':
        return <FavoriteIcon className={classes.vitalSignIcon} />;
      case 'height':
        return <HeightIcon className={classes.vitalSignIcon} />;
      case 'temperature':
        return <ThermostatIcon className={classes.vitalSignIcon} />;
      case 'pulse':
        return <SpeedIcon className={classes.vitalSignIcon} />;
      default:
        return <MonitorHeartIcon className={classes.vitalSignIcon} />;
    }
  };

  // Helper function to get icon color for each vital sign type
  const getVitalSignIconColor = (type) => {
    switch (type) {
      case 'bloodPressure':
        return '#e74c3c'; // Red for blood pressure
      case 'bloodSugar':
        return '#f39c12'; // Orange for blood sugar
      case 'weight':
        return '#e67e22'; // Dark orange for weight
      case 'height':
        return '#27ae60'; // Green for height
      case 'temperature':
        return '#e74c3c'; // Red for temperature
      case 'pulse':
        return '#9b59b6'; // Purple for pulse
      default:
        return '#3498db'; // Blue for default
    }
  };

  // Function to scroll to specific vital sign section
  const scrollToSection = (vitalType) => {
    const element = document.getElementById(`vital-sign-${vitalType}`);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  };

  // Function to scroll to specific medical history record
  const scrollToMedicalRecord = (index) => {
    const element = document.getElementById(`medical-record-${index}`);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  };

  // Function to prepare chart data for vital signs
  const prepareChartData = (vitalType) => {
    if (!vitalSigns[vitalType] || vitalSigns[vitalType].length === 0) return [];
    
    return vitalSigns[vitalType]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((entry, index) => {
        const date = new Date(entry.date);
        const formattedDate = `${date.getDate()}/${date.getMonth() + 1}`;
        
        switch (vitalType) {
          case 'bloodPressure':
            return {
              date: formattedDate,
              systolic: entry.systolic,
              diastolic: entry.diastolic,
              notes: entry.notes
            };
          case 'bloodSugar':
            return {
              date: formattedDate,
              fasting: entry.fasting,
              postPrandial: entry.postPrandial,
              random: entry.random,
              hba1c: entry.hba1c,
              notes: entry.notes
            };
          default:
            return {
              date: formattedDate,
              value: entry.value,
              unit: entry.unit,
              notes: entry.notes
            };
        }
      });
  };

  // Function to render appropriate chart for each vital sign type
  const renderVitalSignChart = (vitalType) => {
    const chartData = prepareChartData(vitalType);
    if (chartData.length === 0) return null;

    switch (vitalType) {
      case 'bloodPressure':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="systolic" stroke="#e74c3c" strokeWidth={2} name="Systolic" />
              <Line type="monotone" dataKey="diastolic" stroke="#3498db" strokeWidth={2} name="Diastolic" />
            </ComposedChart>
          </ResponsiveContainer>
        );
      
      case 'bloodSugar':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="fasting" stroke="#27ae60" strokeWidth={2} name="Fasting" />
              <Line type="monotone" dataKey="postPrandial" stroke="#f39c12" strokeWidth={2} name="Post-Prandial" />
              <Line type="monotone" dataKey="random" stroke="#9b59b6" strokeWidth={2} name="Random" />
              <Line type="monotone" dataKey="hba1c" stroke="#e67e22" strokeWidth={2} name="HbA1c" />
            </ComposedChart>
          </ResponsiveContainer>
        );
      
      case 'weight':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="value" stroke="#e67e22" fill="#e67e22" fillOpacity={0.3} name="Weight (kg)" />
            </AreaChart>
          </ResponsiveContainer>
        );
      
      case 'temperature':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#e74c3c" strokeWidth={2} name="Temperature (°F)" />
            </LineChart>
          </ResponsiveContainer>
        );
      
      case 'pulse':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#9b59b6" name="Pulse (bpm)" />
            </BarChart>
          </ResponsiveContainer>
        );
      
      default:
        return (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#3498db" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };
  const [activeTab, setActiveTab] = useState(0);
  const [vitalSigns, setVitalSigns] = useState({
    bloodPressure: [],
    bloodSugar: [],
    weight: [],
    height: [],
    temperature: [],
    pulse: []
  });
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    if (patientData) {
      console.log('Loading patient data:', patientData);
      
      try {
        // Parse dates for vital signs
        const parsedVitalSigns = {};
        Object.keys(patientData.vitalSigns || {}).forEach(type => {
          parsedVitalSigns[type] = (patientData.vitalSigns[type] || []).map(entry => {
            const parsedDate = parseDate(entry.date);
            console.log(`Parsing date for ${type}:`, entry.date, '->', parsedDate);
            return {
              ...entry,
              date: parsedDate
            };
          });
        });

        // Parse dates for medical history
        const parsedMedicalHistory = (patientData.medicalHistory || []).map(entry => {
          const parsedDate = parseDate(entry.date);
          const parsedFollowUp = entry.followUpDate ? parseDate(entry.followUpDate) : null;
          console.log('Parsing medical history date:', entry.date, '->', parsedDate);
          console.log('Parsing follow-up date:', entry.followUpDate, '->', parsedFollowUp);
          return {
            ...entry,
            date: parsedDate,
            followUpDate: parsedFollowUp
          };
        });

        console.log('Parsed vital signs:', parsedVitalSigns);
        console.log('Parsed medical history:', parsedMedicalHistory);

        setVitalSigns(parsedVitalSigns);
        setMedicalHistory(parsedMedicalHistory);
      } catch (error) {
        console.error('Error parsing patient data:', error);
        // Set default empty state if parsing fails
        setVitalSigns({
          bloodPressure: [],
          bloodSugar: [],
          weight: [],
          height: [],
          temperature: [],
          pulse: []
        });
        setMedicalHistory([]);
      }
    }
  }, [patientData]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const addVitalSign = (type) => {
    const newEntry = {
      date: new Date(),
      notes: "",
      ...getDefaultValues(type)
    };

    // Ensure the date is valid
    if (!(newEntry.date instanceof Date) || isNaN(newEntry.date.getTime())) {
      newEntry.date = new Date();
    }

    setVitalSigns(prev => ({
      ...prev,
      [type]: [...(prev[type] || []), newEntry]
    }));
  };

  const getDefaultValues = (type) => {
    switch (type) {
      case "bloodPressure":
        return { systolic: "", diastolic: "" };
      case "bloodSugar":
        return { fasting: "", postPrandial: "", random: "", hba1c: "" };
      case "weight":
        return { value: "", unit: "kg" };
      case "height":
        return { value: "", unit: "cm" };
      case "temperature":
        return { value: "", unit: "°F" };
      case "pulse":
        return { value: "", unit: "bpm" };
      default:
        return {};
    }
  };

  const updateVitalSign = (type, index, field, value) => {
    setVitalSigns(prev => ({
      ...prev,
      [type]: prev[type].map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const deleteVitalSign = (type, index) => {
    if (isViewMode) return;
    setVitalSigns(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }));
  };

  const addMedicalHistory = () => {
    const newEntry = {
      date: new Date(),
      diagnosis: "",
      symptoms: [""],
      treatment: "",
      medications: [{ name: "", dosage: "", duration: "", instructions: "" }],
      doctorNotes: "",
      followUpDate: null,
      isActive: true
    };

    // Ensure the date is valid
    if (!(newEntry.date instanceof Date) || isNaN(newEntry.date.getTime())) {
      newEntry.date = new Date();
    }

    setMedicalHistory(prev => [...prev, newEntry]);
  };

  const updateMedicalHistory = (index, field, value) => {
    setMedicalHistory(prev => 
      prev.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addSymptom = (index) => {
    setMedicalHistory(prev => 
      prev.map((item, i) => 
        i === index ? { ...item, symptoms: [...item.symptoms, ""] } : item
      )
    );
  };

  const updateSymptom = (historyIndex, symptomIndex, value) => {
    setMedicalHistory(prev => 
      prev.map((item, i) => 
        i === historyIndex ? {
          ...item,
          symptoms: item.symptoms.map((symptom, j) => 
            j === symptomIndex ? value : symptom
          )
        } : item
      )
    );
  };

  const removeSymptom = (historyIndex, symptomIndex) => {
    setMedicalHistory(prev => 
      prev.map((item, i) => 
        i === historyIndex ? {
          ...item,
          symptoms: item.symptoms.filter((_, j) => j !== symptomIndex)
        } : item
      )
    );
  };

  const addMedication = (index) => {
    setMedicalHistory(prev => 
      prev.map((item, i) => 
        i === index ? {
          ...item,
          medications: [...item.medications, { name: "", dosage: "", duration: "", instructions: "" }]
        } : item
      )
    );
  };

  const updateMedication = (historyIndex, medIndex, field, value) => {
    setMedicalHistory(prev => 
      prev.map((item, i) => 
        i === historyIndex ? {
          ...item,
          medications: item.medications.map((med, j) => 
            j === medIndex ? { ...med, [field]: value } : med
          )
        } : item
      )
    );
  };

  const removeMedication = (historyIndex, medIndex) => {
    setMedicalHistory(prev => 
      prev.map((item, i) => 
        i === historyIndex ? {
          ...item,
          medications: item.medications.filter((_, j) => j !== medIndex)
        } : item
      )
    );
  };

  const deleteMedicalHistory = (index) => {
    if (isViewMode) return;
    setMedicalHistory(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    // Convert Date objects to ISO strings for backend
    const prepareDataForBackend = (data) => {
      const prepared = { ...data };
      
      // Convert vital signs dates
      Object.keys(prepared.vitalSigns).forEach(type => {
        prepared.vitalSigns[type] = prepared.vitalSigns[type].map(entry => ({
          ...entry,
          date: entry.date instanceof Date ? entry.date.toISOString() : entry.date
        }));
      });
      
      // Convert medical history dates
      prepared.medicalHistory = prepared.medicalHistory.map(entry => ({
        ...entry,
        date: entry.date instanceof Date ? entry.date.toISOString() : entry.date,
        followUpDate: entry.followUpDate instanceof Date ? entry.followUpDate.toISOString() : entry.followUpDate
      }));
      
      return prepared;
    };

    const dataToSave = prepareDataForBackend({
      vitalSigns,
      medicalHistory
    });
    
    if (onSave) {
      onSave(dataToSave);
    }
    
    setSnackbar({
      open: true,
      message: "Patient health data saved successfully!",
      severity: "success"
    });
    
    setTimeout(() => {
      handleClose();
    }, 1500);
  };

  const renderVitalSignsTab = () => (
    <Box className={classes.tabContent}>
      <Box className={classes.sectionTitleContainer}>
        <MonitorHeartIcon className={classes.sectionIcon} />
        <Typography variant="h6" className={classes.sectionTitle}>
          Vital Signs Tracking
        </Typography>
      </Box>
      
      {/* Navigation Bar */}
      <Box className={classes.navigationBar}>
        {Object.keys(vitalSigns).map((vitalType) => (
          <Button
            key={vitalType}
            variant="outlined"
            size="small"
            startIcon={getVitalSignIcon(vitalType)}
            onClick={() => scrollToSection(vitalType)}
            className={classes.navButton}
            style={{ 
              borderColor: getVitalSignIconColor(vitalType),
              color: getVitalSignIconColor(vitalType)
            }}
          >
            {vitalType.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
            {vitalSigns[vitalType]?.length > 0 && (
              <span className={classes.entryCount}>
                ({vitalSigns[vitalType].length})
              </span>
            )}
          </Button>
        ))}
      </Box>
      
              {Object.entries(vitalSigns).map(([type, entries]) => (
          <Card key={type} id={`vital-sign-${type}`} className={classes.vitalSignCard}>
          <CardContent>
            <Box className={classes.vitalSignHeader}>
              <Box className={classes.vitalSignTitleContainer}>
                {getVitalSignIcon(type)}
                <Typography variant="h6" className={classes.vitalSignTitle}>
                  {type.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Typography>
              </Box>
              {!isViewMode && (
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => addVitalSign(type)}
                  className={classes.addButton}
                >
                  Add Entry
                </Button>
              )}
            </Box>
            
            {entries.map((entry, index) => (
              <Box key={index} className={classes.vitalSignEntry}>
                <Grid container spacing={1.5} alignItems="center">
                  <Grid item xs={12} sm={2.5}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Date"
                        value={entry.date && entry.date instanceof Date ? entry.date : new Date()}
                        onChange={(newDate) => updateVitalSign(type, index, 'date', newDate)}
                        slotProps={{ textField: { size: "small", fullWidth: true } }}
                      />
                    </LocalizationProvider>
                  </Grid>
                  
                  {type === 'bloodPressure' && (
                    <>
                      <Grid item xs={6} sm={1.8}>
                        <TextField
                          label="Systolic"
                          type="number"
                          size="small"
                          value={entry.systolic}
                          onChange={(e) => updateVitalSign(type, index, 'systolic', e.target.value)}
                          InputProps={{ endAdornment: <InputAdornment position="end">mmHg</InputAdornment> }}
                          disabled={isViewMode}
                        />
                      </Grid>
                      <Grid item xs={6} sm={1.8}>
                        <TextField
                          label="Diastolic"
                          type="number"
                          size="small"
                          value={entry.diastolic}
                          onChange={(e) => updateVitalSign(type, index, 'diastolic', e.target.value)}
                          InputProps={{ endAdornment: <InputAdornment position="end">mmHg</InputAdornment> }}
                          disabled={isViewMode}
                        />
                      </Grid>
                    </>
                  )}
                  
                  {type === 'bloodSugar' && (
                    <>
                      <Grid item xs={6} sm={1.5}>
                        <TextField
                          label="Fasting"
                          type="number"
                          size="small"
                          value={entry.fasting}
                          onChange={(e) => updateVitalSign(type, index, 'fasting', e.target.value)}
                          InputProps={{ endAdornment: <InputAdornment position="end">mg/dL</InputAdornment> }}
                        />
                      </Grid>
                      <Grid item xs={6} sm={1.5}>
                        <TextField
                          label="PP"
                          type="number"
                          size="small"
                          value={entry.postPrandial}
                          onChange={(e) => updateVitalSign(type, index, 'postPrandial', e.target.value)}
                          InputProps={{ endAdornment: <InputAdornment position="end">mg/dL</InputAdornment> }}
                        />
                      </Grid>
                      <Grid item xs={6} sm={1.5}>
                        <TextField
                          label="HbA1c"
                          type="number"
                          size="small"
                          value={entry.hba1c}
                          onChange={(e) => updateVitalSign(type, index, 'hba1c', e.target.value)}
                          InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                        />
                      </Grid>
                    </>
                  )}
                  
                  {(type === 'weight' || type === 'height' || type === 'temperature' || type === 'pulse') && (
                    <Grid item xs={6} sm={2.5}>
                      <TextField
                        label="Value"
                        type="number"
                        size="small"
                        value={entry.value}
                        onChange={(e) => updateVitalSign(type, index, 'value', e.target.value)}
                        InputProps={{ endAdornment: <InputAdornment position="end">{entry.unit}</InputAdornment> }}
                      />
                    </Grid>
                  )}
                  
                  <Grid item xs={12} sm={3}>
                    <TextField
                      label="Notes"
                      size="small"
                      value={entry.notes}
                      onChange={(e) => updateVitalSign(type, index, 'notes', e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  
                  {!isViewMode && (
                    <Grid item xs={12} sm={1}>
                      <IconButton
                        color="error"
                        onClick={() => deleteVitalSign(type, index)}
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Grid>
                  )}
                </Grid>
              </Box>
            ))}
            
            {/* Summary Statistics - Only show in view mode when there are multiple entries */}
            {isViewMode && entries.length > 1 && (
              <Box className={classes.summarySection}>
                <Typography variant="subtitle2" className={classes.summaryTitle}>
                  📈 Summary Statistics
                </Typography>
                <Grid container spacing={2}>
                  {type === 'bloodPressure' && (
                    <>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Latest Systolic</Typography>
                          <Typography variant="h6" color="primary">
                            {entries[entries.length - 1]?.systolic || 'N/A'} mmHg
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Latest Diastolic</Typography>
                          <Typography variant="h6" color="primary">
                            {entries[entries.length - 1]?.diastolic || 'N/A'} mmHg
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Avg Systolic</Typography>
                          <Typography variant="h6" color="secondary">
                            {Math.round(entries.reduce((sum, entry) => sum + Number(entry.systolic), 0) / entries.length)} mmHg
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Avg Diastolic</Typography>
                          <Typography variant="h6" color="secondary">
                            {Math.round(entries.reduce((sum, entry) => sum + Number(entry.diastolic), 0) / entries.length)} mmHg
                          </Typography>
                        </Box>
                      </Grid>
                    </>
                  )}
                  
                  {type === 'bloodSugar' && (
                    <>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Latest Fasting</Typography>
                          <Typography variant="h6" color="primary">
                            {entries[entries.length - 1]?.fasting || 'N/A'} mg/dL
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Latest PP</Typography>
                          <Typography variant="h6" color="primary">
                            {entries[entries.length - 1]?.postPrandial || 'N/A'} mg/dL
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Latest HbA1c</Typography>
                          <Typography variant="h6" color="primary">
                            {entries[entries.length - 1]?.hba1c || 'N/A'} %
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Avg Fasting</Typography>
                          <Typography variant="h6" color="secondary">
                            {Math.round(entries.reduce((sum, entry) => sum + Number(entry.fasting), 0) / entries.length)} mg/dL
                          </Typography>
                        </Box>
                      </Grid>
                    </>
                  )}
                  
                  {(type === 'weight' || type === 'height' || type === 'temperature' || type === 'pulse') && (
                    <>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Latest Value</Typography>
                          <Typography variant="h6" color="primary">
                            {entries[entries.length - 1]?.value || 'N/A'} {entries[entries.length - 1]?.unit || ''}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Average</Typography>
                          <Typography variant="h6" color="secondary">
                            {Math.round(entries.reduce((sum, entry) => sum + Number(entry.value), 0) / entries.length * 10) / 10} {entries[0]?.unit || ''}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Min Value</Typography>
                          <Typography variant="h6" color="error">
                            {Math.min.apply(null, entries.map(entry => Number(entry.value)))} {entries[0]?.unit || ''}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box className={classes.statCard}>
                          <Typography variant="caption" color="textSecondary">Max Value</Typography>
                          <Typography variant="h6" color="error">
                            {Math.max.apply(null, entries.map(entry => Number(entry.value)))} {entries[0]?.unit || ''}
                          </Typography>
                        </Box>
                      </Grid>
                    </>
                  )}
                </Grid>
              </Box>
            )}
            
            {/* Chart Section - Only show in view mode when there are multiple entries */}
            {isViewMode && entries.length > 1 && (
              <Box className={classes.chartSection}>
                <Typography variant="subtitle2" className={classes.chartTitle}>
                  📊 Trend Chart
                </Typography>
                {renderVitalSignChart(type)}
              </Box>
            )}
            
            {entries.length === 0 && (
              <Typography variant="body2" color="textSecondary" className={classes.emptyState}>
                No entries yet. Click "Add Entry" to start tracking.
              </Typography>
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );

  const renderMedicalHistoryTab = () => (
    <Box className={classes.tabContent}>
      <Box className={classes.medicalHistoryHeader}>
        <Box className={classes.sectionTitleContainer}>
          <LocalHospitalIcon className={classes.sectionIcon} />
          <Typography variant="h6" className={classes.sectionTitle}>
            Medical History
          </Typography>
        </Box>
        {!isViewMode && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={addMedicalHistory}
            className={classes.addButton}
          >
            Add Medical Record
          </Button>
        )}
      </Box>
      
      {/* Medical History Navigation */}
      {medicalHistory.length > 0 && (
        <Box className={classes.medicalHistoryNav}>
          {medicalHistory.map((record, index) => (
            <Button
              key={index}
              variant="outlined"
              size="small"
              startIcon={<TimelineIcon />}
              onClick={() => scrollToMedicalRecord(index)}
              className={classes.medicalHistoryNavButton}
              style={{
                borderColor: record.isActive ? "#f39c12" : "#27ae60",
                color: record.isActive ? "#f39c12" : "#27ae60"
              }}
            >
              Record #{index + 1} {record.isActive ? "(Active)" : "(Resolved)"}
            </Button>
          ))}
        </Box>
      )}
      
              {medicalHistory.map((record, index) => (
          <Card key={index} id={`medical-record-${index}`} className={classes.medicalHistoryCard}>
          <CardContent>
            <Box className={classes.recordHeader}>
              <Box className={classes.recordTitleContainer}>
                <TimelineIcon className={classes.recordIcon} />
                <Typography variant="h6" className={classes.recordTitle}>
                  Medical Record #{index + 1}
                </Typography>
              </Box>
              <Box>
                <Chip
                  label={record.isActive ? "Active" : "Resolved"}
                  color={record.isActive ? "warning" : "success"}
                  size="small"
                />
                {!isViewMode && (
                  <IconButton
                    color="error"
                    onClick={() => deleteMedicalHistory(index)}
                    size="small"
                    className={classes.deleteButton}
                  >
                    <DeleteIcon />
                  </IconButton>
                )}
              </Box>
            </Box>
            
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Date of Visit"
                    value={record.date && record.date instanceof Date ? record.date : new Date()}
                    onChange={(newDate) => updateMedicalHistory(index, 'date', newDate)}
                    slotProps={{ textField: { size: "small", fullWidth: true } }}
                  />
                </LocalizationProvider>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Diagnosis"
                  value={record.diagnosis}
                  onChange={(e) => updateMedicalHistory(index, 'diagnosis', e.target.value)}
                  size="small"
                  fullWidth
                />
              </Grid>
              
              <Grid item xs={12}>
                <Box className={classes.symptomsSection}>
                  <Typography variant="subtitle2" className={classes.subsectionTitle}>
                    Symptoms
                  </Typography>
                  {record.symptoms.map((symptom, symptomIndex) => (
                    <Box key={symptomIndex} className={classes.symptomRow}>
                      <TextField
                        label={`Symptom ${symptomIndex + 1}`}
                        value={symptom}
                        onChange={(e) => updateSymptom(index, symptomIndex, e.target.value)}
                        size="small"
                        className={classes.symptomInput}
                      />
                      {record.symptoms.length > 1 && (
                        <IconButton
                          color="error"
                          onClick={() => removeSymptom(index, symptomIndex)}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </Box>
                  ))}
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => addSymptom(index)}
                    className={classes.addSymptomButton}
                  >
                    Add Symptom
                  </Button>
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  label="Treatment"
                  value={record.treatment}
                  onChange={(e) => updateMedicalHistory(index, 'treatment', e.target.value)}
                  size="small"
                  multiline
                  rows={2}
                  fullWidth
                />
              </Grid>
              
              <Grid item xs={12}>
                <Box className={classes.medicationsSection}>
                  <Typography variant="subtitle2" className={classes.subsectionTitle}>
                    Medications
                  </Typography>
                  {record.medications.map((med, medIndex) => (
                    <Box key={medIndex} className={classes.medicationRow}>
                      <Grid container spacing={1.5}>
                        <Grid item xs={12} sm={3}>
                          <TextField
                            label="Medication Name"
                            value={med.name}
                            onChange={(e) => updateMedication(index, medIndex, 'name', e.target.value)}
                            size="small"
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={2}>
                          <TextField
                            label="Dosage"
                            value={med.dosage}
                            onChange={(e) => updateMedication(index, medIndex, 'dosage', e.target.value)}
                            size="small"
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={2}>
                          <TextField
                            label="Duration"
                            value={med.duration}
                            onChange={(e) => updateMedication(index, medIndex, 'duration', e.target.value)}
                            size="small"
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <TextField
                            label="Instructions"
                            value={med.instructions}
                            onChange={(e) => updateMedication(index, medIndex, 'instructions', e.target.value)}
                            size="small"
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={1}>
                          <IconButton
                            color="error"
                            onClick={() => removeMedication(index, medIndex)}
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Grid>
                      </Grid>
                    </Box>
                  ))}
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => addMedication(index)}
                    className={classes.addMedicationButton}
                  >
                    Add Medication
                  </Button>
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  label="Doctor Notes"
                  value={record.doctorNotes}
                  onChange={(e) => updateMedicalHistory(index, 'doctorNotes', e.target.value)}
                  size="small"
                  multiline
                  rows={3}
                  fullWidth
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Follow-up Date"
                    value={record.followUpDate && record.followUpDate instanceof Date ? record.followUpDate : null}
                    onChange={(newDate) => updateMedicalHistory(index, 'followUpDate', newDate)}
                    slotProps={{ textField: { size: "small", fullWidth: true } }}
                  />
                </LocalizationProvider>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={record.isActive}
                    onChange={(e) => updateMedicalHistory(index, 'isActive', e.target.value)}
                    label="Status"
                  >
                    <MenuItem value={true}>Active</MenuItem>
                    <MenuItem value={false}>Resolved</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ))}
      
      {medicalHistory.length === 0 && (
        <Box className={classes.emptyState}>
          <Typography variant="body2" color="textSecondary">
            No medical history records yet. Click "Add Medical Record" to start.
          </Typography>
        </Box>
      )}
    </Box>
  );

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ className: classes.dialogPaper }}
        TransitionComponent={Transition}
      >
        <DialogTitle className={classes.dialogTitle}>
          <Box className={classes.titleContainer}>
            <Typography variant="h5" className={classes.title}>
              Patient Health Data {isViewMode ? '(View Mode)' : '(Edit Mode)'}
            </Typography>
            <IconButton onClick={handleClose} className={classes.closeButton}>
              <img src={CrossIcon} alt="close" />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent className={classes.dialogContent}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            className={classes.tabs}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="Vital Signs" />
            <Tab label="Medical History" />
          </Tabs>
          
          <Divider className={classes.divider} />
          
          {activeTab === 0 && renderVitalSignsTab()}
          {activeTab === 1 && renderMedicalHistoryTab()}
        </DialogContent>
        
        <DialogActions className={classes.dialogActions}>
          <Button onClick={handleClose} className={classes.cancelButton}>
            {isViewMode ? 'Close' : 'Cancel'}
          </Button>
          {!isViewMode && (
            <Button
              onClick={handleSave}
              variant="contained"
              className={classes.saveButton}
              startIcon={<SaveIcon />}
            >
              Save Changes
            </Button>
          )}
        </DialogActions>
      </Dialog>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default PatientHealthDataModal;

const useStyles = makeStyles()(() => ({
  dialogPaper: {
    borderRadius: 20,
    maxHeight: "85vh",
    maxWidth: "1200px",
    width: "95vw"
  },
  dialogTitle: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    padding: "20px 28px",
    borderBottom: "1px solid rgba(255,255,255,0.1)"
  },
  titleContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%"
  },
  title: {
    fontWeight: 700,
    fontSize: "22px"
  },
  closeButton: {
    color: "white",
    "&:hover": {
      backgroundColor: "rgba(255, 255, 255, 0.1)"
    }
  },
  dialogContent: {
    padding: "20px 28px"
  },
  tabs: {
    marginBottom: 12,
    "& .MuiTab-root": {
      fontWeight: 600,
      fontSize: "15px",
      textTransform: "none",
      minHeight: "48px",
      padding: "12px 24px"
    }
  },
  divider: {
    marginBottom: 16
  },
  tabContent: {
    minHeight: "350px"
  },
  sectionTitleContainer: {
    display: "flex",
    alignItems: "center",
    marginBottom: 16,
    gap: "8px"
  },
  sectionIcon: {
    color: "#667eea",
    fontSize: "24px"
  },
  sectionTitle: {
    fontWeight: 600,
    marginBottom: 0,
    color: "#2c3e50",
    fontSize: "18px"
  },
  vitalSignCard: {
    marginBottom: 16,
    borderRadius: 10,
    boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
    border: "1px solid #f0f0f0"
  },
  vitalSignHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    padding: "0 4px"
  },
  vitalSignTitleContainer: {
    display: "flex",
    alignItems: "center",
    gap: "6px"
  },
  vitalSignIcon: {
    fontSize: "18px"
  },
  vitalSignTitle: {
    fontWeight: 600,
    color: "#34495e",
    fontSize: "16px"
  },
  navigationBar: {
    display: "flex",
    gap: "8px",
    marginBottom: "20px",
    padding: "12px",
    backgroundColor: "#f8f9fa",
    borderRadius: "8px",
    border: "1px solid #e9ecef",
    flexWrap: "wrap",
    justifyContent: "center"
  },
  navButton: {
    textTransform: "none",
    fontWeight: 600,
    fontSize: "12px",
    padding: "6px 12px",
    minHeight: "32px",
    borderRadius: "16px",
    transition: "all 0.2s ease",
    "&:hover": {
      transform: "translateY(-1px)",
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
    }
  },
  medicalHistoryNav: {
    display: "flex",
    gap: "8px",
    marginBottom: "20px",
    padding: "12px",
    backgroundColor: "#f8f9fa",
    borderRadius: "8px",
    border: "1px solid #e9ecef",
    flexWrap: "wrap",
    justifyContent: "center"
  },
  medicalHistoryNavButton: {
    textTransform: "none",
    fontWeight: 600,
    fontSize: "12px",
    padding: "6px 12px",
    minHeight: "32px",
    borderRadius: "16px",
    transition: "all 0.2s ease",
    "&:hover": {
      transform: "translateY(-1px)",
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
    }
  },
  entryCount: {
    marginLeft: "4px",
    fontSize: "10px",
    opacity: 0.8,
    fontWeight: 500
  },
  chartSection: {
    marginTop: "20px",
    padding: "16px",
    backgroundColor: "#f8f9fa",
    borderRadius: "8px",
    border: "1px solid #e9ecef"
  },
  chartTitle: {
    fontWeight: 600,
    color: "#2c3e50",
    marginBottom: "16px",
    textAlign: "center",
    fontSize: "14px"
  },
  summarySection: {
    marginTop: "20px",
    padding: "16px",
    backgroundColor: "#f0f8ff",
    borderRadius: "8px",
    border: "1px solid #d1ecf1"
  },
  summaryTitle: {
    fontWeight: 600,
    color: "#2c3e50",
    marginBottom: "16px",
    textAlign: "center",
    fontSize: "14px"
  },
  statCard: {
    padding: "12px",
    backgroundColor: "white",
    borderRadius: "6px",
    border: "1px solid #e9ecef",
    textAlign: "center",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
  },

  addButton: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    borderRadius: 6,
    textTransform: "none",
    fontWeight: 600,
    fontSize: "13px",
    padding: "6px 16px",
    minHeight: "32px",
    "&:hover": {
      background: "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)"
    }
  },
  vitalSignEntry: {
    padding: "12px",
    border: "1px solid #e8f0f8",
    borderRadius: 6,
    marginBottom: 8,
    backgroundColor: "#fafbfc",
    transition: "all 0.2s ease",
    "&:hover": {
      borderColor: "#667eea",
      backgroundColor: "#f8faff"
    }
  },
  emptyState: {
    textAlign: "center",
    padding: "32px 16px",
    color: "#7f8c8d"
  },
  medicalHistoryHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16
  },
  medicalHistoryCard: {
    marginBottom: 16,
    borderRadius: 10,
    boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
    border: "1px solid #f0f0f0"
  },
  recordHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16
  },
  recordTitleContainer: {
    display: "flex",
    alignItems: "center",
    gap: "6px"
  },
  recordIcon: {
    color: "#3498db",
    fontSize: "18px"
  },
  recordTitle: {
    fontWeight: 600,
    color: "#34495e",
    fontSize: "15px"
  },
  deleteButton: {
    marginLeft: 8
  },
  symptomsSection: {
    marginBottom: 16
  },
  subsectionTitle: {
    fontWeight: 600,
    marginBottom: 10,
    color: "#2c3e50",
    fontSize: "14px"
  },
  symptomRow: {
    display: "flex",
    alignItems: "center",
    marginBottom: 6
  },
  symptomInput: {
    flex: 1,
    marginRight: 8
  },
  addSymptomButton: {
    marginTop: 6,
    borderColor: "#3498db",
    color: "#3498db",
    fontSize: "12px",
    padding: "4px 12px",
    minHeight: "28px",
    "&:hover": {
      borderColor: "#2980b9",
      backgroundColor: "rgba(52, 152, 219, 0.04)"
    }
  },
  medicationsSection: {
    marginBottom: 16
  },
  medicationRow: {
    padding: "12px",
    border: "1px solid #e8f0f8",
    borderRadius: 6,
    marginBottom: 8,
    backgroundColor: "#fafbfc",
    transition: "all 0.2s ease",
    "&:hover": {
      borderColor: "#27ae60",
      backgroundColor: "#f8fffa"
    }
  },
  addMedicationButton: {
    marginTop: 6,
    borderColor: "#27ae60",
    color: "#27ae60",
    fontSize: "12px",
    padding: "4px 12px",
    minHeight: "28px",
    "&:hover": {
      borderColor: "#229954",
      backgroundColor: "rgba(39, 174, 96, 0.04)"
    }
  },
  dialogActions: {
    padding: "20px 28px",
    borderTop: "1px solid #e8f0f8"
  },
  cancelButton: {
    color: "#7f8c8d",
    fontWeight: 600,
    textTransform: "none",
    fontSize: "15px"
  },
  saveButton: {
    background: "linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)",
    color: "white",
    borderRadius: 8,
    textTransform: "none",
    fontWeight: 600,
    fontSize: "15px",
    padding: "10px 20px",
    "&:hover": {
      background: "linear-gradient(135deg, #229954 0%, #27ae60 100%)"
    }
  }
})); 