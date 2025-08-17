import React, { useState, useEffect } from "react"
import { AddPatient, CalenderDatePicker, PatientHealthDataModal } from "components"
import NewDoctorModal from "../../../components/Modals/NewDoctorModal"
import NurseCard from "./NurseCard"
import moment from "moment"
import { useSelector } from "react-redux"
import appointment_popup from "assets/icons/appointment_popup.svg"
import Prescription from "./Prescription"
import NewStatCard from "./NewStatCard"
import FollowUpPopOver from "./followupPopOver"
import { API, NetworkManager } from "network/core"
import { Toast } from "helpers/toasts/toastHelper"
import TentativePatientPopOver from "./TentativePatientPopOver"
import { 
  Clock, 
  Calendar, 
  Plus, 
  Eye, 
  Heart, 
  Activity,
  User,
  CheckCircle,
  AlertCircle,
  FileText,
  ChevronRight
} from "lucide-react"

const PatientList = ({
  date,
  setDate,
  patientList,
  timeSlots,
  search,
  getAppointments,
  isPrescriptionOpen,
  followUpPatientList,
  tentativePatientList,
  stats,
  doctors,
  shouldFilterAppointments = false,
  shouldOrganizeByDoctor = false,
  userType = null
}) => {
  
  // Debug doctor names
  if (doctors && doctors.length > 0) {
    doctors.forEach((doctor, index) => {
    })
  }

  const headerData = useSelector((state) => state?.userData.userData?.details)
  const doctorId = useSelector((state) => state?.userData?.userData?.matchedDoctor?._id)
  const fullUserData = useSelector((state) => state?.userData?.userData)

  const holidays = headerData?.holiday
  const { tpp } = headerData || {}
  const [openAddPatient, setOpenAddPatient] = useState(false)
  const [openDoctorsModal, setOpenDoctorsModal] = useState(false)
  const [timeToAdd, setTimetoAdd] = useState(null)
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [amount, setAmount] = useState(0)
  const { checkedInPatient: activePactient } = useSelector((store) => store.checkInActive)
  const [checkedInPatient, setCheckedInPatient] = useState(activePactient)
  const [deseases, setDeases] = useState({ deseas: "", bp: "", suger: "", decsription: "" })
  const [particular, setParticular] = useState([
    {
      item: "",
      qtyUsed: "",
      charge_per_item: ""
    }
  ])

  const [prescription, setPrescription] = useState([
    {
      presc: "",
      drug: "",
      unit: "",
      brkPre: false,
      brkPost: false,
      lunchPre: false,
      lunchPost: false,
      dnPre: false,
      dnPost: false,
      bBed: false
    }
  ])
  
  const [anchorEl, setAnchorEl] = useState(null)
  const [tentPopUP, setTentPopUP] = useState(null)
  const [draggedAppointment, setDraggedAppointment] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [openHealthDataModal, setOpenHealthDataModal] = useState(false)
  const [selectedPatientForHealth, setSelectedPatientForHealth] = useState(null)
  const [isViewMode, setIsViewMode] = useState(false)

  useEffect(() => {
    if (activePactient?.appointmentId) getAppointments()
  }, [activePactient?.appointmentId, activePactient?.appointmentStatus])
  
  useEffect(() => {
  }, [patientList])

  useEffect(() => {
    if (!checkedInPatient) {
      getAppointmentWithstatusTwo()
    }
  }, [])

  useEffect(() => {
    if (checkedInPatient) {
      setOpenDoctorsModal(checkedInPatient?.appointmentStatus == 2)
    }
  }, [checkedInPatient])

  useEffect(() => {
    if (activePactient?.appointmentStatus < 2) {
      setCheckedInPatient({})
    } else {
      setCheckedInPatient(activePactient)
    }
  }, [activePactient?.appointmentStatus])

  const getAppointmentWithstatusTwo = async () => {
    const instance = NetworkManager(API.APPOINTMENT.APPOINTMENT_2)
    const result = await instance.request({}, { date: date })
    const activePatient = result?.data?.data[0]?.appointments
    setCheckedInPatient({
      ...activePatient,
      appointmentStatus: activePatient?.status,
      appointmentId: activePatient?._id
    })
  }

  // Helper function to reorganize patientList to include off-slot appointments
  const reorganizePatientList = () => {
    
    if (!patientList || patientList.size === 0) {
      return patientList
    }
    
    const reorganized = new Map()
    
    // First, copy existing time slots
    patientList.forEach((appointments, time) => {
      reorganized.set(time, [...appointments])
    })
    
    // Now add off-slot appointments to their own time slots
    patientList.forEach((appointments, slotTime) => {
      appointments.forEach(appointment => {
        if (appointment.appointmentTime && appointment.appointmentTime !== slotTime) {
          // This is an off-slot appointment
          const offSlotTime = appointment.appointmentTime
          
          if (!reorganized.has(offSlotTime)) {
            reorganized.set(offSlotTime, [])
          }
          
          // Add to the off-slot time if not already there
          const existingAppointments = reorganized.get(offSlotTime)
          const alreadyExists = existingAppointments.some(existing => 
            existing._id === appointment._id || 
            existing.appointmentId === appointment.appointmentId
          )
          
          if (!alreadyExists) {
            existingAppointments.push(appointment)
          }
        }
      })
    })
    
    // Filter appointments if user is a doctor and shouldFilterAppointments is true
    if (shouldFilterAppointments && doctorId) {
      const filtered = new Map()
      
      reorganized.forEach((appointments, time) => {
        const filteredAppointments = appointments.filter(appointment => {
          const matches = appointment.doctorId === doctorId || 
                         appointment.doctorId === doctorId?.toString() || 
                         appointment.doctorId?.toString() === doctorId
          
          return matches
        })
        
        if (filteredAppointments.length > 0) {
          filtered.set(time, filteredAppointments)
        }
      })
      
      return filtered
    }
    
    // For admin/hospital users: just return the original structure but ensure all appointments are visible
    if (shouldOrganizeByDoctor && doctors && doctors.length > 0) {
      return reorganized
    }
    
    return reorganized
  }

  const generateDoctorTimeSlots = () => {
    
    if (!doctors.length || !timeSlots || !timeSlots.length) {
      return []
    }
    
    const doctorTimeSlots = []
    
    // First, collect all unique appointment times from the data
    const allAppointmentTimes = new Set()
    if (patientList && patientList.size > 0) {
      patientList.forEach((appointments, time) => {
        appointments.forEach(appointment => {
          if (appointment.appointmentTime) {
            allAppointmentTimes.add(appointment.appointmentTime)
          }
        })
      })
    }
    
    const allTimes = [...timeSlots]
    
    // Only add off-slot times that actually have appointments
    allAppointmentTimes.forEach(appointmentTime => {
      if (!timeSlots.includes(appointmentTime)) {
        // Check if this off-slot time actually has appointments
        const hasAppointments = Array.from(patientList.values()).some(appointments => 
          appointments.some(appt => appt.appointmentTime === appointmentTime)
        )
        
        if (hasAppointments) {
          allTimes.push(appointmentTime)
        }
      }
    })
    
    // Filter out empty off-slot times from patientList
    const filteredTimes = allTimes.filter(time => {
      if (timeSlots.includes(time)) {
        return true // Keep standard times
      } else {
        // For off-slot times, only keep if they have actual appointments
        const hasAppointments = Array.from(patientList.values()).some(appointments => 
          appointments.some(appt => appt.appointmentTime === time)
        )
        return hasAppointments
      }
    })
    allTimes.length = 0
    filteredTimes.forEach(time => allTimes.push(time))
    
    // Sort all times chronologically
    allTimes.sort((a, b) => moment(a, "HH:mm").diff(moment(b, "HH:mm")))
    
    // Generate time slots for all times (standard + off-slot)
    allTimes.forEach((time, timeIndex) => {
      const isStandardTime = timeSlots.includes(time)
      
      doctors.forEach((doctor, doctorIndex) => {
        doctorTimeSlots.push({
          time,
          doctor,
          slotIndex: 0,
          timeIndex,
          doctorIndex,
          key: `${time}-${doctor._id}`,
          isOffSlot: !isStandardTime
        })
      })
      
      if (timeIndex < allTimes.length - 1) {
        doctorTimeSlots.push({
          type: 'separator',
          key: `separator-${time}-${timeIndex}`
        })
      }
    })
    
    return doctorTimeSlots
  }

  const handleDragStart = (e, appointment) => {
    try {
      e.dataTransfer.setData('application/json', JSON.stringify(appointment))
      e.dataTransfer.effectAllowed = 'move'
      setDraggedAppointment(appointment)
      setIsDragging(true)
    } catch (error) {
      // Handle drag start error silently
    }
  }

  const handleDragEnd = (e) => {
    setIsDragging(false)
    setDraggedAppointment(null)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = async (e, targetTime, targetDoctor) => {
    e.preventDefault()
    
    try {
      const appointmentData = e.dataTransfer.getData('application/json')
      if (!appointmentData) {
        return
      }

      const appointment = JSON.parse(appointmentData)

      if (!appointment._id) {
        return
      }

      if (appointment.appointmentTime === targetTime && appointment.doctorId === targetDoctor._id) {
        return
      }

      const instance = NetworkManager(API.APPOINTMENT.CHANGE_STATUS)
      const payload = {
        appointmentId: appointment._id,
        appointmentTime: targetTime,
        doctorId: targetDoctor._id
      }

      const response = await instance.request(payload)

      if (response?.data?.status) {
        Toast.success("Appointment Updated Successfully")
        getAppointments()
      } else {
        Toast.error("Update Failed")
      }
    } catch (error) {
      Toast.error('Failed to update appointment')
    }
  }

  const handleCloseAddPatient = () => {
    setOpenAddPatient(false)
    setTimetoAdd(null)
    setSelectedDoctor(null)
    getAppointments()
  }

  const handleCloseDoctorsModal = () => {
    setOpenDoctorsModal(false)
    getAppointments()
  }

  const handleOpenDoctorsModal = () => {
    setOpenDoctorsModal(true)
  }

  const handleOpenAddPatient = (time, doctor = null) => {
    setOpenAddPatient(true)
    time && setTimetoAdd(time)
    if (doctor) {
      setSelectedDoctor(doctor)
    }
  }

  const handleOpenHealthDataModal = async (patient, viewMode = false) => {
    try {
      // Check if we have the required data
      if (!patient.patientId) {
        Toast.error("Patient ID not found")
        return
      }
      
      // Try different possible paths for hospital ID
      let hospitalId = fullUserData?._id || fullUserData?.hospitalId || headerData?._id || headerData?.hospitalId
      
      if (!hospitalId) {
        Toast.error("Hospital ID not found")
        return
      }
      
      // Always fetch fresh patient data to ensure we have the latest
      const instance = NetworkManager(API.PATIENT.GET_PATIENT_DETAILS)
      
      // For GET requests, we need to send hospitalId in query params, not body
      const requestParams = { 
        patientId: patient.patientId,
        hospitalId: hospitalId
      }
      
      const response = await instance.request({}, requestParams)
      
      if (response?.data?.status && response.data.data) {
        let patientData = response.data.data
        
        // Handle case where patientData might be an array
        if (Array.isArray(patientData)) {
          patientData = patientData[0] // Take the first patient if it's an array
        }
        
        // Merge the fetched data with the appointment data
        const enrichedPatient = {
          ...patient,
          vitalSigns: patientData.vitalSigns || {
            bloodPressure: [],
            bloodSugar: [],
            weight: [],
            height: [],
            temperature: [],
            pulse: []
          },
          medicalHistory: patientData.medicalHistory || []
        }
        
        setSelectedPatientForHealth(enrichedPatient)
      } else {
        // Use the appointment data as is
        setSelectedPatientForHealth(patient)
      }
      
      setIsViewMode(viewMode)
      setOpenHealthDataModal(true)
    } catch (error) {
      Toast.error("Error fetching patient data")
      // Fallback to using appointment data
      setSelectedPatientForHealth(patient)
      setIsViewMode(viewMode)
      setOpenHealthDataModal(true)
    }
  }

  const handleCloseHealthDataModal = () => {
    setOpenHealthDataModal(false)
    setSelectedPatientForHealth(null)
    setIsViewMode(false)
  }

  const handleSaveHealthData = async (healthData) => {
    try {
      if (!selectedPatientForHealth?.patientId) {
        Toast.error("Patient ID not found")
        return
      }

      // Get hospital ID for the update request
      const hospitalId = fullUserData?._id || fullUserData?.hospitalId || headerData?._id || headerData?.hospitalId
      
      if (!hospitalId) {
        Toast.error("Hospital ID not found for update request")
        return
      }
      
      const instance = NetworkManager(API.PATIENT.UPDATE_PATIENT)
      const payload = {
        patientId: selectedPatientForHealth.patientId,
        hospitalId: hospitalId,
        vitalSigns: healthData.vitalSigns,
        medicalHistory: healthData.medicalHistory
      }

      const response = await instance.request(payload)
      
      if (response?.data?.status) {
        Toast.success("Patient health data updated successfully!")
        handleCloseHealthDataModal()
      } else {
        Toast.error("Failed to update health data")
      }
    } catch (error) {
      Toast.error("Error updating health data")
    }
  }

  const handleOpenPopOver = (event) => {
    setAnchorEl(event.currentTarget)
  }

  const handleOpenTentativePopOver = (event) => {
    setTentPopUP(event.currentTarget)
  }

  const getSafeStatValue = (statValue) => {
    if (typeof statValue === 'object' || statValue === null || statValue === undefined) {
      return '-'
    }
    return statValue
  }

  return (
    <div className="w-full max-w-md lg:max-w-lg xl:max-w-xl bg-gray-50 rounded-lg p-4">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-gray-900">Today's Schedule</h2>
          
          {tentativePatientList?.length > 0 && (
            <button
              onClick={(e) => handleOpenTentativePopOver(e)}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-150"
              title={`${tentativePatientList.length} tentative patients`}
            >
              <Clock className="w-5 h-5" />
            </button>
          )}
          
          {followUpPatientList?.length > 0 && (
            <button
              onClick={(e) => handleOpenPopOver(e)}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-150"
              title={`${followUpPatientList.length} follow-up patients`}
            >
              <FileText className="w-5 h-5" />
            </button>
          )}
        </div>

        <CalenderDatePicker date={date} setDate={setDate} holidays={holidays} />
      </div>

      {/* Stats Display */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <NewStatCard
          className="col-span-1"
          heading="Total"
          value={getSafeStatValue(stats?.totalAppointments)}
          isLast={false}
        />
        <NewStatCard
          className="col-span-1"
          heading="Waiting"
          value={getSafeStatValue(stats?.waitingAppointments)}
          isLast={false}
        />
        <NewStatCard
          className="col-span-1"
          heading="Done"
          value={getSafeStatValue(stats?.doneAppointments)}
          isLast={false}
        />
        <NewStatCard
          className="col-span-1"
          heading="Follow Ups"
          value={getSafeStatValue(stats?.totalFollowups)}
          isLast={true}
        />
      </div>

      {/* Appointments Container */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        
        {doctors.length > 0 && timeSlots && timeSlots.length > 0 ? (
          <div className="p-2">
            {generateDoctorTimeSlots().map((item, index) => {
              if (item.type === 'separator') {
                return (
                  <div key={item.key} className="flex justify-center py-1">
                    <div className="w-full h-px bg-gray-200"></div>
                  </div>
                )
              }

              const { time, doctor } = item
              const isCurrentAppointment = moment().isBetween(
                moment(time, "HH:mm"),
                moment(time, "HH:mm").add(tpp || 10, "minutes")
              )
              
              let appointment = null
              let hasAppointmentForDoctor = false
              
              if (patientList && patientList.size > 0) {
                // Use reorganized patientList to include off-slot appointments
                const reorganizedList = reorganizePatientList()
                const timeAppointments = reorganizedList.get(time) || []
                
                // For all users: look for appointments for this specific doctor at this time
                for (const appt of timeAppointments) {
                  if (appt.doctorId === doctor._id || appt.doctorId === doctor._id?.toString() || appt.doctorId?.toString() === doctor._id) {
                    appointment = appt
                    hasAppointmentForDoctor = true
                    break
                  }
                }
                
                // If no direct match, check for off-slot appointments at this specific time
                if (!hasAppointmentForDoctor) {
                  // First, let's see all appointments for this specific time across all doctors
                  const allAppointmentsForTime = []
                  reorganizedList.forEach((appointments, slotTime) => {
                    appointments.forEach(appt => {
                      if (appt.appointmentTime === time) {
                        allAppointmentsForTime.push(appt)
                      }
                    })
                  })
                  
                  // Now check if any of these appointments can be assigned to this doctor
                  for (const appt of allAppointmentsForTime) {
                    // For off-slot appointments, show them for all doctors (or specific doctor if assigned)
                    if (!appt.doctorId || appt.doctorId === doctor._id || appt.doctorId === doctor._id?.toString() || appt.doctorId?.toString() === doctor._id) {
                      appointment = appt
                      hasAppointmentForDoctor = true
                      break
                    }
                  }
                }
              }

              if (!hasAppointmentForDoctor) {
                // For off-slot times, only show blank cards if this doctor has appointments at this time
                if (item.isOffSlot) {
                  // Check if this doctor has any appointments at this off-slot time
                  const reorganizedList = reorganizePatientList()
                  let doctorHasAppointmentsAtTime = false
                  
                  // Check if this doctor has appointments at this time
                  doctorHasAppointmentsAtTime = Array.from(reorganizedList.values()).some(appointments => 
                    appointments.some(appt => 
                      appt.doctorId === doctor._id || 
                      appt.doctorId === doctor._id?.toString() || 
                      appt.doctorId?.toString() === doctor._id
                    ) && 
                    appointments.some(appt => appt.appointmentTime === time)
                  )
                  
                  if (!doctorHasAppointmentsAtTime) {
                    return null // Don't show this off-slot slot for this doctor
                  }
                }
                
                // Check if this time slot has appointments for other doctors
                const reorganizedList = reorganizePatientList()
                const timeAppointments = reorganizedList.get(time) || []
                
                // Check if there are any appointments for other doctors at this time
                let hasOtherDoctorAppointments = false
                if (shouldOrganizeByDoctor) {
                  // For hospital users: check if there are appointments for other doctors at this time
                  const otherDoctorAppointments = []
                  reorganizedList.forEach((appointments, slotTime) => {
                    if (slotTime === time) {
                      appointments.forEach(appt => {
                        if (appt.doctorId !== doctor._id && appt.doctorId !== doctor._id?.toString() && appt.doctorId?.toString() !== doctor._id) {
                          otherDoctorAppointments.push(appt)
                        }
                      })
                    }
                  })
                  hasOtherDoctorAppointments = otherDoctorAppointments.length > 0
                } else {
                  // Handle old structure
                  hasOtherDoctorAppointments = timeAppointments.length > 0
                }
                
                return (
                  <div
                    key={item.key}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, time, doctor)}
                    className={`bg-gray-50 rounded-lg border border-gray-200 p-3 mb-2 transition-all duration-150 hover:shadow-md ${
                      isDragging ? 'border-blue-400 bg-blue-50 scale-105' : ''
                    }`}
                    style={{
                      borderLeft: `4px solid ${doctor.details?.color || '#6b7280'}`
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-700">
                          {moment(time, "HH:mm").format("hh:mm A")}
                        </span>
                        {item.isOffSlot && (
                          <span className="text-xs text-red-500 bg-red-50 px-2 py-1 rounded-full">
                            Off-slot
                          </span>
                        )}
                        {hasOtherDoctorAppointments && (
                          <span className="text-xs text-blue-500 bg-blue-50 px-2 py-1 rounded-full">
                            Has appointments
                          </span>
                        )}
                      </div>
                      
                      <button
                        onClick={() => handleOpenAddPatient(time, doctor)}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:border-gray-400 transition-colors duration-150"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Add
                      </button>
                    </div>
                  </div>
                )
              }

              if (hasAppointmentForDoctor) {
                const {
                  patientId,
                  appointemntTime,
                  status,
                  treatment,
                  paymentStatus,
                  paymentMode,
                  patient,
                  _id
                } = appointment
                const { name, mobileNumber } = patient || {}
                
                if (typeof appointment !== 'object' || appointment === null) {
                  return null
                }
                
                if (typeof name === 'object' || typeof mobileNumber === 'object') {
                  return null
                }
                
                if (
                  search &&
                  !name?.concat(mobileNumber)?.toLowerCase()?.includes(search?.toLowerCase())
                ) {
                  return null
                }

                if (appointment?.status !== undefined && appointment?.status >= 0 && appointment?.status <= 3) {
                  return (
                    <div
                      key={_id}
                      draggable={true}
                      onDragStart={(e) => handleDragStart(e, appointment)}
                      onDragEnd={handleDragEnd}
                      className={`mb-2 transition-all duration-150 ${
                        appointment.status === 2 ? 'ring-2 ring-blue-200 bg-blue-50' : ''
                      } ${
                        appointment.status === 3 ? 'ring-2 ring-green-200 bg-green-50' : ''
                      }`}
                      style={{
                        opacity: isDragging && draggedAppointment?._id === _id ? 0.5 : 1,
                        transform: isDragging && draggedAppointment?._id === _id ? 'rotate(2deg)' : 'none'
                      }}
                    >
                      <NurseCard
                        key={_id}
                        treatment={typeof treatment === 'object' ? 'Treatment' : treatment}
                        name={typeof name === 'object' ? 'Unknown' : name}
                        id={patientId}
                        appointmentId={_id}
                        time={appointemntTime || time}
                        patient_id={patientId}
                        mobile={typeof mobileNumber === 'object' ? '' : mobileNumber}
                        status={status}
                        date={date}
                        payment_status={paymentStatus}
                        payment_mode={paymentMode}
                        getAppointments={getAppointments}
                        allowref={isCurrentAppointment}
                        amount={typeof amount === 'object' ? 0 : amount}
                        handleOpenAddPatient={() => handleOpenAddPatient(time)}
                        db_id={_id}
                        setOpenDoctorsModal={setOpenDoctorsModal}
                        checkedInPatient={checkedInPatient}
                        userType={userType}
                        doctorColor={doctor.details?.color || '#6b7280'}
                        onOpenHealthData={handleOpenHealthDataModal}
                        patient={appointment}
                      />
                    </div>
                  )
                }
              }
              
              return null
            })}
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="text-gray-400 mb-3">
              <Calendar className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-600">
              {doctors.length === 0 ? 'No doctors found' : 'No time slots available'}
            </p>
          </div>
        )}
      </div>

      {/* Modals */}
      {openAddPatient && (
        <AddPatient
          timeToAdd={timeToAdd}
          selectedDoctor={selectedDoctor}
          open={openAddPatient}
          patientId={-1}
          handleClose={handleCloseAddPatient}
          date={date}
        />
      )}
      
      {openDoctorsModal && userType !== "compounder" && doctorId === checkedInPatient?.doctorId && (
        <NewDoctorModal
          open={openDoctorsModal}
          handleClose={handleCloseDoctorsModal}
          checkedInPatient={checkedInPatient}
          particular={particular}
          setParticular={setParticular}
          prescription={prescription}
          setPrescription={setPrescription}
          deseases={deseases}
          setDeases={setDeases}
          date={date}
          setDate={setDate}
          getAppointments={getAppointments}
          setAmount={setAmount}
          setCheckedInPatient={setCheckedInPatient}
        />
      )}
      
      {checkedInPatient?.appointmentStatus === 2 &&
        userType !== "compounder" &&
        doctorId === checkedInPatient?.doctorId && (
          <div className="fixed top-10 right-0 cursor-pointer z-50" onClick={handleOpenDoctorsModal}>
            <img src={appointment_popup} alt="appointment popup" />
          </div>
        )}

      {isPrescriptionOpen && <Prescription />}
      
      <FollowUpPopOver
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        followUpPatientList={followUpPatientList}
        date={date}
        getAppointments={getAppointments}
      />

      <TentativePatientPopOver
        tentPopUP={tentPopUP}
        setTentPopUP={setTentPopUP}
        tentativePatientList={tentativePatientList}
        date={date}
        getAppointments={getAppointments}
      />

      {/* Patient Health Data Modal */}
      {openHealthDataModal && selectedPatientForHealth && (
        <PatientHealthDataModal
          open={openHealthDataModal}
          handleClose={handleCloseHealthDataModal}
          patientData={{
            vitalSigns: selectedPatientForHealth.vitalSigns || {
              bloodPressure: [],
              bloodSugar: [],
              weight: [],
              height: [],
              temperature: [],
              pulse: []
            },
            medicalHistory: selectedPatientForHealth.medicalHistory || []
          }}
          onSave={handleSaveHealthData}
          patientId={selectedPatientForHealth.patientId}
          isViewMode={isViewMode}
        />
      )}
    </div>
  )
}

export default PatientList
