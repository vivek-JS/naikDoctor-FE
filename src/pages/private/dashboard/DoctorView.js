import React, { useState, useEffect } from "react"
import { Card, CardContent, Typography, Avatar } from "@mui/material"
import { makeStyles } from "tss-react/mui"
import { useSelector } from "react-redux"
import { API, NetworkManager } from "network/core"
import moment from "moment"
import { Person, Schedule, AccessTime, CheckCircle, Pending, DeleteOutline, Add } from "@mui/icons-material"
import { Button } from "@mui/material"
import { confirmAlert } from "react-confirm-alert"
import "react-confirm-alert/src/react-confirm-alert.css"
import { Toast } from "helpers/toasts/toastHelper"
import CheckInModal from "components/Modals/CheckInModal"
import AddPatient from "components/Modals/AddPatient"

const DoctorView = ({
  date,
  search,
  patientList,
  getAppointments,
  tentativePatientList,
  followUpPatientList,
  doctors
}) => {
  const [doctorsAppointments, setDoctorsAppointments] = useState({})
  const [loading, setLoading] = useState(false)
  const [openCheckin, setOpenCheckin] = useState(false)
  const [checkedInPatient, setCheckedInPatient] = useState(null)
  const [openAddPatient, setOpenAddPatient] = useState(false)
  const [timeToAdd, setTimeToAdd] = useState(null)
  const [doctorTimeSlots, setDoctorTimeSlots] = useState([])
  const [draggedAppointment, setDraggedAppointment] = useState(null)
  const [isDragging, setIsDragging] = useState(false)

  const { classes } = useStyles()
  
  const headerData = useSelector((state) => state?.userData.userData?.details)



  useEffect(() => {
    if (doctors && doctors.length > 0) {
      // Fetch appointments directly from API instead of waiting for patientList
      fetchAppointmentsForDoctors()
    }
  }, [doctors])

  useEffect(() => {
    if (headerData && headerData.openingHours && doctors.length > 0 && Object.keys(doctorsAppointments).length > 0) {
      generateTimeSlots()
    }
  }, [headerData, doctors, doctorsAppointments])



  const generateTimeSlots = () => {
    if (!headerData || !headerData.openingHours || !Array.isArray(headerData.openingHours)) {
      return
    }
    
    if (!doctorsAppointments || Object.keys(doctorsAppointments).length === 0) {
      return
    }

    const { tpp = 15 } = headerData || {}
    const { openingHours = [] } = headerData || {}
    
    let allTimeSlots = []
    
    openingHours.forEach((slot) => {
      const openingTime = slot?.startTime
      const closingTime = slot?.endTime

      if (openingTime && closingTime) {
        const startTime = openingTime
        const endTime = closingTime

        let arr = []
        let currentTime = moment(startTime, "hh:mm A")
        const endMoment = moment(endTime, "hh:mm A")

        while (currentTime.isSameOrBefore(endMoment)) {
          arr.push(currentTime.format("HH:mm"))
          currentTime.add(tpp, "minutes")
        }

        allTimeSlots.push(arr)
      }
    })

    // Add any existing appointment times that might not be in the regular slots
    const existingTimes = new Set()
    Object.values(doctorsAppointments).forEach(doctorData => {
      if (doctorData.appointments) {
        doctorData.appointments.forEach(appointment => {
          if (appointment.time) {
            existingTimes.add(appointment.time)
          }
        })
      }
    })

    // First, create dedicated time slots for off-schedule appointments (prioritize these)
    const offScheduleTimes = []
    existingTimes.forEach(time => {
      // Check if this time is not a standard time slot
      const isStandardTime = allTimeSlots.some(timeSlotArray => 
        timeSlotArray.includes(time)
      )
      
      if (!isStandardTime) {
        // Check if this off-schedule time actually has appointments
        const hasAppointments = Object.values(doctorsAppointments).some(doctorData => 
          doctorData.appointments && doctorData.appointments.some(apt => apt.time === time)
        )
        
        if (hasAppointments) {
          // This is an off-schedule appointment time WITH actual patients
          offScheduleTimes.push(time)
        }
      }
    })

    // Sort off-schedule times chronologically
    offScheduleTimes.sort((a, b) => moment(a, "HH:mm").diff(moment(b, "HH:mm")))


    // Insert off-schedule times in their proper chronological position
    offScheduleTimes.forEach(time => {
      let inserted = false
      
      // Find the correct position to insert this off-schedule time
      for (let i = 0; i < allTimeSlots.length; i++) {
        if (time < allTimeSlots[i][0]) {
          allTimeSlots.splice(i, 0, [time])
          inserted = true
          break
        }
      }
      
      // If time is later than all existing slots, add it at the end
      if (!inserted) {
        allTimeSlots.push([time])
      }
    })
    
    // Create a map of which doctors have appointments at which off-schedule times
    const offScheduleDoctorMap = {}
    offScheduleTimes.forEach(time => {
      offScheduleDoctorMap[time] = []
      Object.values(doctorsAppointments).forEach(doctorData => {
        if (doctorData.appointments && doctorData.appointments.some(apt => apt.time === time)) {
          offScheduleDoctorMap[time].push(doctorData.doctor._id)
        }
      })
    })

    // Then handle remaining times that can fit into standard slots
    existingTimes.forEach(time => {
      // Skip if already handled as off-schedule
      if (offScheduleTimes.includes(time)) {
        return
      }
      
      let inserted = false
      
      // Try to insert into existing time slot arrays
      for (let i = 0; i < allTimeSlots.length; i++) {
        if (time >= allTimeSlots[i][0] && 
            (i === allTimeSlots.length - 1 || time < allTimeSlots[i + 1][0])) {
          if (!allTimeSlots[i].includes(time)) {
            allTimeSlots[i].push(time)
            allTimeSlots[i].sort()
          }
          inserted = true
          break
        }
      }
      
      // If couldn't insert into existing slots, create a new dedicated slot
      if (!inserted) {
        allTimeSlots.push([time])
      }
    })

    setDoctorTimeSlots(allTimeSlots)
  }

  const fetchAppointmentsForDoctors = async () => {
    try {
      setLoading(true)
      const today = moment().format("YYYY-MM-DD")
      
      // Fetch appointments for today
      const instance = NetworkManager(API.APPOINTMENT.APPOINTMENT_LIST)
      const result = await instance.request({}, { date: today })
      
      if (result?.data?.data) {
        organizeAppointmentsByDoctor(result.data.data)
      } else {
        // If no appointments found, create empty structure for each doctor
        createEmptyDoctorStructure()
      }
      
      // Don't call generateTimeSlots here - it will be called by useEffect when state updates
    } catch (error) {
      // If API fails, create empty structure for each doctor
      createEmptyDoctorStructure()
    } finally {
      setLoading(false)
    }
  }

  const createEmptyDoctorStructure = () => {
    const organized = {}
    
    doctors.forEach(doctor => {
      organized[doctor._id] = {
        doctor,
        appointments: [],
        stats: {
          total: 0,
          scheduled: 0,
          waiting: 0,
          pending: 0,
          completed: 0
        }
      }
    })
    
    setDoctorsAppointments(organized)
  }

  const isStandardTimeSlot = (time) => {
    if (!headerData || !headerData.openingHours) return true
    
    const { tpp = 15 } = headerData || {}
    
    // Check if the time matches any standard slot
    for (const slot of headerData.openingHours) {
      if (slot?.startTime && slot?.endTime) {
        let currentTime = moment(slot.startTime, "hh:mm A")
        const endMoment = moment(slot.endTime, "hh:mm A")
        
        while (currentTime.isSameOrBefore(endMoment)) {
          if (currentTime.format("HH:mm") === time) {
            return true
          }
          currentTime.add(tpp, "minutes")
        }
      }
    }
    
    return false
  }

  const organizeAppointmentsByDoctor = (appointmentsData) => {
    const organized = {}
    
    doctors.forEach(doctor => {
      organized[doctor._id] = {
        doctor,
        appointments: [],
        stats: {
          total: 0,
          scheduled: 0,
          waiting: 0,
          pending: 0,
          completed: 0
        }
      }
    })

    // Organize appointments by doctor
    if (appointmentsData && Array.isArray(appointmentsData)) {
      appointmentsData.forEach((appointment) => {
        if (appointment.doctorId && organized[appointment.doctorId]) {
          // Check if this is an off-slot appointment
          const appointmentTime = appointment.appointmentTime
          const isOffSlot = !isStandardTimeSlot(appointmentTime)
          
          organized[appointment.doctorId].appointments.push({
            ...appointment,
            time: appointmentTime, // Use appointmentTime from the API response
            isOffSlot: isOffSlot
          })
          
          // Update stats
          organized[appointment.doctorId].stats.total++
          if (appointment.status === 0) {
            organized[appointment.doctorId].stats.scheduled++
          } else if (appointment.status === 1) {
            organized[appointment.doctorId].stats.waiting++
          } else if (appointment.status === 2) {
            organized[appointment.doctorId].stats.pending++
          } else if (appointment.status === 3) {
            organized[appointment.doctorId].stats.completed++
          }
        }
      })
    }

    setDoctorsAppointments(organized)
  }

  const getDoctorColor = (doctor) => {
    return doctor.details?.color || '#E8F4FD'
  }



  const filterAppointments = (appointments) => {
    if (!search || !appointments) return appointments || []
    
    return appointments.filter(appointment => {
      const patientName = appointment.patient?.name || ''
      const mobileNumber = appointment.patient?.mobileNumber || ''
      const searchLower = search.toLowerCase()
      
      return patientName.toLowerCase().includes(searchLower) || 
             mobileNumber.includes(search)
    })
  }



  const handleCloseCheckin = () => {
    setOpenCheckin(false)
    setCheckedInPatient(null)
  }

  const handleOpenAddPatient = (time) => {
    setTimeToAdd(time)
    setOpenAddPatient(true)
  }

  const handleCloseAddPatient = () => {
    setOpenAddPatient(false)
    setTimeToAdd(null)
  }

  // Delete Doctor Function
  const handleDeleteDoctor = async (doctor) => {
    if (!doctor || !doctor._id) {
      Toast.error('Invalid doctor data')
      return
    }

    const doctorName = doctor.details?.doctorName || 'Unknown Doctor'
    
    // Confirm deletion
    if (!window.confirm(`Are you sure you want to delete "${doctorName}"? This action cannot be undone.`)) {
      return
    }

    try {
      const instance = NetworkManager(API.HOSPITAL.DELETE_HOSPITAL_USER)
      const result = await instance.request({ userId: doctor._id })
      
      if (result?.code === 200) {
        Toast.success(`Doctor "${doctorName}" deleted successfully`)
        
        // Refresh the doctors list and appointments
        await getDoctorsList()
        await fetchAppointmentsForDoctors()
      } else {
        Toast.error(result?.message || 'Failed to delete doctor')
      }
    } catch (error) {
      Toast.error('Error deleting doctor')
    }
  }

  // Drag and Drop Functions
  const handleDragStart = (e, appointment) => {
    try {
      e.dataTransfer.setData('application/json', JSON.stringify(appointment))
      e.dataTransfer.effectAllowed = 'move'
      setDraggedAppointment(appointment)
      setIsDragging(true)
    } catch (error) {
      Toast.error('Error starting drag operation')
    }
  }

  const handleDragEnd = (e) => {
    setIsDragging(false)
    setDraggedAppointment(null)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    
    // Add visual feedback for drop zones
    const target = e.currentTarget
    if (target.classList.contains(classes.blankAppointmentCard)) {
      target.classList.add(classes.dropZoneActive)
    }
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
    // Add visual feedback for drop zones
    const target = e.currentTarget
    if (target.classList.contains(classes.blankAppointmentCard)) {
      target.classList.add(classes.dropZoneActive)
    }
  }

  const handleDragLeave = (e) => {
    // Remove visual feedback when leaving drop zones
    const target = e.currentTarget
    if (target.classList.contains(classes.blankAppointmentCard)) {
      target.classList.remove(classes.dropZoneActive)
    }
  }

  const handleDrop = async (e, targetDoctorId, targetTime) => {
    e.preventDefault()
    
    try {
      const appointmentData = e.dataTransfer.getData('application/json')
      if (!appointmentData) {
        return
      }

      const appointment = JSON.parse(appointmentData)

      if (!appointment._id && !appointment.appointmentId) {
        return
      }

      // Use the correct ID field
      const appointmentId = appointment._id || appointment.appointmentId

      // Check if it's the same appointment in the same slot
      if (appointment.doctorId === targetDoctorId && appointment.time === targetTime) {
        setDraggedAppointment(null)
        return
      }
      
      // Update appointment with new time and doctor
      await updateAppointment(appointmentId, {
        appointmentTime: targetTime,
        doctorId: targetDoctorId
      })

      // Refresh appointments
      await fetchAppointmentsForDoctors()
      
      Toast.success('Appointment updated successfully!')
    } catch (error) {
      Toast.error('Error updating appointment')
    } finally {
      setDraggedAppointment(null)
    }
  }

  const updateAppointment = async (appointmentId, updateData) => {
    try {
      const instance = NetworkManager(API.APPOINTMENT.CHANGE_STATUS)
      
      const requestData = {
        appointmentId,
        ...updateData
      }
      
      const result = await instance.request(requestData)
      
      if (!result?.data?.status) {
        throw new Error(result?.data?.message || 'Failed to update appointment')
      }
      
      return result.data
    } catch (error) {
      Toast.error('Error in updateAppointment')
      throw error
    }
  }

  const handleOpenCheckin = (appointment) => {
    setCheckedInPatient(appointment)
    setOpenCheckin(true)
  }

  const submit = (id) => {
    confirmAlert({
      customUI: ({ onClose }) => {
        return (
          <div className={`custom-ui ${classes.modal}`}>
            <h1 className={classes.h1Class}>Are you sure?</h1>
            <p className={classes.h2Class}>Do you want to delete this appointment?</p>
            <Button className={classes.cancelBtn} onClick={onClose}>
              No
            </Button>
            <Button
              className={classes.deleteBtn}
              onClick={() => {
                deleteAppointment(id)
                onClose()
              }}>
              Yes
            </Button>
          </div>
        )
      }
    })
  }

  const deleteAppointment = async (appointmentId) => {
    try {
      const instance = NetworkManager(API.APPOINTMENT.DELETE_APPOINTMENT)
      const payload = { appointmentId, date: moment(date).format("YYYY-MM-DD") }
      const result = await instance.request(payload)
      if (result?.code) {
        fetchAppointmentsForDoctors()
        Toast.success("Appointment Cancelled Successfully.")
      }
    } catch (error) {
      Toast.error("Error deleting appointment.")
    }
  }



  // Check if we have any appointments
  const hasAppointments = Object.values(doctorsAppointments).some(doctorData => 
    doctorData.appointments && doctorData.appointments.length > 0
  )

  // Check if required data is loaded
  const isDataReady = headerData && doctorTimeSlots && doctorTimeSlots.length > 0

  if (loading) {
    return (
      <div className={classes.loadingContainer}>
        <div className={classes.loadingSpinner}></div>
        <Typography>Loading doctors...</Typography>
      </div>
    )
  }

  if (!doctors || doctors.length === 0) {
    return (
      <div className={classes.emptyState}>
        <Person className={classes.emptyIcon} />
        <Typography variant="h6" className={classes.emptyText}>
          No doctors found
        </Typography>
        <Typography variant="body2" className={classes.emptySubtext}>
          Please add doctors to your hospital to view appointments
        </Typography>
      </div>
    )
  }

  if (!isDataReady) {
    return (
      <div className={classes.loadingContainer}>
        <div className={classes.loadingSpinner}></div>
        <Typography>Loading time slots and appointments...</Typography>
      </div>
    )
  }

  return (
    <div className={`${classes.doctorViewContainer} ${isDragging ? 'dragging' : ''}`}>
      {/* Refresh Button */}
      <div className={classes.refreshContainer}>
        <Typography variant="h6" className={classes.refreshTitle}>
          Doctor Appointments - {moment().format('dddd, MMMM Do YYYY')}
        </Typography>
        <button 
          className={classes.refreshButton}
          onClick={fetchAppointmentsForDoctors}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh Appointments'}
        </button>
      </div>
      
      {/* Doctor Columns */}
      {!hasAppointments && (
        <div className={classes.noAppointmentsMessage}>
          <Schedule className={classes.noAppointmentsIcon} />
          <Typography variant="h6" className={classes.noAppointmentsTitle}>
            No Appointments Found
          </Typography>
          <Typography variant="body2" className={classes.noAppointmentsText}>
            Click "Refresh Appointments" to fetch today's appointments from the database
          </Typography>
        </div>
      )}
      

      
      <div className={classes.doctorColumns}>
        {doctors.map((doctor) => {
          const doctorData = doctorsAppointments[doctor._id]
          const appointments = doctorData ? filterAppointments(doctorData.appointments) : []
          const stats = doctorData?.stats || { total: 0, completed: 0, pending: 0, waiting: 0 }
          const doctorColor = getDoctorColor(doctor)

          return (
            <div key={doctor._id} className={classes.doctorColumn}>
              {/* Doctor Header - Fixed */}
              <Card className={classes.doctorHeader} elevation={2}>
                <CardContent className={classes.doctorHeaderContent}>
                  <div className={classes.doctorInfo}>
                    <Avatar 
                      className={classes.doctorAvatar}
                      style={{ backgroundColor: doctorColor }}
                    >
                      {doctor.details?.doctorName?.charAt(0) || 'D'}
                    </Avatar>
                    <div className={classes.doctorDetails}>
                      <Typography variant="h6" className={classes.doctorName}>
                        {doctor.details?.doctorName || 'Dr. Unknown'}
                      </Typography>
                      <Typography variant="body2" className={classes.doctorSpecialty}>
                        {doctor.details?.specialty || 'General Medicine'}
                      </Typography>
                    </div>
                  </div>
                  
                  {/* Doctor Stats */}
                  <div className={classes.doctorStats}>
                    <div className={classes.statItem}>
                      <Typography variant="h4" className={classes.statNumber}>
                        {stats.total}
                      </Typography>
                      <Typography variant="caption" className={classes.statLabel}>
                        Total
                      </Typography>
                    </div>
                    <div className={classes.statItem}>
                      <Typography variant="h6" className={classes.statNumber}>
                        {stats.scheduled}
                      </Typography>
                      <Typography variant="caption" className={classes.statLabel}>
                        Scheduled
                      </Typography>
                    </div>
                  </div>
                  
                  {/* Delete Doctor Button */}
                  <div className={classes.deleteDoctorButton}>
                    <Button
                      variant="outlined"
                      size="small"
                      color="error"
                      startIcon={<DeleteOutline />}
                      onClick={() => handleDeleteDoctor(doctor)}
                      className={classes.deleteButton}
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Scrollable Appointments List */}
              <div className={classes.appointmentsList}>

                
                {/* Show all time slots with appointments or blank cards */}
                {doctorTimeSlots && doctorTimeSlots.length > 0 ? (
                  <>

                    
                    {doctorTimeSlots.flat().map((time, index) => {
                      // Find if there's an appointment for this time
                      const appointment = appointments.find(apt => apt.time === time)
                      
                      // Check if this is an off-schedule time
                      const isOffSchedule = !isStandardTimeSlot(time)
                      
                      if (appointment) {
                        // Safety check for appointment data
                        if (!appointment || typeof appointment !== 'object') {
                          return null
                        }
                        
                        return (
                          <div 
                            key={appointment._id || index}
                            draggable={true}
                            onDragStart={(e) => handleDragStart(e, appointment)}
                            onDragEnd={handleDragEnd}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, doctor._id, time)}
                            className={`${classes.appointmentCard} ${
                              appointment.status === 2 ? classes.checkedInCard : ''
                            } ${
                              appointment.status === 3 ? classes.completedCard : ''
                            } ${isOffSchedule ? classes.offScheduleCard : ''}`}
                            onClick={() => {
                              handleOpenCheckin(appointment)
                            }}
                            style={{ 
                              borderLeft: `8px solid ${isOffSchedule ? '#ef4444' : doctorColor}`,
                              opacity: isDragging && draggedAppointment?._id === appointment._id ? 0.5 : 1,
                              transform: isDragging && draggedAppointment?._id === appointment._id ? 'rotate(5deg)' : 'none',
                              backgroundColor: isOffSchedule ? '#fef2f2' : 'inherit'
                            }}
                          >
                            <div className={classes.patientInfo}>
                              <div className={classes.patientNameRow}>
                                <div className={classes.timeAndName}>
                                  <Typography variant="body2" className={classes.timeText}>
                                    {moment(appointment.time, "HH:mm").format("hh:mm A")}
                                    {isOffSchedule && (
                                      <span style={{ color: '#ef4444', fontSize: '10px', marginLeft: '4px', fontWeight: 'bold' }}>
                                        ⚠️ OFF-SCHEDULE
                                      </span>
                                    )}
                                    {appointment.status === 2 && (
                                      <span style={{ color: '#4E43D6', fontSize: '10px', marginLeft: '4px', fontWeight: 'bold' }}>
                                        🔵 CHECKED IN
                                      </span>
                                    )}
                                    {appointment.status === 3 && (
                                      <span style={{ color: '#22C55E', fontSize: '10px', marginLeft: '4px', fontWeight: 'bold' }}>
                                        ✅ COMPLETED
                                      </span>
                                    )}
                                  </Typography>
                                  <Typography variant="body2" className={classes.patientName}>
                                    {appointment.patient?.name || appointment.name || 'Unknown Patient'}
                                  </Typography>
                                </div>
                                {appointment.patientId && (
                                  <div className={classes.deleteIcon}>
                                    <DeleteOutline
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        submit(appointment._id)
                                      }}
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      } else {
                        // For off-schedule times, only show blank cards if this doctor has appointments at this time
                        if (isOffSchedule) {
                          // Check if this doctor has any appointments at this off-schedule time
                          const doctorHasAppointmentsAtTime = Object.values(doctorsAppointments).some(doctorData => 
                            doctorData.doctor._id === doctor._id && 
                            doctorData.appointments && 
                            doctorData.appointments.some(apt => apt.time === time)
                          )
                          
                          if (!doctorHasAppointmentsAtTime) {
                            return null // Don't show this off-schedule slot for this doctor
                          }
                        }
                        
                        // Show blank card for unappointed time slot
                        return (
                          <div 
                            key={`blank-${time}-${index}`}
                            onDragEnter={handleDragEnter}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, doctor._id, time)}
                            className={`${classes.blankAppointmentCard} ${isDragging && draggedAppointment === null ? classes.dropZoneActive : ''} ${isOffSchedule ? classes.offScheduleBlankCard : ''}`}
                            onClick={() => handleOpenAddPatient(time)}
                            data-time={time}
                            data-doctor-id={doctor._id}
                          >
                            <div className={classes.patientInfo}>
                              <div className={classes.patientNameRow}>
                                <div className={classes.timeAndName}>
                                  <Typography variant="body2" className={classes.timeText}>
                                    {moment(time, "HH:mm").format("hh:mm A")}
                                    {isOffSchedule && (
                                      <span style={{ color: '#ef4444', fontSize: '10px', marginLeft: '4px', fontWeight: 'bold' }}>
                                        ⚠️ OFF-SCHEDULE
                                      </span>
                                    )}
                                  </Typography>
                                  <Typography variant="body2" className={classes.blankPatientName}>
                                    {isDragging && draggedAppointment === null ? 'Drop here!' : 'Available'}
                                  </Typography>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      }
                    })}
                  </>
                ) : (
                  <div className={classes.noAppointments}>
                    <Schedule className={classes.noAppointmentsIcon} />
                    <Typography variant="caption" className={classes.noAppointmentsText}>
                      {loading ? 'Loading time slots...' : 'No time slots available'}
                    </Typography>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      
      {/* CheckIn Modal */}
      {openCheckin && checkedInPatient && (
        <CheckInModal
          open={openCheckin}
          handleClose={handleCloseCheckin}
          name={checkedInPatient.patient?.name || checkedInPatient.name}
          patient_id={checkedInPatient.patientId || checkedInPatient.patient_id}
          mobile={checkedInPatient.patient?.mobileNumber || checkedInPatient.mobile}
          date={date}
          time={checkedInPatient.time}
          status={checkedInPatient.status}
          treatment={checkedInPatient.treatment}
          payment_status={checkedInPatient.paymentStatus}
          payment_mode={checkedInPatient.paymentMode}
          appointmentId={checkedInPatient._id || checkedInPatient.appointmentId}
          amount={checkedInPatient.treatment?.amount || checkedInPatient.amount}
          setCheckedInPatient={setCheckedInPatient}
        />
      )}
      
      {/* Add Patient Modal */}
      {openAddPatient && (
        <AddPatient
          timeToAdd={timeToAdd}
          open={openAddPatient}
          patientId={-1}
          handleClose={handleCloseAddPatient}
          date={date}
        />
      )}
    </div>
  )
}

export default DoctorView

const useStyles = makeStyles()(() => ({
  doctorViewContainer: {
    height: "100%",
    display: "flex",
    flexDirection: "column",
    background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #e2e8f0",
    position: "relative",
    "&.dragging": {
      "&::before": {
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(59, 130, 246, 0.05)",
        pointerEvents: "none",
        zIndex: 1
      }
    }
  },
  doctorColumns: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "12px",
    padding: "16px",
    flex: 1,
    height: "100%",
    "@media (max-width: 1200px)": {
      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
      gap: "12px",
      padding: "12px"
    },
    "@media (max-width: 768px)": {
      gridTemplateColumns: "1fr",
      gap: "12px",
      padding: "12px"
    }
  },
  doctorColumn: {
    display: "flex",
    flexDirection: "column",
    height: "calc(100vh - 280px)",
    minHeight: "500px",
    maxHeight: "calc(100vh - 280px)",
    backgroundColor: "#fff",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    overflow: "hidden",
    position: "relative"
  },
  doctorHeader: {
    borderRadius: "12px 12px 0 0",
    border: "none",
    borderBottom: "1px solid #e5e7eb",
    boxShadow: "0 2px 4px -1px rgba(0, 0, 0, 0.1)",
    transition: "all 0.3s ease-in-out",
    position: "sticky",
    top: 0,
    zIndex: 10,
    flexShrink: 0,
    backgroundColor: "#fff"
  },
  doctorHeaderContent: {
    padding: "16px !important"
  },
  doctorInfo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px"
  },
  doctorAvatar: {
    width: "40px",
    height: "40px",
    fontSize: "18px",
    fontWeight: "600"
  },
  doctorDetails: {
    flex: 1
  },
  doctorName: {
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: "2px",
    fontSize: "16px"
  },
  doctorSpecialty: {
    color: "#6b7280",
    fontSize: "12px"
  },
  doctorStats: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  statItem: {
    textAlign: "center"
  },
  statNumber: {
    fontWeight: "700",
    color: "#1f2937",
    lineHeight: 1,
    fontSize: "20px"
  },
  statLabel: {
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    fontSize: "10px"
  },
  appointmentsList: {
    flex: 1,
    overflowY: "auto",
    padding: "12px",
    backgroundColor: "#f8fafc",
    "&::-webkit-scrollbar": {
      width: "6px"
    },
    "&::-webkit-scrollbar-track": {
      backgroundColor: "#f1f5f9"
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: "#cbd5e1",
      borderRadius: "3px"
    },
    "&::-webkit-scrollbar-thumb:hover": {
      backgroundColor: "#94a3b8"
    }
  },
  appointmentCard: {
    backgroundColor: "#fff",
    borderRadius: "8px",
    padding: "6px 10px",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    transition: "all 0.2s ease-in-out",
    cursor: "grab",
    position: "relative",
    overflow: "visible",
    flexShrink: 0,
    marginBottom: "4px",
    border: "1px solid #e5e7eb",
    minHeight: "50px",
    userSelect: "none",
    "&:hover": {
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      borderColor: "#3b82f6",
      transform: "translateY(-1px)"
    },
    "&:active": {
      cursor: "grabbing"
    },
    "&[draggable=true]": {
      cursor: "grab"
    }
  },
  blankAppointmentCard: {
    backgroundColor: "#f9fafb",
    borderRadius: "8px",
    padding: "6px 10px",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    transition: "all 0.2s ease-in-out",
    cursor: "pointer",
    position: "relative",
    overflow: "visible",
    flexShrink: 0,
    marginBottom: "4px",
    border: "1px dashed #d1d5db",
    minHeight: "50px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    "&:hover": {
      transform: "translateY(-1px)",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      backgroundColor: "#f3f4f6",
      borderColor: "#9ca3af"
    }
  },
  noAppointments: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
    textAlign: "center",
    color: "#9ca3af"
  },
  noAppointmentsIcon: {
    fontSize: "48px",
    marginBottom: "12px",
    opacity: 0.5
  },
  noAppointmentsText: {
    fontSize: "14px"
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: "16px"
  },
  loadingSpinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #e5e7eb",
    borderTop: "4px solid #4E43D6",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    "@keyframes spin": {
      "0%": {
        transform: "rotate(0deg)"
      },
      "100%": {
        transform: "rotate(360deg)"
      }
    }
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: "16px",
    textAlign: "center"
  },
  emptyIcon: {
    fontSize: "64px",
    color: "#d1d5db"
  },
  emptyText: {
    color: "#6b7280",
    fontWeight: "600"
  },
  emptySubtext: {
    color: "#9ca3af",
    fontSize: "14px"
  },


  refreshContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    padding: "12px 20px",
    backgroundColor: "#f8fafc",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    flexShrink: 0
  },
  refreshTitle: {
    color: "#1e293b",
    fontWeight: "600",
    fontSize: "18px"
  },
  refreshButton: {
    backgroundColor: "#4E43D6",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: "#4338ca",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(78, 67, 214, 0.3)"
    },
    "&:disabled": {
      backgroundColor: "#9ca3af",
      cursor: "not-allowed",
      transform: "none",
      boxShadow: "none"
    }
  },
  noAppointmentsMessage: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "48px 24px",
    marginBottom: "24px",
    backgroundColor: "#f8fafc",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    textAlign: "center"
  },

  scrollIndicator: {
    backgroundColor: "#f3f4f6",
    padding: "6px 12px",
    borderRadius: "6px",
    marginBottom: "8px",
    textAlign: "center",
    border: "1px solid #e5e7eb"
  },
  scrollIndicatorText: {
    color: "#6b7280",
    fontSize: "11px",
    fontWeight: "500"
  },
  appointmentsCount: {
    backgroundColor: "#e0f2fe",
    padding: "4px 8px",
    borderRadius: "4px",
    marginBottom: "8px",
    textAlign: "center",
    border: "1px solid #b3e5fc"
  },
  appointmentsCountText: {
    color: "#0277bd",
    fontSize: "10px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },

  timeText: {
    fontWeight: "600",
    color: "#374151",
    fontSize: "13px", // Slightly larger for better visibility
    lineHeight: "1.2"
  },
  statusChip: {
    fontWeight: "500",
    fontSize: "10px",
    transition: "all 0.2s ease-in-out",
    minWidth: "80px", // Ensure consistent width
    height: "24px", // Consistent height
    "&:hover": {
      transform: "scale(1.05)",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)"
    }
  },
  patientInfo: {
    marginBottom: "0px",
    padding: "2px 0", // Even more compact padding
    flex: "1",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between"
  },
  patientNameRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: "18px", // Even more compact height
    marginBottom: "1px", // Minimal margin
    width: "100%"
  },
  patientName: {
    fontWeight: "600",
    color: "#1f2937",
    fontSize: "13px",
    flex: "1",
    lineHeight: "1.2",
    marginRight: "8px",
    wordBreak: "break-word",
    textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap"
  },
  deleteIcon: {
    cursor: "pointer",
    color: "#ef4444",
    fontSize: "16px",
    padding: "2px",
    borderRadius: "4px",
    transition: "all 0.2s ease-in-out",
    marginLeft: "8px",
    display: "flex",
    alignItems: "center",
    flexShrink: 0, // Prevent icon from shrinking
    "&:hover": {
      color: "#dc2626",
      backgroundColor: "#fef2f2"
    }
  },
  modal: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999
  },
  h1Class: {
    color: "#1f2937",
    fontSize: "24px",
    fontWeight: "600",
    marginBottom: "16px"
  },
  h2Class: {
    color: "#6b7280",
    fontSize: "16px",
    marginBottom: "24px"
  },
  cancelBtn: {
    backgroundColor: "#6b7280",
    color: "#ffffff",
    marginRight: "12px",
    "&:hover": {
      backgroundColor: "#4b5563"
    }
  },
  deleteBtn: {
    backgroundColor: "#ef4444",
    color: "#ffffff",
    "&:hover": {
      backgroundColor: "#dc2626"
    }
  },
  statusIcon: {
    fontSize: "16px"
  },
  addAppointmentCard: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "16px",
    border: "2px dashed #d1d5db",
    borderRadius: "8px",
    backgroundColor: "#f9fafb",
    marginTop: "8px",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      borderColor: "#6b7280",
      backgroundColor: "#f3f4f6"
    }
  },
  addAppointmentButton: {
    borderColor: "#6b7280",
    color: "#6b7280",
    "&:hover": {
      borderColor: "#374151",
      backgroundColor: "#f3f4f6"
    }
  },
  blankPatientName: {
    fontWeight: "500",
    color: "#6b7280",
    fontSize: "13px", // Match patient name font size
    fontStyle: "normal", // Remove italic
    textAlign: "left" // Match patient name alignment
  },
  timeAndName: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flex: "1"
  },
  dragInstructions: {
    backgroundColor: "#f3f4f6",
    padding: "12px 20px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    marginBottom: "16px",
    textAlign: "center"
  },
  dragInstructionsText: {
    color: "#6b7280",
    fontSize: "14px",
    fontWeight: "500",
    lineHeight: "1.5"
  },
  dropZoneActive: {
    backgroundColor: "#dbeafe !important",
    borderColor: "#3b82f6 !important",
    borderStyle: "solid !important",
    transform: "scale(1.02)",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3) !important",
    "& .blankPatientName": {
      color: "#1d4ed8 !important",
      fontWeight: "600 !important"
    }
  },
  offScheduleCard: {
    border: "2px solid #ef4444 !important",
    backgroundColor: "#fef2f2 !important",
    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3) !important",
    "&:hover": {
      backgroundColor: "#fee2e2 !important",
      boxShadow: "0 6px 16px rgba(239, 68, 68, 0.4) !important"
    }
  },
  offScheduleBlankCard: {
    border: "2px dashed #ef4444 !important",
    backgroundColor: "#fef2f2 !important",
    "&:hover": {
      backgroundColor: "#fee2e2 !important",
      borderColor: "#dc2626 !important"
    }
  },
  deleteDoctorButton: {
    marginLeft: "12px",
    display: "flex",
    alignItems: "center"
  },
  deleteButton: {
    borderColor: "#ef4444",
    color: "#ef4444",
    fontSize: "11px",
    padding: "4px 8px",
    minWidth: "60px",
    height: "28px",
    "&:hover": {
      borderColor: "#dc2626",
      backgroundColor: "#fef2f2",
      color: "#dc2626"
    }
  },
  checkedInCard: {
    border: "1px solid #e5e7eb",
    backgroundColor: "#e0e7ff !important",
    boxShadow: "0 4px 12px rgba(78, 67, 214, 0.3) !important",
    animation: "blink 1.5s infinite",
    position: "relative",
    "&::before": {
      content: '""',
      position: "absolute",
      top: 0,
      left: 0,
      width: "3px",
      height: "100%",
      backgroundColor: "#4E43D6",
      animation: "blinkLine 1s infinite",
      pointerEvents: "none"
    },
    "&:hover": {
      backgroundColor: "#d0d9ff !important",
      boxShadow: "0 6px 16px rgba(78, 67, 214, 0.4) !important"
    }
  },
  completedCard: {
    border: "1px solid #e5e7eb",
    backgroundColor: "#d1fae5 !important",
    boxShadow: "0 4px 12px rgba(34, 197, 94, 0.3) !important",
    position: "relative",
    "&:hover": {
      backgroundColor: "#c7f9d0 !important",
      boxShadow: "0 6px 16px rgba(34, 197, 94, 0.4) !important"
    }
  },
  "@keyframes blink": {
    "0%, 50%": {
      opacity: 1,
      boxShadow: "0 4px 12px rgba(78, 67, 214, 0.3)"
    },
    "51%, 100%": {
      opacity: 0.9,
      boxShadow: "0 2px 8px rgba(78, 67, 214, 0.1)"
    }
  },
  "@keyframes blinkLine": {
    "0%, 100%": {
      opacity: 0.5
    },
    "50%": {
      opacity: 1
    }
  }

})) 