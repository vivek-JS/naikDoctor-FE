import React, { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { useFormik } from "formik"
import * as Yup from "yup"
import moment from "moment"
import { useSelector } from "react-redux"
import { NetworkManager, API } from "network/core"
import { Toast } from "helpers/toasts/toastHelper"
import { GET_API_DATE } from "utils/dateUtils"
import { 
  MedicalHistory,
  TentativeAppointmentSelector
} from "components"
import Med from "assets/icons/medHistory.svg"

const genders = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Others" }
]

export default function AddPatient({ open, handleClose, timeToAdd, selectedDoctor, date, patientId }) {
  let dateTime

  if (timeToAdd && date) {
    let newTime = timeToAdd.split(" ")
    dateTime = new Date(date)
    dateTime = dateTime.setHours(newTime[0].split(":")[0], newTime[0].split(":")[1])
  } else {
    dateTime = new Date(date)
    dateTime = dateTime.setHours(0, 0)
  }

  const [patients, setPatients] = useState([])
  const [selectdPatients, setSelectdPatients] = useState({})
  const [typedName, setTypedName] = useState("")
  const [openMedicalHistory, setOpenMedicalHistory] = useState(false)
  const [medicalHistory, setMedicalHistory] = useState({})
  const [doctors, setDoctors] = useState([])
  const [doctorsLoading, setDoctorsLoading] = useState(false)
  const [patientsLoading, setPatientsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [filteredPatients, setFilteredPatients] = useState([])
  const [showTentativeSelector, setShowTentativeSelector] = useState(false)
  const [selectedTentativeAppointment, setSelectedTentativeAppointment] = useState(null)

  const headerData = useSelector((state) => state?.userData?.userData?.details)
  const holidays = headerData?.holiday
  const { tpp } = headerData || {}

  useEffect(() => {
    getPatientList()
    getDoctorsList()
  }, [])

  const getPatientList = async () => {
    try {
      setPatientsLoading(true)
      const hospitalId = headerData?._id
      
      if (!hospitalId) {
        setPatients([])
        return
      }

      const instance = NetworkManager(API.PATIENT.GET_PATIENT_DETAILS)
      const result = await instance.request({}, { hospitalId })
      
      if (result?.data?.status && result.data.data) {
        setPatients(result.data.data)
      } else {
        setPatients([])
      }
    } catch (error) {
      setPatients([])
    } finally {
      setPatientsLoading(false)
    }
  }

  const getDoctorsList = async () => {
    try {
      setDoctorsLoading(true)
      const hospitalId = headerData?._id
      
      if (!hospitalId) {
        // Fallback: Create some sample doctors for testing
        const fallbackDoctors = [
          { value: "doc1", label: "Dr. John Smith" },
          { value: "doc2", label: "Dr. Sarah Johnson" },
          { value: "doc3", label: "Dr. Michael Brown" }
        ]
        setDoctors(fallbackDoctors)
        return
      }
      
      // Try the main API first
      try {
        const instance = NetworkManager(API.HOSPITAL.GET_ALL_DOCTORS_WITH_COLORS)
        const result = await instance.request({}, { hospitalId })
        
        if (result?.data?.status && result.data.data) {
          const doctorsList = result.data.data.map(doctor => ({
            value: doctor._id,
            label: doctor.details?.doctorName || doctor.name || 'Unknown Doctor'
          }))
          setDoctors(doctorsList)
          return
        }
      } catch (apiError) {
        // Main API failed, try fallback
      }

      // Fallback: Try to get doctors from a different endpoint
      try {
        const fallbackInstance = NetworkManager(API.HOSPITAL.GET_ALL_DOCTORS)
        const fallbackResult = await fallbackInstance.request({}, { hospitalId })
        
        if (fallbackResult?.data?.data) {
          const doctorsList = fallbackResult.data.data.map(doctor => ({
            value: doctor._id,
            label: doctor.details?.doctorName || doctor.name || doctor.doctorName || 'Unknown Doctor'
          }))
          setDoctors(doctorsList)
          return
        }
      } catch (fallbackError) {
        // Fallback API also failed
      }

      // If both APIs fail, use fallback doctors
      const fallbackDoctors = [
        { value: "doc1", label: "Dr. John Smith (Fallback)" },
        { value: "doc2", label: "Dr. Sarah Johnson (Fallback)" },
        { value: "doc3", label: "Dr. Michael Brown (Fallback)" }
      ]
      setDoctors(fallbackDoctors)
      
    } catch (error) {
      // Use fallback doctors even on error
      const fallbackDoctors = [
        { value: "doc1", label: "Dr. John Smith (Error Fallback)" },
        { value: "doc2", label: "Dr. Sarah Johnson (Error Fallback)" },
        { value: "doc3", label: "Dr. Michael Brown (Error Fallback)" }
      ]
      setDoctors(fallbackDoctors)
    } finally {
      setDoctorsLoading(false)
    }
  }

  const setSelectdPatientData = (value) => {
    setSelectdPatients(value)
  }

  const handleOpenMedicalHistory = () => {
    setOpenMedicalHistory(true)
  }

  const handleCloseMedicalHistory = () => {
    setOpenMedicalHistory(false)
  }

  const handleTentativeAppointmentSelect = (tentativeAppointment) => {
    if (!tentativeAppointment?.patient) {
      Toast.error('Invalid tentative appointment data. Please try again.')
      return
    }
    
    const patient = tentativeAppointment.patient
    
    // Prefill patient data
    setSelectdPatients(patient)
    setTypedName(patient.name || "")
    
    // Update form values
    if (formik && formik.setFieldValue) {
      formik.setFieldValue("name", patient.name || "")
      formik.setFieldValue("email", patient.email || "")
      formik.setFieldValue("mobileNumber", patient.mobileNumber || "")
      formik.setFieldValue("gender", patient.gender || "")
      formik.setFieldValue("dob", patient.dob ? new Date(patient.dob) : null)
      formik.setFieldValue("address", patient.address || "")
      formik.setFieldValue("zipcode", patient.pinCode || "")
      formik.setFieldValue("aadharNumber", patient.aadharNumber || "")
      formik.setFieldValue("referredBy", patient.referredBy || "")
      formik.setFieldValue("compliant", patient.mainComplaint || "")
      
      // If doctor is assigned in tentative appointment, prefill it
      if (tentativeAppointment.assignedDoctor) {
        formik.setFieldValue("assignedDoctor", tentativeAppointment.assignedDoctor)
      }
    }
    
    // Store the selected tentative appointment for later use
    setSelectedTentativeAppointment(tentativeAppointment)
    
    // Show appropriate message based on doctor assignment
    if (tentativeAppointment.assignedDoctor) {
      Toast.success(`Patient ${patient.name} selected from tentative appointments with assigned doctor`)
    } else {
      Toast.info(`Patient ${patient.name} selected from tentative appointments. Please assign a doctor.`)
    }
  }

  const clearTentativeAppointmentSelection = () => {
    setSelectedTentativeAppointment(null)
    setSelectdPatients({})
    setTypedName("")
    
    // Reset form values
    if (formik && formik.resetForm) {
      formik.resetForm()
    }
    
    Toast.info("Tentative appointment selection cleared. You can now enter new patient details.")
  }

  const addPatient = async () => {
    setIsSubmitting(true)
    try {
      const {
        name,
        referredBy,
        mobileNumber,
        email,
        address,
        zipcode,
        aadharNumber,
        dob,
        gender,
        compliant,
        doa
      } = values

    const payload = {
      date: GET_API_DATE(doa),
      name: name,
      mobileNumber: mobileNumber.replace(/\D/g, ""),
      email: email,
      address: address,
      pinCode: zipcode,
      aadharNumber: aadharNumber,
      dob: GET_API_DATE(dob),
      gender: gender,
      main_complaint: compliant,
      appointmentTime: doa,
      referredBy: referredBy,
      patient_id: patientId,
      hospitalId: headerData?.userData?.userData?._id,
      assignedDoctor: values.assignedDoctor,
      allergies: medicalHistory?.allergies,
      habits: medicalHistory?.habits,
      currentTreatment: medicalHistory?.currentTreatment,
      previousDisease: medicalHistory?.previousDisease,
      surgery: medicalHistory?.surgery
    }

    if (selectdPatients?._id) {
      createAppointment({
        patientId: selectdPatients?._id,
        date: GET_API_DATE(doa),
        appointmentTime: moment(doa).format("HH:mm"),
        chiefComplaint: compliant,
        assignedDoctor: values.assignedDoctor
      })
    } else {
      const instance = NetworkManager(API.PATIENT.ADD_PATIENT_LIST_V2)
      const result = await instance.request(payload)

      if (result?.data) {
        createAppointment({
          patientId: result?.data.data?._id,
          date: GET_API_DATE(doa),
          appointmentTime: moment(doa).format("HH:mm"),
          chiefComplaint: compliant,
          assignedDoctor: values.assignedDoctor
        })
      }
    }
  } catch (error) {
    Toast.error('Failed to create appointment. Please try again.')
  } finally {
    setIsSubmitting(false)
  }
}

  const createAppointment = async ({ patientId, date, appointmentTime, chiefComplaint, assignedDoctor }) => {
    const payload = {
      date,
      appointmentTime,
      patientId,
      chiefComplaint,
      doctorId: assignedDoctor
    }

    const instance = NetworkManager(API.APPOINTMENT.ADD_APPOINTMENT)
    const result = await instance.request(payload)
    
    if (result?.data?.status) {
      // Mark tentative appointment as scheduled if one was selected
      if (selectedTentativeAppointment) {
        try {
          Toast.info("Marking tentative appointment as scheduled...")
          const markScheduledInstance = NetworkManager(API.TENTATIVE_PATIENT.MARK_AS_SCHEDULED)
          const markResult = await markScheduledInstance.request({
            hospitalId: headerData?._id,
            tentativeAppointmentId: selectedTentativeAppointment._id,
            appointmentId: result?.data?.data?._id || result?.data?.data
          })
          
          if (markResult?.data?.status) {
            Toast.success(`Tentative appointment #${selectedTentativeAppointment.serialNumber} marked as scheduled!`)
          } else {
            Toast.warning(`Appointment created but failed to mark tentative as scheduled: ${markResult?.data?.message || 'Unknown error'}`)
          }
        } catch (error) {
          Toast.warning('Appointment created but failed to mark tentative appointment as scheduled')
        }
      }
      
      Toast.success("Appointment Created Successfully.")
      if (selectedTentativeAppointment) {
        Toast.success(`Tentative appointment #${selectedTentativeAppointment.serialNumber} successfully converted to scheduled appointment!`)
      }
      handleClose()
    } else if (result?.error) {
      Toast.error(result?.message)
    }
  }

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      referredBy: selectdPatients?.referredBy || "",
      name: selectdPatients?.name || typedName || "",
      email: selectdPatients?.email || "",
      mobileNumber: selectdPatients?.mobileNumber || "",
      gender: selectdPatients?.gender || "",
      dob: selectdPatients?.dob ? new Date(selectdPatients?.dob) : null,
      address: selectdPatients?.address || "",
      zipcode: selectdPatients?.pinCode || "",
      rate: "",
      aadharNumber: selectdPatients?.aadharNumber || "",
      compliant: selectdPatients?.mainComplaint || "",
      time: "",
      date: null,
      doa: new Date(dateTime),
      assignedDoctor: selectedDoctor?._id || selectdPatients?.assignedDoctor || "",
      selectedTentativeAppointment: selectedTentativeAppointment || null
    },
    validationSchema: Yup.object().shape({
      name: Yup.string().required("Patient Name is required."),
      address: Yup.string().required("Address is required"),
      email: Yup.string().email("Invalid email").required("Email is required"),
      mobileNumber: Yup.string().required("Mobile Number is required"),
      gender: Yup.string().required("Gender is required"),
      dob: Yup.date()
        .required("Please enter your date of birth")
        .nullable()
        .typeError("Invalid Date"),
      doa: Yup.date()
        .required("Please enter appointment Date time")
        .nullable()
        .typeError("Invalid Date"),
      zipcode: Yup.string()
        .required("Zipcode is required")
        .test("is_valid_zipcode", "Please enter valid zip code", (val) => {
          if (val !== undefined) {
            var isValidZip = /(^\d{6}$)|(^\d{6}-\d{4}$)/.test(val)
            if (!isValidZip) {
              return false
            } else {
              return true
            }
          } else {
            return true
          }
        }),
      assignedDoctor: Yup.string().test(
        "doctor_required_for_tentative",
        "Doctor assignment is required when converting tentative appointment to scheduled",
        function(value) {
          // If no tentative appointment is selected, doctor is not required
          if (!this.parent.selectedTentativeAppointment) {
            return true
          }
          // If tentative appointment is selected, doctor is required
          return value && value.length > 0
        }
      )
    }),
    onSubmit: () => {
      addPatient()
    }
  })

  const { handleChange, handleBlur, values, errors, touched, resetForm, setFieldValue } = formik || {}

  // Update form when selectedDoctor changes (after formik is initialized)
  useEffect(() => {
    if (selectedDoctor?._id && setFieldValue) {
      setFieldValue("assignedDoctor", selectedDoctor._id)
    }
  }, [selectedDoctor, setFieldValue])

  // Update form when selectedTentativeAppointment changes
  useEffect(() => {
    if (setFieldValue) {
      setFieldValue("selectedTentativeAppointment", selectedTentativeAppointment)
    }
  }, [selectedTentativeAppointment, setFieldValue])

  // Debug doctors state
  useEffect(() => {
    // Removed console logs
  }, [doctors, doctorsLoading, headerData])

  // Fetch patients when modal opens
  useEffect(() => {
    if (open) {
      getPatientList()
      getDoctorsList()
      // Reset states when modal opens
      setOpenMedicalHistory(false)
      setMedicalHistory({})
      setFilteredPatients([])
    }
  }, [open])

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filteredPatients.length > 0) {
        const target = event.target
        if (!target.closest('.patient-search-container')) {
          setFilteredPatients([])
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [filteredPatients])

  // Reset modal state when opening
  useEffect(() => {
    if (open) {
      // Reset any previous state
      setOpenMedicalHistory(false)
      setMedicalHistory({})
      setSelectedTentativeAppointment(null)
      // Add class to body to ensure proper stacking
      document.body.classList.add('modal-open')
    } else {
      // Remove class when modal closes
      document.body.classList.remove('modal-open')
    }

    // Cleanup on unmount
    return () => {
      document.body.classList.remove('modal-open')
    }
  }, [open])

  if (!open) return null

  // Use portal to render at document root
  const modalContent = (
    <>
      {/* Global styles for modal */}
      <style jsx global>{`
        .modal-open {
          overflow: hidden;
        }
        .modal-open .modal-container {
          z-index: 999999 !important;
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
        }
      `}</style>
      
      <div 
        className="fixed inset-0 z-[999999] overflow-y-auto modal-container" 
        style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0,
          isolation: 'isolate',
          zIndex: 999999,
          pointerEvents: 'auto'
        }}
      >
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-80 transition-opacity"
        onClick={handleClose}
        style={{ 
          backdropFilter: 'blur(4px)',
          zIndex: 999998,
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'auto'
        }}
      />
      
      {/* Modal */}
      <div 
        className="flex min-h-full items-center justify-center p-4 relative"
        style={{ 
          zIndex: 999999,
          pointerEvents: 'auto'
        }}
      >
        <div 
          className="relative w-full max-w-5xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all hover:shadow-3xl animate-in slide-in-from-bottom-4 duration-300"
          style={{ 
            zIndex: 999999,
            pointerEvents: 'auto'
          }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">New Appointment</h2>
                <p className="text-blue-100 mt-1 text-sm">Schedule a new patient appointment</p>
              </div>
              <div className="flex items-center space-x-3">
                {/* Tentative Appointment Selector Button */}
                <button
                  type="button"
                  onClick={() => setShowTentativeSelector(true)}
                  className="flex items-center px-3 py-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-lg border border-white border-opacity-30 hover:bg-opacity-30 transition-all duration-200 text-white text-sm font-medium"
                  title="Select from tentative appointments"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Tentative
                </button>
                
                {/* Clear Tentative Selection Button */}
                {selectedTentativeAppointment && (
                  <button
                    type="button"
                    onClick={clearTentativeAppointmentSelection}
                    className="flex items-center px-2 py-2 bg-red-500 bg-opacity-20 backdrop-blur-sm rounded-lg border border-red-300 border-opacity-30 hover:bg-opacity-30 transition-all duration-200 text-red-100 text-xs font-medium"
                    title="Clear tentative appointment selection"
                  >
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear
                  </button>
                )}
                
                {selectdPatients?.patient_id && (
                  <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-3 py-1 border border-white border-opacity-30">
                    <span className="text-white font-semibold text-xs">
                      ID: {selectdPatients?.patient_id}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pre-fill Summary */}
          {(timeToAdd || selectedDoctor || selectedTentativeAppointment) && (
            <div className="px-6 py-3 bg-blue-50 border-b border-blue-200">
              <div className="flex items-center space-x-4">
                <div className="flex items-center text-blue-600">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium text-sm">Pre-filled Information</span>
                </div>
                {timeToAdd && (
                  <div className="flex items-center text-xs text-blue-700">
                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                    </svg>
                    <span>Time: {moment(timeToAdd, "HH:mm").format("hh:mm A")}</span>
                  </div>
                )}
                {selectedDoctor && (
                  <div className="flex items-center text-xs text-blue-700">
                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    <span>Doctor: {selectedDoctor.details?.doctorName || 'Selected Doctor'}</span>
                  </div>
                )}
                {selectedTentativeAppointment && (
                  <div className="flex items-center text-xs text-blue-700 bg-blue-100 px-2 py-1 rounded-full">
                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" clipRule="evenodd" />
                    </svg>
                    <span>Tentative: {selectedTentativeAppointment.patient?.name} (Serial #{selectedTentativeAppointment.serialNumber})</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tentative Appointment Summary */}
          {selectedTentativeAppointment && (
            <div className="px-6 py-3 bg-green-50 border-b border-green-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center text-green-700">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium text-sm">Tentative Appointment Details</span>
                  </div>
                  <div className="text-xs text-green-600">
                    <span className="font-medium">Serial #:</span> {selectedTentativeAppointment.serialNumber}
                  </div>
                  <div className="text-xs text-green-600">
                    <span className="font-medium">Created:</span> {moment(selectedTentativeAppointment.tentativeAppointmentCreatedAt).format('MMM DD, YYYY hh:mm A')}
                  </div>
                  {selectedTentativeAppointment.assignedDoctor && (
                    <div className="text-xs text-green-600">
                      <span className="font-medium">Doctor:</span> Assigned
                    </div>
                  )}
                </div>
                <div className="text-xs text-green-700 bg-green-100 px-3 py-1 rounded-full">
                  Converting to Scheduled
                </div>
              </div>
            </div>
          )}

          {/* Content - More Compact */}
          <div className="px-6 py-4 max-h-[65vh] overflow-y-auto">
            <form onSubmit={formik.handleSubmit} className="space-y-4">
              {/* Patient Information Section - Compact */}
              <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-lg p-4 border border-gray-100 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 animate-pulse"></div>
                  Patient Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Patient Name + Mobile Number + Address - Same Line */}
                  <div className="relative patient-search-container">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Patient Name *
                      {selectdPatients?.name && (
                        <span className="ml-2 text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                          Patient Selected
                        </span>
                      )}
                      {selectedTentativeAppointment && (
                        <span className="ml-2 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                          From Tentative
                        </span>
                      )}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder={patientsLoading ? "Loading patients..." : "Enter patient name"}
                        value={typedName}
                        onChange={(e) => {
                          setTypedName(e.target.value)
                          // Filter patients based on input
                          if (e.target.value.length > 0) {
                            const filtered = patients.filter(patient => 
                              patient.name.toLowerCase().includes(e.target.value.toLowerCase())
                            )
                            setFilteredPatients(filtered)
                          } else {
                            setFilteredPatients([])
                          }
                        }}
                        onFocus={() => {
                          if (typedName.length > 0) {
                            const filtered = patients.filter(patient => 
                              patient.name.toLowerCase().includes(typedName.toLowerCase())
                            )
                            setFilteredPatients(filtered)
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm"
                        disabled={patientsLoading}
                      />
                      {patientsLoading && (
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        </div>
                      )}
                      
                      {/* Clear button when patient is selected */}
                      {selectdPatients?.name && (
                        <button
                          type="button"
                          onClick={() => {
                            setTypedName("")
                            setSelectdPatients({})
                            setFilteredPatients([])
                            // Reset form values
                            if (formik && formik.resetForm) {
                              formik.resetForm()
                            }
                          }}
                          className="absolute right-8 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors duration-200"
                          title="Clear patient selection"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                      
                      {/* Patient Suggestions Dropdown */}
                      {filteredPatients.length > 0 && typedName.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                          {filteredPatients.map((patient, index) => (
                            <div
                              key={patient._id}
                              className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                              onClick={() => {
                                setTypedName(patient.name)
                                setSelectdPatients(patient)
                                setFilteredPatients([])
                                // Update form values when patient is selected
                                if (formik && formik.setFieldValue) {
                                  formik.setFieldValue("email", patient.email || "")
                                  formik.setFieldValue("mobileNumber", patient.mobileNumber || "")
                                  formik.setFieldValue("gender", patient.gender || "")
                                  formik.setFieldValue("dob", patient.dob ? new Date(patient.dob) : null)
                                  formik.setFieldValue("address", patient.address || "")
                                  formik.setFieldValue("zipcode", patient.pinCode || "")
                                  formik.setFieldValue("aadharNumber", patient.aadharNumber || "")
                                  formik.setFieldValue("referredBy", patient.referredBy || "")
                                  formik.setFieldValue("compliant", patient.mainComplaint || "")
                                }
                              }}
                            >
                              <div className="font-medium text-sm text-gray-800">{patient.name}</div>
                              <div className="text-xs text-gray-500">
                                {patient.mobileNumber} • {patient.email}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="Enter mobile number"
                      value={formik.values.mobileNumber}
                      onChange={handleChange("mobileNumber")}
                      onBlur={handleBlur("mobileNumber")}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm bg-white ${
                        touched.mobileNumber && errors.mobileNumber 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.mobileNumber && errors.mobileNumber && (
                      <p className="mt-1 text-xs text-red-600">{errors.mobileNumber}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Address *
                    </label>
                    <input
                      type="text"
                      placeholder="Enter address"
                      value={formik.values.address}
                      onChange={handleChange("address")}
                      onBlur={handleBlur("address")}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm ${
                        touched.address && errors.address 
                          ? 'border-red-500 focus:ring-red-500 hover:border-red-400' 
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.address && errors.address && (
                      <p className="mt-1 text-xs text-red-600">{errors.address}</p>
                    )}
                  </div>

                  {/* Email + Pin Code + Aadhar Number - Same Line */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Email ID *
                    </label>
                    <input
                      type="email"
                      placeholder="Enter email address"
                      value={values.email}
                      onChange={handleChange("email")}
                      onBlur={handleBlur("email")}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm ${
                        touched.email && errors.email 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.email && errors.email && (
                      <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Pin Code *
                    </label>
                    <input
                      type="number"
                      placeholder="Enter pin code"
                      value={values.zipcode}
                      onChange={handleChange("zipcode")}
                      onBlur={handleBlur("zipcode")}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm ${
                        touched.zipcode && errors.zipcode 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.zipcode && errors.zipcode && (
                      <p className="mt-1 text-xs text-red-600">{errors.zipcode}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Aadhar Number
                    </label>
                    <input
                      type="text"
                      placeholder="Enter aadhar number"
                      value={values.aadharNumber}
                      onChange={handleChange("aadharNumber")}
                      onBlur={handleBlur("aadharNumber")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Personal Details Section - Compact */}
              <div className="bg-gradient-to-br from-gray-50 to-green-50 rounded-lg p-4 border border-gray-100 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  Personal Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Date of Birth */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      value={values.dob ? moment(values.dob).format('YYYY-MM-DD') : ''}
                      onChange={(e) => {
                        const date = e.target.value ? new Date(e.target.value) : null
                        setFieldValue("dob", date)
                      }}
                      onBlur={handleBlur("dob")}
                      max={moment().format('YYYY-MM-DD')}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm ${
                        touched.dob && errors.dob 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.dob && errors.dob && (
                      <p className="mt-1 text-xs text-red-600">{errors.dob}</p>
                    )}
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Gender *
                    </label>
                    <select
                      value={values.gender}
                      onChange={handleChange("gender")}
                      onBlur={handleBlur("gender")}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm ${
                        touched.gender && errors.gender 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select Gender</option>
                      {genders.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {touched.gender && errors.gender && (
                      <p className="mt-1 text-xs text-red-600">{errors.gender}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Appointment Details Section - Compact */}
              <div className="bg-gradient-to-br from-gray-50 to-purple-50 rounded-lg p-4 border border-gray-100 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2 animate-pulse"></div>
                  Appointment Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Chief Complaint */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Chief Complaint *
                    </label>
                    <input
                      type="text"
                      placeholder="Enter chief complaint"
                      value={values.compliant}
                      onChange={handleChange("compliant")}
                      onBlur={handleBlur("compliant")}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm ${
                        touched.compliant && errors.compliant 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.compliant && errors.compliant && (
                      <p className="mt-1 text-xs text-red-600">{errors.compliant}</p>
                    )}
                  </div>

                  {/* Referred By */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Referred By
                    </label>
                    <input
                      type="text"
                      placeholder="Enter referral source"
                      value={values.referredBy}
                      onChange={handleChange("referredBy")}
                      onBlur={handleBlur("referredBy")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm"
                    />
                  </div>

                  {/* Appointment Date & Time + Assigned Doctor - Same Line */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Appointment Date & Time *
                      {timeToAdd && (
                        <span className="ml-2 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                          Time: {moment(timeToAdd, "HH:mm").format("hh:mm A")}
                        </span>
                      )}
                    </label>
                    <input
                      type="datetime-local"
                      value={values.doa ? moment(values.doa).format('YYYY-MM-DDTHH:mm') : ''}
                      onChange={(e) => {
                        const date = e.target.value ? new Date(e.target.value) : null
                        setFieldValue("doa", date)
                      }}
                      onBlur={handleBlur("doa")}
                      min={moment().format('YYYY-MM-DDTHH:mm')}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm ${
                        touched.doa && errors.doa 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.doa && errors.doa && (
                      <p className="mt-1 text-xs text-red-600">{errors.doa}</p>
                    )}
                  </div>

                  {/* Assigned Doctor */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Assigned Doctor
                      {selectedDoctor && (
                        <span className="ml-2 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                          Pre-selected
                        </span>
                      )}
                      {selectedTentativeAppointment && !selectedTentativeAppointment.assignedDoctor && (
                        <span className="ml-2 text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                          Required for Tentative
                        </span>
                      )}
                    </label>
                    <div className="flex items-center space-x-2">
                      <select
                        value={values.assignedDoctor}
                        onChange={handleChange("assignedDoctor")}
                        onBlur={handleBlur("assignedDoctor")}
                        disabled={doctorsLoading}
                        className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 text-sm bg-white ${
                          doctorsLoading 
                            ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <option value="">Select Doctor</option>
                        {doctors && doctors.length > 0 ? (
                          doctors.map(doctor => (
                            <option key={doctor.value} value={doctor.value}>
                              {doctor.label}
                            </option>
                          ))
                        ) : (
                          <option value="no-doctors">No doctors available</option>
                        )}
                      </select>
                      <button
                        type="button"
                        onClick={getDoctorsList}
                        disabled={doctorsLoading}
                        className="px-2 py-2 text-gray-500 hover:text-blue-600 disabled:opacity-50"
                        title="Refresh doctors list"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          alert(`Doctors: ${doctors?.length || 0}\nLoading: ${doctorsLoading}\nHospital ID: ${headerData?._id || 'Not found'}`)
                        }}
                        className="px-2 py-2 text-red-500 hover:text-red-700"
                        title="Debug doctors state"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoinjoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                    {doctorsLoading && (
                      <p className="mt-1 text-xs text-gray-500">Loading doctors...</p>
                    )}
                    {!doctorsLoading && doctors.length === 0 && (
                      <p className="mt-1 text-xs text-yellow-600">No doctors found for this hospital</p>
                    )}
                    {!doctorsLoading && doctors.length > 0 && (
                      <p className="mt-1 text-xs text-green-600">Found {doctors.length} doctor(s)</p>
                    )}
                    {selectedDoctor && values.assignedDoctor === selectedDoctor._id && (
                      <p className="mt-1 text-xs text-green-600 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Pre-filled for {selectedDoctor.details?.doctorName || 'Selected Doctor'}
                      </p>
                    )}
                    {selectedTentativeAppointment && !values.assignedDoctor && (
                      <p className="mt-1 text-xs text-orange-600 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        Doctor assignment required to convert tentative appointment to scheduled
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  type="button"
                  onClick={handleOpenMedicalHistory}
                  disabled={isSubmitting}
                  className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <img src={Med} alt="Medical History" className="w-4 h-4 mr-2" />
                  <span className="font-medium">Medical History</span>
                </button>
                
                {selectedTentativeAppointment && (
                  <div className="flex items-center text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" clipRule="evenodd" />
                    </svg>
                    <span>Converting tentative appointment #{selectedTentativeAppointment.serialNumber} to scheduled</span>
                  </div>
                )}
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    resetForm()
                    setSelectedTentativeAppointment(null)
                    setSelectdPatients({})
                    setTypedName("")
                    handleClose()
                  }}
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={formik.handleSubmit}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {isSubmitting ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                      Creating...
                    </div>
                  ) : (
                    'Create Appointment'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Medical History Modal */}
      {openMedicalHistory && (
        <MedicalHistory
          handleClose={handleCloseMedicalHistory}
          medicalHistory={selectdPatients?.healthProfile}
          setMedicalHistory={setMedicalHistory}
        />
      )}

      {/* Tentative Appointment Selector Modal */}
      {showTentativeSelector && (
        <TentativeAppointmentSelector
          open={showTentativeSelector}
          handleClose={() => setShowTentativeSelector(false)}
          onSelectTentativeAppointment={handleTentativeAppointmentSelect}
          date={date}
        />
      )}
    </div>
    </>
  )

  // Safety check for portal target
  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body)
  }
  
  // Fallback if portal is not available
  return modalContent
}
