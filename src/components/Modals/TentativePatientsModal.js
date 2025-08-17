import React, { useState } from 'react'
import { makeStyles } from 'tss-react/mui'
import { API } from '../../network/config/endpoints'
import { NetworkManager } from '../../network/core'
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  IconButton, 
  Typography,
  Box,
  Chip,
  Divider,
  Popover,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Radio,
  RadioGroup,
  FormControlLabel
} from '@mui/material'
import { Close as CloseIcon, Schedule as ScheduleIcon, Person as PersonIcon } from '@mui/icons-material'

const useStyles = makeStyles()((theme) => ({
  dialog: {
    '& .MuiDialog-paper': {
      borderRadius: '16px',
      maxWidth: '800px',
      width: '100%',
      maxHeight: '90vh'
    }
  },
  header: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '24px 24px 16px 24px',
    position: 'relative'
  },
  closeButton: {
    position: 'absolute',
    right: '16px',
    top: '16px',
    color: 'white'
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    marginBottom: '8px'
  },
  subtitle: {
    fontSize: '14px',
    opacity: '0.9',
    fontWeight: '400',
    marginBottom: '16px'
  },
  refreshButton: {
    background: 'rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    '&:hover': {
      background: 'rgba(255, 255, 255, 0.3)',
      borderColor: 'rgba(255, 255, 255, 0.5)',
      transform: 'translateY(-1px)'
    }
  },
  content: {
    padding: '24px',
    paddingTop: '16px'
  },
  statsRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px',
    flexWrap: 'wrap'
  },
  statCard: {
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    color: 'white',
    padding: '8px 12px',
    borderRadius: '6px',
    minWidth: '80px',
    textAlign: 'center',
    boxShadow: '0 1px 4px rgba(59, 130, 246, 0.2)'
  },
  statNumber: {
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '2px'
  },
  statLabel: {
    fontSize: '10px',
    opacity: '0.9',
    fontWeight: '500'
  },
  statsRefreshButton: {
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: 'white',
    border: 'none',
    padding: '8px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    '&:hover': {
      background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
      transform: 'scale(1.05)'
    }
  },
  schedulingPopover: {
    '& .MuiPopover-paper': {
      borderRadius: '16px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      border: '1px solid #e2e8f0',
      maxWidth: '90vw',
      maxHeight: '80vh'
    }
  },
  popoverContent: {
    padding: '24px',
    minWidth: '350px',
    maxWidth: '450px'
  },
  popoverHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid #e2e8f0'
  },
  popoverTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#111827'
  },
  patientSummary: {
    background: '#f8fafc',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px'
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '16px',
    color: '#374151'
  },
  sectionIcon: {
    marginRight: '8px',
    fontSize: '20px',
    color: '#6b7280'
  },
  doctorList: {
    marginBottom: '20px',
    maxHeight: '200px',
    overflowY: 'auto',
    padding: '8px',
    background: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0'
  },
  doctorItem: {
    marginBottom: '12px',
    padding: '8px 12px',
    borderRadius: '6px',
    transition: 'all 0.2s ease',
    '&:hover': {
      background: '#f1f5f9'
    },
    '& .MuiFormControlLabel-label': {
      fontSize: '14px',
      fontWeight: '500'
    }
  },
  doctorLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  doctorColorDot: {
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
  },
  noDoctors: {
    textAlign: 'center',
    padding: '20px',
    color: '#6b7280',
    background: '#f9fafb',
    borderRadius: '8px',
    border: '1px dashed #d1d5db'
  },
  debugInfo: {
    background: '#fef3c7',
    padding: '8px 12px',
    borderRadius: '6px',
    marginBottom: '16px',
    border: '1px solid #f59e0b'
  },
  continueButton: {
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    color: 'white',
    fontWeight: '600',
    padding: '10px 20px',
    '&:hover': {
      background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)'
    }
  },
  timeSelection: {
    marginTop: '16px'
  },
  timeSlots: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px',
    marginBottom: '20px',
    maxHeight: '250px',
    overflowY: 'auto',
    padding: '8px',
    background: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0'
  },
  timeSlot: {
    fontSize: '13px',
    padding: '10px 8px',
    minHeight: '36px',
    fontWeight: '500',
    borderColor: '#d1d5db',
    color: '#374151',
    transition: 'all 0.2s ease',
    '&:hover': {
      background: '#3b82f6',
      color: 'white',
      borderColor: '#3b82f6',
      transform: 'translateY(-1px)',
      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
    }
  },
  backButton: {
    borderColor: '#6b7280',
    color: '#6b7280',
    '&:hover': {
      borderColor: '#374151',
      background: '#f9fafb'
    }
  },
  patientCard: {
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    position: 'relative',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 25px rgba(0,0,0,0.12)',
      borderColor: '#cbd5e1'
    }
  },
  patientCardWithDoctor: {
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    position: 'relative',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 25px rgba(0,0,0,0.12)',
      borderColor: '#cbd5e1'
    },
    borderLeft: '4px solid #10b981' // Default green border for assigned doctor
  },
  patientCardScheduled: {
    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    position: 'relative',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    '&:hover': {
      transform: 'none',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
    },
    borderLeft: '4px solid #22c55e' // Green border for scheduled
  },
  appointmentNumber: {
    position: 'absolute',
    top: '6px',
    left: '6px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontSize: '11px',
    fontWeight: '700',
    padding: '3px 6px',
    borderRadius: '10px',
    minWidth: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)',
    zIndex: 1
  },
  doctorColor: {
    position: 'absolute',
    top: '6px',
    right: '6px',
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
    zIndex: 1
  },
  patientHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '8px',
    paddingRight: '20px',
    paddingLeft: '50px'
  },

  patientInfo: {
    flex: 1
  },
  patientName: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '0'
  },
  patientNameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px'
  },
  statusChip: {
    fontSize: '10px',
    height: '20px'
  },
  patientDetailsInline: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '16px',
    alignItems: 'center',
    marginTop: '4px'
  },
  detailText: {
    fontSize: '13px',
    color: '#6b7280',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontWeight: '500'
  },

  noPatients: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#9ca3af'
  },
  noPatientsIcon: {
    fontSize: '64px',
    marginBottom: '20px',
    opacity: '0.6'
  },
  noPatientsText: {
    fontSize: '18px',
    marginBottom: '8px',
    color: '#6b7280'
  },
  noPatientsSubtext: {
    fontSize: '14px',
    color: '#9ca3af'
  },
  searchContainer: {
    marginBottom: '20px',
    position: 'relative'
  },
  searchInput: {
    width: '100%',
    padding: '10px 16px',
    paddingRight: '40px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.2s ease',
    '&:focus': {
      borderColor: '#3b82f6',
      boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)'
    }
  },
  clearSearchButton: {
    position: 'absolute',
    right: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '4px',
    color: '#9ca3af',
    fontSize: '16px',
    '&:hover': {
      backgroundColor: '#f3f4f6',
      color: '#6b7280'
    }
  }
}))

const TentativePatientsModal = ({ 
  open, 
  onClose, 
  tentativePatientList = [], 
  doctors = [],
  onRefresh
}) => {
  const { classes } = useStyles()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCard, setSelectedCard] = useState(null)
  const [anchorEl, setAnchorEl] = useState(null)
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [showTimings, setShowTimings] = useState(false)
  const [availableSlots, setAvailableSlots] = useState([])
  const [isLoadingSlots, setIsLoadingSlots] = useState(false)
  const [isCreatingAppointment, setIsCreatingAppointment] = useState(false)
  
  // Find doctor color for assigned doctor
  const getDoctorColor = (assignedDoctor) => {
    if (!assignedDoctor) return '#10b981' // Default green
    const doctor = doctors.find(d => d._id === assignedDoctor)
    return doctor?.details?.color || doctor?.color || '#10b981'
  }
  
  // Fetch real-time available time slots for selected doctor
  const fetchAvailableTimeSlots = async (doctorId, date) => {
    setIsLoadingSlots(true)
    try {
      // Get hospital ID from context or props
      const hospitalId = localStorage.getItem('hospitalId') || '689f3549dad7b47687bbc712'
      
      // Debug: Log the parameters being sent
      console.log('🔍 fetchAvailableTimeSlots - Parameters:', { date, doctorId, hospitalId })
      console.log('🔍 fetchAvailableTimeSlots - Parameter types:', { 
        dateType: typeof date, 
        doctorIdType: typeof doctorId, 
        hospitalIdType: typeof hospitalId 
      })
      console.log('🔍 fetchAvailableTimeSlots - Parameter values:', { 
        dateValue: date, 
        doctorIdValue: doctorId, 
        hospitalIdValue: hospitalId 
      })
      
      // Validate parameters before making the request
      if (!date || !doctorId || !hospitalId) {
        console.error('❌ Missing required parameters:', { date, doctorId, hospitalId })
        throw new Error('Missing required parameters: date, doctorId, or hospitalId')
      }
      
      // Use NetworkManager with proper API endpoint
      const instance = NetworkManager(API.APPOINTMENT_SLOTS.GET_AVAILABLE_TIME_SLOTS)
      
      // Debug: Log the NetworkManager instance
      console.log('🔍 fetchAvailableTimeSlots - NetworkManager instance:', instance)
      console.log('🔍 fetchAvailableTimeSlots - API endpoint:', API.APPOINTMENT_SLOTS.GET_AVAILABLE_TIME_SLOTS)
      
      const response = await instance.request({}, {
        date: date,
        doctorId: doctorId,
        hospitalId: hospitalId
      })
      
      // Debug: Log the response
      console.log('🔍 fetchAvailableTimeSlots - Response:', response)
      
      if (response.success) {
        if (response.data && response.data.timeSlots) {
          setAvailableSlots(response.data.timeSlots)
        } else {
          console.error('Invalid response format:', response)
          // Fallback to generated slots
          setAvailableSlots(generateTimeSlots())
        }
      } else {
        console.error('Failed to fetch time slots:', response.message)
        // Fallback to generated slots
        setAvailableSlots(generateTimeSlots())
      }
    } catch (error) {
      console.error('Error fetching time slots:', error)
      // Fallback to generated slots
      setAvailableSlots(generateTimeSlots())
    } finally {
      setIsLoadingSlots(false)
    }
  }

  // Generate fallback time slots (every 15 minutes from 8 AM to 8 PM)
  const generateTimeSlots = () => {
    const slots = []
    
    // Generate slots from 8 AM to 8 PM
    for (let hour = 8; hour < 20; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const time = new Date()
        time.setHours(hour, minute, 0, 0)
        
        slots.push({
          time: time,
          display: time.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            hour12: true 
          }),
          value: time.toISOString(),
          isAvailable: true
        })
      }
    }
    
    return slots
  }
  
  // Auto-refresh when modal opens
  React.useEffect(() => {
    if (open && onRefresh) {
      onRefresh()
    }
  }, [open, onRefresh])
  
  // Validate doctors data structure
  React.useEffect(() => {
    if (doctors && doctors.length > 0) {
      console.log('Doctors data structure:', doctors[0])
      // Check if doctors have the expected structure
      const hasValidStructure = doctors.every(doctor => 
        doctor._id && (doctor.details?.doctorName || doctor.email)
      )
      if (!hasValidStructure) {
        console.warn('Some doctors may not have the expected data structure')
      }
    }
  }, [doctors])

  // Mark tentative appointment as scheduled
  const markTentativeAppointmentAsScheduled = async (tentativeAppointmentId, appointmentId, hospitalId) => {
    try {
      // Debug: Log the parameters being sent
      console.log('🔍 markTentativeAppointmentAsScheduled - Parameters:', {
        tentativeAppointmentId,
        appointmentId,
        hospitalId
      })
      
      // Use NetworkManager with proper API endpoint
      const instance = NetworkManager(API.TENTATIVE_PATIENT.MARK_AS_SCHEDULED)
      
      const response = await instance.request({
        hospitalId: hospitalId,
        tentativeAppointmentId: tentativeAppointmentId,
        appointmentId: appointmentId
      })
      
      if (response.success) {
        console.log('Tentative appointment marked as scheduled:', response)
      } else {
        console.error('Failed to mark tentative appointment as scheduled:', response.message)
      }
    } catch (error) {
      console.error('Error marking tentative appointment as scheduled:', error)
    }
  }
  
  // Handle card click to open popover
  const handleCardClick = (event, item) => {
    console.log('Card clicked:', item)
    console.log('Available doctors:', doctors)
    console.log('Current assigned doctor:', item.assignedDoctor)
    
    setSelectedCard(item)
    setSelectedDoctor(item.assignedDoctor || '')
    setAnchorEl(event.currentTarget)
    setShowTimings(false)
  }
  
  // Handle popover close
  const handlePopoverClose = () => {
    setAnchorEl(null)
    setSelectedCard(null)
    setSelectedDoctor('')
    setShowTimings(false)
  }
  
  // Handle doctor selection
  const handleDoctorSelect = (doctorId) => {
    setSelectedDoctor(doctorId)
  }
  
  // Handle continue to show timings
  const handleContinue = () => {
    if (selectedDoctor) {
      setShowTimings(true)
      // Fetch real-time available slots for the selected doctor and date
      const appointmentDate = selectedCard?.date || new Date().toISOString().split('T')[0]
      
      // Debug: Log the selected card and date
      console.log('🔍 handleContinue - selectedCard:', selectedCard)
      console.log('🔍 handleContinue - appointmentDate:', appointmentDate)
      
      fetchAvailableTimeSlots(selectedDoctor, appointmentDate)
    } else {
      alert('Please select a doctor first')
    }
  }
  
  // Handle time slot selection and schedule appointment
  const handleScheduleAppointment = async (timeSlot) => {
    if (isCreatingAppointment) return // Prevent multiple clicks
    
    setIsCreatingAppointment(true)
    try {
      // Get the selected date from the tentative appointment
      const appointmentDate = selectedCard.date || new Date().toISOString().split('T')[0]
      
      // Get hospital ID from context or props
      const hospitalId = localStorage.getItem('hospitalId') || '689f3549dad7b47687bbc712'
      
      // Create the appointment
      const appointmentData = {
        hospitalId: hospitalId,
        date: appointmentDate,
        appointmentTime: timeSlot.time, // Use the time string (HH:MM format)
        patientId: selectedCard.patient._id,
        doctorId: selectedDoctor,
        tentativeAppointmentNumber: selectedCard.serialNumber || 1,
        chiefComplaint: 'Tentative appointment converted'
      }
      
      console.log('Creating appointment with data:', appointmentData)
      
      // Use NetworkManager with proper API endpoint
      const instance = NetworkManager(API.APPOINTMENT.ADD_APPOINTMENT)
      
      const response = await instance.request(appointmentData)
      
      // Debug: Log the appointment creation response
      console.log('🔍 handleScheduleAppointment - Appointment creation response:', response)
      console.log('🔍 handleScheduleAppointment - Response data:', response.data)
      console.log('🔍 handleScheduleAppointment - Appointment ID:', response.data?._id)
      
      if (response.success) {
        // Mark tentative appointment as scheduled
        await markTentativeAppointmentAsScheduled(selectedCard._id, response.data._id, hospitalId)
        
        // Close the popover
        handlePopoverClose()
        
        // Show success message
        alert('Appointment scheduled successfully!')
        
        // Refresh the tentative patients list
        if (onRefresh) {
          onRefresh()
        }
      } else {
        alert(`Failed to create appointment: ${response.message || 'Unknown error'}`)
      }
      
    } catch (error) {
      console.error('Error scheduling appointment:', error)
      alert('Failed to schedule appointment. Please try again.')
    } finally {
      setIsCreatingAppointment(false)
    }
  }







  // Filter patients based on search term
  const filteredPatients = tentativePatientList.filter(item => {
    const patient = item.patient
    const searchLower = searchTerm.toLowerCase()
    return (
      patient.name.toLowerCase().includes(searchLower) ||
      patient.mobileNumber.includes(searchTerm) ||
      (patient.address && patient.address.toLowerCase().includes(searchLower))
    )
  })



  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      className={classes.dialog}
      maxWidth="md"
      fullWidth
    >
      <div className={classes.header}>
        <IconButton
          onClick={onClose}
          className={classes.closeButton}
          size="large"
        >
          <CloseIcon />
        </IconButton>
        
        <Typography className={classes.title}>
          Tentative Patients
        </Typography>
        
        <Typography className={classes.subtitle}>
          Manage and track patients waiting for appointments
        </Typography>
        
        {onRefresh && (
          <button
            onClick={onRefresh}
            className={classes.refreshButton}
            title="Refresh list"
          >
            🔄 Refresh
          </button>
        )}
      </div>

      <DialogContent className={classes.content}>
        {/* Search Input */}
        <div className={classes.searchContainer}>
          <input
            type="text"
            placeholder="Search patients by name, mobile, or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={classes.searchInput}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className={classes.clearSearchButton}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* Stats Row */}
        <div className={classes.statsRow}>
          <div className={classes.statCard}>
            <div className={classes.statNumber}>{filteredPatients.length}</div>
            <div className={classes.statLabel}>Found Patients</div>
          </div>
          <div className={classes.statCard}>
            <div className={classes.statNumber}>
              {filteredPatients.filter(item => !!item.assignedDoctor).length}
            </div>
            <div className={classes.statLabel}>Assigned to Doctor</div>
          </div>
          <div className={classes.statCard}>
            <div className={classes.statNumber}>
              {filteredPatients.filter(item => !item.assignedDoctor).length}
            </div>
            <div className={classes.statLabel}>Unassigned</div>
          </div>
          
          {onRefresh && (
            <button
              onClick={onRefresh}
              className={classes.statsRefreshButton}
              title="Refresh list"
            >
              🔄
            </button>
          )}
        </div>

        {!filteredPatients || filteredPatients.length === 0 ? (
          <div className={classes.noPatients}>
            <div className={classes.noPatientsIcon}>
              {searchTerm ? '🔍' : '📋'}
            </div>
            <div className={classes.noPatientsText}>
              {searchTerm ? 'No patients found' : 'No Tentative Patients'}
            </div>
            <div className={classes.noPatientsSubtext}>
              {searchTerm 
                ? `No patients match "${searchTerm}"`
                : 'Patients will appear here when added to the tentative list'
              }
            </div>
          </div>
        ) : (
          <div>
            {filteredPatients.map((item, index) => {
              const patient = item.patient
              const hasAssignedDoctor = !!item.assignedDoctor
              const appointmentNumber = index + 1
              
              return (
                <div 
                  key={item._id} 
                  className={item.status === 'scheduled' ? classes.patientCardScheduled : 
                    hasAssignedDoctor ? classes.patientCardWithDoctor : classes.patientCard}
                  style={{
                    cursor: item.status === 'scheduled' ? 'default' : 'pointer',
                    ...(hasAssignedDoctor && item.assignedDoctor && item.status !== 'scheduled' ? {
                      borderLeftColor: getDoctorColor(item.assignedDoctor)
                    } : {})
                  }}
                  onClick={item.status === 'scheduled' ? undefined : (event) => handleCardClick(event, item)}
                >
                  {/* Appointment Number */}
                  <div className={classes.appointmentNumber}>
                    #{appointmentNumber}
                  </div>
                  
                  {/* Doctor Color Dot (if assigned) */}
                  {hasAssignedDoctor && (
                    <div 
                      className={classes.doctorColor}
                      style={{ backgroundColor: getDoctorColor(item.assignedDoctor) }}
                      title="Assigned to Doctor"
                    />
                  )}
                  
                                    {/* Patient Header - All details in one line */}
                  <div className={classes.patientHeader}>
                    <div className={classes.patientInfo}>
                      <div className={classes.patientNameRow}>
                        <Typography className={classes.patientName}>
                          {patient.name}
                        </Typography>
                        
                                              <Chip 
                        label={item.status === 'scheduled' ? 'Scheduled' : 
                          hasAssignedDoctor ? (() => {
                            if (item.assignedDoctor) {
                              const doctor = doctors.find(d => d.value === item.assignedDoctor)
                              return doctor ? doctor.label : "Assigned"
                            }
                            return "Assigned"
                          })() : "Unassigned"}
                        size="small"
                        color={item.status === 'scheduled' ? "success" : 
                          hasAssignedDoctor ? "success" : "default"}
                        variant={item.status === 'scheduled' ? "filled" : "outlined"}
                        className={classes.statusChip}
                      />
                      </div>
                      
                      <div className={classes.patientDetailsInline}>
                        <span className={classes.detailText}>
                          📱 {patient.mobileNumber}
                        </span>
                        {patient.address && (
                          <span className={classes.detailText}>
                            📍 {patient.address}
                          </span>
                        )}
                        <span className={classes.detailText}>
                          ⏰ {(() => {
                            // Try multiple possible time fields
                            const timeField = item.tentativeAppointmentCreatedAt || item.createdAt || item.updatedAt || new Date()
                            
                            try {
                              const date = new Date(timeField)
                              if (isNaN(date.getTime())) {
                                return 'Just now'
                              }
                              // Show only time in AM/PM format
                              return date.toLocaleTimeString('en-US', { 
                                hour: '2-digit', 
                                minute: '2-digit', 
                                hour12: true 
                              })
                            } catch (error) {
                              return 'Just now'
                            }
                          })()}
                        </span>
                      </div>
                    </div>
                  </div>
                  

                </div>
              )
            })}
          </div>
        )}
      </DialogContent>
      
      {/* Scheduling Popover */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handlePopoverClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        className={classes.schedulingPopover}
        PaperProps={{
          style: {
            maxHeight: '80vh',
            overflow: 'auto'
          }
        }}
      >
        <div className={classes.popoverContent}>
          <div className={classes.popoverHeader}>
            <Typography variant="h6" className={classes.popoverTitle}>
              Schedule Appointment
            </Typography>
            <IconButton onClick={handlePopoverClose} size="small">
              <CloseIcon />
            </IconButton>
          </div>
          
          {selectedCard && (
            <div className={classes.patientSummary}>
              <Typography variant="subtitle2" className={classes.patientName}>
                {selectedCard.patient.name}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                📱 {selectedCard.patient.mobileNumber}
              </Typography>
            </div>
          )}
          
          {!showTimings ? (
            <div className={classes.doctorSelection}>
              <Typography variant="subtitle1" className={classes.sectionTitle}>
                <PersonIcon className={classes.sectionIcon} />
                Select Doctor
              </Typography>
              
              <div className={classes.debugInfo}>
                <Typography variant="caption" color="textSecondary">
                  Debug: {doctors.length} doctors available
                </Typography>
                {selectedDoctor && (
                  <Typography variant="caption" color="textSecondary" style={{ display: 'block', marginTop: '4px' }}>
                    Selected: {doctors.find(d => d._id === selectedDoctor)?.details?.doctorName || 'Unknown'}
                  </Typography>
                )}
              </div>
              
              {doctors.length === 0 ? (
                <div className={classes.noDoctors}>
                  <Typography variant="body2" color="textSecondary">
                    No doctors available
                  </Typography>
                </div>
              ) : (
                <>
                  <RadioGroup
                    value={selectedDoctor}
                    onChange={(e) => handleDoctorSelect(e.target.value)}
                    className={classes.doctorList}
                  >
                    {doctors.map((doctor) => (
                      <FormControlLabel
                        key={doctor._id}
                        value={doctor._id}
                        control={<Radio color="primary" />}
                        label={
                          <div className={classes.doctorLabel}>
                            <div 
                              className={classes.doctorColorDot}
                              style={{ backgroundColor: doctor.details?.color || doctor.color || '#10b981' }}
                            />
                            <div>
                              <div style={{ fontWeight: '600' }}>
                                {doctor.details?.doctorName || 'Unknown Doctor'}
                              </div>
                              {doctor.details?.medicalDegree && (
                                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                                  {doctor.details.medicalDegree}
                                </div>
                              )}
                            </div>
                          </div>
                        }
                        className={classes.doctorItem}
                      />
                    ))}
                  </RadioGroup>
                  
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleContinue}
                    disabled={!selectedDoctor}
                    className={classes.continueButton}
                    fullWidth
                  >
                    Continue
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div className={classes.timeSelection}>
              <Typography variant="subtitle1" className={classes.sectionTitle}>
                <ScheduleIcon className={classes.sectionIcon} />
                Available Time Slots
              </Typography>
              
              {selectedCard?.date && (
                <Typography variant="body2" color="textSecondary" style={{ marginBottom: '16px', textAlign: 'center' }}>
                  Date: {new Date(selectedCard.date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </Typography>
              )}
              
              <div className={classes.timeSlots}>
                {availableSlots.map((slot, index) => (
                  <Button
                    key={index}
                    variant={slot.isAvailable ? "outlined" : "contained"}
                    size="small"
                    onClick={() => slot.isAvailable ? handleScheduleAppointment(slot) : null}
                    disabled={!slot.isAvailable}
                    className={classes.timeSlot}
                    style={{
                      backgroundColor: slot.isAvailable ? 'transparent' : '#f3f4f6',
                      color: slot.isAvailable ? '#374151' : '#9ca3af',
                      borderColor: slot.isAvailable ? '#d1d5db' : '#e5e7eb',
                      cursor: slot.isAvailable ? 'pointer' : 'not-allowed'
                    }}
                  >
                    {slot.display}
                    {!slot.isAvailable && (
                      <span style={{ fontSize: '10px', display: 'block', marginTop: '2px' }}>
                        Booked
                      </span>
                    )}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outlined"
                onClick={() => setShowTimings(false)}
                className={classes.backButton}
                fullWidth
              >
                Back to Doctor Selection
              </Button>
            </div>
          )}
        </div>
      </Popover>
    </Dialog>
  )
}

export default TentativePatientsModal 