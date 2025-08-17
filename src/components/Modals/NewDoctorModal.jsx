import React, { useState, useEffect } from "react"
import {
  Radio,
  RadioGroup,
  FormControlLabel,
  Modal,
  Backdrop,
  Fade,
  Autocomplete,
  TextField
} from "@mui/material"
import { CalenderDatePicker, InputField } from "components"
import moment from "moment"
import { NetworkManager, API } from "network/core"
import { Toast } from "helpers/toasts/toastHelper"
import { GET_API_DATE } from "utils/dateUtils"
import { PatientDispatcher } from "redux/dispatcher/PatientState"

// Import Lucide React icons
import {
  X,
  Plus,
  Trash2,
  Printer,
  Edit3,
  Save,
  RotateCcw,
  Search,
  User,
  Calendar,
  MapPin,
  Stethoscope,
  Pill,
  FileText,
  Activity,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  Eye
} from "lucide-react"
import PatientHealthDataModal from "./PatientHealthDataModal"

const NewDoctorModal = ({
  particular,
  setParticular,
  setPrescription,
  open,
  handleClose,
  checkedInPatient,
  deseases,
  setDeases,
  date,
  getAppointments,
  selectedPatientId,
  setCheckedInPatient,
  fromPatientDetails = false
}) => {
  const [patientData, setpatientData] = useState(null)
  const [followUpDate, setFollowUpDate] = useState(null)
  const [pastPrescriptions, setPastPrescriptions] = useState([])
  const [prescriptionInput, setPrescriptionInput] = useState("")
  const [prescriptionSuggestion, setPrescriptionSuggestion] = useState([])
  const [loading, setLoading] = useState(false)
  const [filteredDosages, setFilteredDosages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [language, setLanguage] = useState("Engli")
  const [currentDate] = useState(moment().format("YYYY-MM-DD"))
  const [openHealthDataModal, setOpenHealthDataModal] = useState(false)
  const [isViewMode, setIsViewMode] = useState(false)

  const [medicineRows, setMedicineRows] = useState([
    {
      id: 112,
      date: moment().format("DD MMM YYYY"),
      medicines: [
        {
          medicine: "",
          dose: "",
          dosageObj: null
        }
      ]
    }
  ])

  console.log(checkedInPatient)

  useEffect(() => {
    if (checkedInPatient?.patientId || selectedPatientId) {
      getPatient()
      getAppointmentsDetails()
      getPrescription()
    }
  }, [checkedInPatient?.patientId, selectedPatientId])

  useEffect(() => {
    const updatedRows = medicineRows.map((prescription) => {
      if (prescription.editable) {
        const updatedMedicines = prescription.medicines.map((medicineItem) => {
          if (medicineItem.dosageObj) {
            return {
              ...medicineItem,
              dose: getDosageContent(medicineItem.dosageObj)
            }
          }
          return medicineItem
        })

        return {
          ...prescription,
          medicines: updatedMedicines
        }
      }
      return prescription
    })

    setMedicineRows(updatedRows)
  }, [language])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (prescriptionInput.length >= 2) {
        getMedicineData(prescriptionInput)
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [prescriptionInput])

  useEffect(() => {
    fetchDosages()
  }, [])

  useEffect(() => {
    if (pastPrescriptions && pastPrescriptions.length > 0) {
      processPastPrescriptions()
    }
  }, [pastPrescriptions])

  const getAppointmentsDetails = async () => {
    if (!checkedInPatient?.appointmentId) return
  }

  const getMedicineData = async (searchText) => {
    setPrescriptionInput(searchText)
    if (searchText.length < 2) return

    const instance = NetworkManager(API.MEDICINE.GET_MEDICINE)
    setLoading(true)

    try {
      const result = await instance.request({}, [searchText])
      if (result.code === 200) {
        // Enhanced suggestions with both full names and single words
        const suggestions = []
        
        if (result?.data?.medicines) {
          result.data.medicines.forEach((inventory) => {
            // Add full medicine name
            suggestions.push({ 
              label: inventory?.medicineName,
              type: 'full',
              value: inventory?.medicineName
            })
            
            // Add individual words from medicine name
            if (inventory?.medicineName) {
              const words = inventory.medicineName.split(/\s+/)
              words.forEach(word => {
                if (word.length >= 2 && !suggestions.some(s => s.label === word)) {
                  suggestions.push({
                    label: word,
                    type: 'word',
                    value: word
                  })
                }
          })
            }
          })
        }
        
        setPrescriptionSuggestion(suggestions)
      } else {
        setPrescriptionSuggestion([])
      }
    } catch (error) {
      console.error("Error fetching medicine suggestions:", error)
      setPrescriptionSuggestion([])
    } finally {
      setLoading(false)
    }
  }

  const fetchDosages = async () => {
    setIsLoading(true)
    try {
      const instance = NetworkManager(API.CMS.GET_CMS)
      const result = await instance.request()

      if (result?.code === 200) {
        setFilteredDosages(result.data?.data)
      } else {
        Toast.error(result.message || "Failed to fetch dosages")
      }
    } catch (error) {
      Toast.error("An error occurred while fetching dosages")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const getDosageContent = (dosage, explicitLanguage = null) => {
    if (!dosage) return ""

    const currentLanguage = explicitLanguage || language

    if (currentLanguage === "Mara" && dosage.marathi_content) {
      return dosage.marathi_content
    } else if (currentLanguage === "Kann" && dosage.kannada_content) {
      return dosage.kannada_content
    } else if (currentLanguage === "Engli" && dosage.english_content) {
      return dosage.english_content
    } else if (dosage.content) {
      return dosage.content
    }

    return (
      dosage.marathi_content ||
      dosage.english_content ||
      dosage.kannada_content ||
      dosage.content ||
      ""
    )
  }

  const handleLanguageChange = (event) => {
    const newLanguage = event.target.value
    console.log(`Language changing from ${language} to ${newLanguage}`)
    setLanguage(newLanguage)

    setMedicineRows((prev) =>
      prev.map((prescription) => {
        if (prescription.editable) {
          return {
            ...prescription,
            medicines: prescription.medicines.map((medicineItem) => {
              if (medicineItem.dosageObj) {
                return {
                  ...medicineItem,
                  dose: getDosageContent(medicineItem.dosageObj, newLanguage)
                }
              }
              return { ...medicineItem }
            })
          }
        }
        return prescription
      })
    )
  }

  const updateAppointment = async () => {
    const instance = NetworkManager(API.APPOINTMENT.CHANGE_STATUS)

    const payload = {
      appointmentId: checkedInPatient?.appointmentId,
      disease: deseases.deseas,
      sugarFasting: deseases.sugarFasting,
      sugarAfterMeal: deseases.sugarAfterMeal,
      bloodPressureSystolic: deseases.bloodPressureSystolic,
      bloodPressureDiastolic: deseases.bloodPressureDiastolic,
      description: deseases.decsription,
      particulars: particular,
      prescriptions: medicineRows,
      appointmentStatus: 3,
      nextFollowUpDate: followUpDate
    }

    const result = await instance.request(payload)
    if (result.code === 200) {
      getAppointments()
      setParticular([
        {
          item: "",
          qtyUsed: "",
          charge_per_item: ""
        }
      ])

      setPrescription([medicineRows])
      setDeases([])
      handleClose()
      setCheckedInPatient({})
      PatientDispatcher.checkInActive({})
      Toast.success("Patient exited successfully.")
    }
  }

  const changeDesease = (value, key) => {
    let cpyPart = { ...deseases }
    cpyPart[key] = value
    setDeases(cpyPart)
  }

  const handleMedicineChange = (
    prescriptionIndex,
    medicineIndex,
    field,
    value,
    dosageObj = null
  ) => {
    const newRows = [...medicineRows]

    if (!newRows[prescriptionIndex].editable) return

    if (field === "dose") {
      if (dosageObj) {
        newRows[prescriptionIndex].medicines[medicineIndex][field] = value
        newRows[prescriptionIndex].medicines[medicineIndex].dosageObj = dosageObj
      } else {
        newRows[prescriptionIndex].medicines[medicineIndex][field] = value
      }
    } else {
      newRows[prescriptionIndex].medicines[medicineIndex][field] = value
    }

    const currentMedicines = newRows[prescriptionIndex].medicines
    const lastMedicineIndex = currentMedicines.length - 1

    if (
      medicineIndex === lastMedicineIndex &&
      currentMedicines[lastMedicineIndex].medicine.trim() !== "" &&
      currentMedicines[lastMedicineIndex].dose.trim() !== ""
    ) {
      newRows[prescriptionIndex].medicines.push({
        medicine: "",
        dose: "",
        dosageObj: null
      })
    }

    setMedicineRows(newRows)
  }

  const addNewPrescription = () => {
    const newRows = [...medicineRows]
    const today = moment().format("DD MMM YYYY")
    const todayPrescriptionIndex = newRows.findIndex((p) => p.date === today && p.editable === true)

    if (todayPrescriptionIndex !== -1) {
      const medicines = newRows[todayPrescriptionIndex].medicines
      const lastMedicine = medicines[medicines.length - 1]

      if (lastMedicine.medicine.trim() !== "" || lastMedicine.dose.trim() !== "") {
        medicines.push({
          medicine: "",
          dose: "",
          dosageObj: null
        })
      }
    } else {
      newRows.unshift({
        id: 112 + newRows.length,
        date: today,
        medicines: [
          {
            medicine: "",
            dose: "",
            dosageObj: null
          }
        ],
        editable: true
      })
    }

    setMedicineRows(newRows)
  }

  const handleKeyDown = (event, prescriptionIndex, medicineIndex) => {
    if (event.ctrlKey && event.key === "Delete") {
      const newRows = [...medicineRows]

      if (!newRows[prescriptionIndex].editable) return

      if (newRows[prescriptionIndex].medicines.length > 1) {
        newRows[prescriptionIndex].medicines.splice(medicineIndex, 1)
      } else {
        newRows[prescriptionIndex].medicines[0] = {
          medicine: "",
          dose: "",
          dosageObj: null
        }
      }

      setMedicineRows(newRows)
    }
  }

  const getPatient = async () => {
    const instance = NetworkManager(API.PATIENT.GET_PATIENT_DETAILS)
    const data = await instance.request({}, { patientId: checkedInPatient?.patientId })
    setpatientData(!fromPatientDetails ? data.data.data : data.data.data[0])
  }

  const getPrescription = async () => {
    const instance = NetworkManager(API.PATIENT.GET_PATIENT_PRESCRIPTION)
    const data = await instance.request({}, { patientId: checkedInPatient?.patientId })
    setPastPrescriptions(data?.data?.prescriptions)
  }

  const processPastPrescriptions = () => {
    if (!pastPrescriptions || pastPrescriptions.length === 0) {
      setMedicineRows([
        {
          id: 112,
          date: moment().format("DD MMM YYYY"),
          medicines: [
            {
              medicine: "",
              dose: "",
              dosageObj: null
            }
          ],
          editable: true
        }
      ])
      return
    }

    const processedPrescriptions = []

    pastPrescriptions.forEach((item) => {
      if (item.prescription) {
        const visitDate = item.visitDate ? moment(item.visitDate).format("DD MMM YYYY") : null

        if (visitDate) {
          if (
            item.prescription.id &&
            item.prescription.medicines &&
            Array.isArray(item.prescription.medicines)
          ) {
            processedPrescriptions.push({
              id: item.prescription.id,
              date: visitDate,
              medicines: item.prescription.medicines.map((med) => ({
                medicine: med.medicine || "",
                dose: med.dose || "",
                dosageObj: med.dosageObj || null
              })),
              editable: false
            })
          } else if (item.prescription.presc || item.prescription.drug) {
            processedPrescriptions.push({
              id: processedPrescriptions.length + 112,
              date: visitDate,
              medicines: [
                {
                  medicine: item.prescription.presc || "",
                  dose: item.prescription.drug || "",
                  dosageObj: null
                }
              ],
              editable: false
            })
          }
        }
      }
    })

    processedPrescriptions.sort((a, b) => {
      return moment(b.date, "DD MMM YYYY").valueOf() - moment(a.date, "DD MMM YYYY").valueOf()
    })

    const today = moment().format("DD MMM YYYY")
    const hasTodayPrescription = processedPrescriptions.some(
      (prescription) => prescription.date === today
    )

    if (!hasTodayPrescription) {
      processedPrescriptions.push({
        id: 112 + processedPrescriptions.length,
        date: today,
        medicines: [
          {
            medicine: "",
            dose: "",
            dosageObj: null
          }
        ],
        editable: true
      })
    }

    setMedicineRows(processedPrescriptions)
  }

  const addFollowUp = async (state, days, followUpDate) => {
    const patientId = checkedInPatient?.patientId || selectedPatientId
    if (!patientId) {
      Toast.error("Patient ID is missing")
      return
    }

    let payload = null
    if (state === true) {
      // For custom date, use GET_API_DATE to format it consistently
      payload = {
        date: GET_API_DATE(followUpDate),
        patientId
      }
    } else {
      payload = {
        date: days ? GET_API_DATE(moment(date).add(days, "days").toDate()) : GET_API_DATE(date),
        patientId
      }
    }

    setFollowUpDate(payload?.date)

    const instance = NetworkManager(API.FOLLOW_UP.ADD_FOLLOW_UP)
    const result = await instance.request(payload)

    if (result) {
      if (result?.errors) {
        Toast.error("Failed to create follow up appointment")
        return
      }
      Toast.info(
        days !== 0
          ? `Follow up appointment created successfully after ${days} days`
          : `Follow up appointment created successfully for ${moment(followUpDate || date).format(
              "DD-MMM-YYYY"
            )}`
      )
    }
  }

  const handleOpenHealthDataModal = (patient, isView) => {
    setIsViewMode(isView)
    setOpenHealthDataModal(true)
  }

  const handleCloseHealthDataModal = () => {
    setOpenHealthDataModal(false)
    setIsViewMode(false)
  }

  const handleSaveHealthData = async (healthData) => {
    try {
      console.log("Saving health data for patient:", checkedInPatient)
      
      if (!checkedInPatient?.patientId) {
        Toast.error("Patient ID not found")
        return
      }

      // Get hospital ID for the update request
      const hospitalId = checkedInPatient?.hospitalId || checkedInPatient?.hospital?._id
      
      if (!hospitalId) {
        console.error("No hospital ID found for update request")
        Toast.error("Hospital ID not found for update")
        return
      }
      
      const instance = NetworkManager(API.PATIENT.UPDATE_PATIENT)
      const payload = {
        patientId: checkedInPatient.patientId,
        hospitalId: hospitalId,
        vitalSigns: healthData.vitalSigns,
        medicalHistory: healthData.medicalHistory
      }

      console.log("Sending payload:", payload)

      const response = await instance.request(payload)
      console.log("Response:", response)
      
      if (response?.data?.status) {
        Toast.success("Patient health data updated successfully!")
        handleCloseHealthDataModal()
      } else {
        Toast.error("Failed to update health data")
      }
    } catch (error) {
      console.error("Error updating health data:", error)
      Toast.error("Error updating health data")
    }
  }

  return (
    <>
    <Modal
      open={open}
      onClose={handleClose}
      closeAfterTransition
        disableBackdropClick
        disableEscapeKeyDown={false}
        className="fixed inset-0 z-50"
        style={{ 
          margin: 0, 
          padding: 0,
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999
        }}
      >
        <div className="w-screen h-screen bg-white overflow-hidden relative">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-4 py-3 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Stethoscope className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">Patient Consultation</h1>
                  <p className="text-gray-500 text-sm">Complete patient examination and prescription</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Patient Info Card */}
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex-shrink-0">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {patientData?.name || "Patient Name"}
                    </h2>
                    <p className="text-gray-600 text-sm">
                      {patientData?.gender || "N/A"} • {patientData?.age || "N/A"} years
                    </p>
                    <div className="flex items-center space-x-2 mt-1 text-sm text-gray-500">
                      <MapPin className="w-4 h-4" />
                      <span>{patientData?.address || "Address not available"}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <FileText className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="text-right">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Case No: {patientData?.pId || "N/A"}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      Referred by: {patientData?.referredBy || "N/A"}
                    </p>
                    <div className="flex items-center justify-end space-x-2 mt-1 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>Visit: {currentDate}</span>
                    </div>
                  </div>
                </div>

                {/* Dose Language Section */}
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <FileText className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Dose Language
                    </h3>
                    <div className="mt-2">
                      <RadioGroup row value={language} onChange={handleLanguageChange} className="space-x-3">
                        <FormControlLabel
                          value="Engli"
                          control={<Radio size="small" />}
                          label="English"
                          className="text-sm"
                        />
                        <FormControlLabel
                          value="Mara"
                          control={<Radio size="small" />}
                          label="Marathi"
                          className="text-sm"
                        />
                        <FormControlLabel
                          value="Kann"
                          control={<Radio size="small" />}
                          label="Kannada"
                          className="text-sm"
                        />
                      </RadioGroup>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-auto p-4 bg-gray-50" style={{ 
            maxHeight: 'calc(100vh - 200px)',
            scrollbarWidth: 'thin',
            scrollbarColor: '#cbd5e1 #f1f5f9'
          }}>
            <style jsx>{`
              .custom-scrollbar::-webkit-scrollbar {
                width: 8px;
                height: 8px;
              }
              .custom-scrollbar::-webkit-scrollbar-track {
                background: #f1f5f9;
                border-radius: 4px;
              }
              .custom-scrollbar::-webkit-scrollbar-thumb {
                background: #cbd5e1;
                border-radius: 4px;
              }
              .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                background: #94a3b8;
              }
              
              /* Prevent input field jumping */
              .stable-input {
                min-height: 40px !important;
                height: 40px !important;
                transition: none !important;
                box-sizing: border-box !important;
              }
              
              .stable-input:focus {
                min-height: 40px !important;
                height: 40px !important;
                transform: none !important;
                scale: 1 !important;
              }
              
              .stable-textarea {
                min-height: 80px !important;
                height: 80px !important;
                transition: none !important;
                box-sizing: border-box !important;
              }
              
              .stable-textarea:focus {
                min-height: 80px !important;
                height: 80px !important;
                transform: none !important;
                scale: 1 !important;
              }
              
              /* Stable table dimensions */
              .stable-table-cell {
                min-height: 42px !important;
                height: 42px !important;
                vertical-align: middle !important;
                box-sizing: border-box !important;
              }
            `}</style>
            <div className="max-w-none mx-auto custom-scrollbar">
              <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
                
                {/* Left Column - Main Content */}
                <div className="xl:col-span-3 space-y-4 overflow-y-auto custom-scrollbar" style={{ 
                  maxHeight: 'calc(100vh - 250px)',
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#cbd5e1 #f1f5f9'
                }}>
                  
                  {/* Diagnosis Section */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-100 px-4 py-3 border-b border-gray-200">
                      <h3 className="text-md font-semibold text-gray-700 flex items-center space-x-2">
                        <Activity className="w-4 h-4 text-gray-600" />
                        <span>Current Diagnosis</span>
                      </h3>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-1 lg:grid-cols-1 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Diagnosis
                          </label>
                        <InputField
                          fullWidth
                          variant="outlined"
                          size="small"
                          value={deseases?.deseas}
                          onChange={(value) => changeDesease(value.target.value, "deseas")}
                          placeholder="Enter diagnosis"
                            className="w-full min-h-[40px] stable-input"
                            style={{
                              minHeight: '40px',
                              height: '40px'
                            }}
                          />
                        </div>
                      </div>
                      <div className="mt-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Clinical Notes
                        </label>
                        <InputField
                          fullWidth
                          variant="outlined"
                          size="small"
                          multiline
                          rows={2}
                          value={deseases?.decsription}
                          onChange={(value) => changeDesease(value.target.value, "decsription")}
                          placeholder="Enter detailed clinical notes and observations"
                          className="w-full min-h-[80px] stable-textarea"
                          style={{
                            minHeight: '80px',
                            height: '80px'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Prescriptions Section */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-100 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="text-md font-semibold text-gray-700 flex items-center space-x-2">
                        <Pill className="w-4 h-4 text-gray-600" />
                        <span>Prescriptions</span>
                      </h3>
                      <button
                        onClick={addNewPrescription}
                        className="p-1.5 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors duration-200"
                      >
                        <Plus className="w-4 h-4 text-blue-600" />
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 sticky top-0 z-10">
                          <tr>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 bg-gray-50 min-w-[80px]">
                              No
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 bg-gray-50 min-w-[120px]">
                              Date
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 bg-gray-50 min-w-[200px]">
                            Medicine
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 bg-gray-50 min-w-[200px]">
                              Dose
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                        {medicineRows.map((prescription, prescriptionIndex) =>
                          prescription.medicines.map((medicineItem, medicineIndex) => (
                              <tr
                              key={`prescription-${prescriptionIndex}-med-${medicineIndex}`}
                                className={`${
                                  prescription.editable 
                                    ? 'bg-blue-50 hover:bg-blue-100' 
                                    : 'bg-gray-50'
                                } transition-colors duration-150`}
                              onKeyDown={(e) =>
                                prescription.editable &&
                                handleKeyDown(e, prescriptionIndex, medicineIndex)
                                }
                              >
                                <td className="px-3 py-2 text-sm text-gray-900 border-b border-gray-200 min-h-[42px] h-[42px] align-middle stable-table-cell">
                                  {medicineIndex === 0 ? (
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                      prescription.editable 
                                        ? 'bg-blue-100 text-blue-800' 
                                        : 'bg-gray-100 text-gray-800'
                                    }`}>
                                      {prescription.id}
                                    </span>
                                  ) : ""}
                                </td>
                                <td className="px-3 py-2 text-sm text-gray-900 border-b border-gray-200 min-h-[42px] h-[42px] align-middle stable-table-cell">
                                  {medicineIndex === 0 ? (
                                    <div className="flex items-center space-x-2">
                                      <Calendar className="w-4 h-4 text-gray-400" />
                                      <span>{prescription.date}</span>
                                    </div>
                                  ) : ""}
                                </td>
                                <td className="px-3 py-2 text-sm text-gray-900 border-b border-gray-200 min-h-[42px] h-[42px] align-middle stable-table-cell">
                                {prescription.editable ? (
                                  <Autocomplete
                                    key={`medicine-autocomplete-${prescriptionIndex}-${medicineIndex}`}
                                    fullWidth
                                    freeSolo
                                    options={prescriptionSuggestion}
                                    loading={loading}
                                    value={medicineItem.medicine}
                                    onInputChange={(e, newValue) => {
                                      handleMedicineChange(
                                        prescriptionIndex,
                                        medicineIndex,
                                        "medicine",
                                        newValue
                                      )
                                      setPrescriptionInput(newValue)
                                    }}
                                    onChange={(event, newValue) => {
                                      if (newValue) {
                                        const selectedValue = typeof newValue === 'string' ? newValue : newValue.value
                                        handleMedicineChange(
                                          prescriptionIndex,
                                          medicineIndex,
                                          "medicine",
                                          selectedValue
                                        )
                                      }
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault()
                                        // Move to next field or next row
                                        const nextField = e.target.parentElement.parentElement.parentElement.parentElement.nextElementSibling
                                        if (nextField) {
                                          const input = nextField.querySelector('input')
                                          if (input) {
                                            input.focus()
                                          }
                                        }
                                      }
                                    }}
                                    getOptionLabel={(option) => {
                                      if (typeof option === "string") return option
                                      return option.label || option.value || ''
                                    }}
                                    renderOption={(props, option) => (
                                      <li {...props}>
                                        <div className="flex items-center space-x-2">
                                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                                            option.type === 'word' 
                                              ? 'bg-blue-100 text-blue-800' 
                                              : 'bg-green-100 text-green-800'
                                          }`}>
                                            {option.type === 'word' ? 'Word' : 'Full'}
                                          </span>
                                          <span className="font-medium">{option.label}</span>
                                        </div>
                                      </li>
                                    )}
                                    filterOptions={(options, state) => {
                                      const inputValue = state.inputValue.toLowerCase().trim()
                                      if (inputValue === "") return options
                                      
                                      return options.filter(option => {
                                        const label = option.label.toLowerCase()
                                        return label.includes(inputValue) || 
                                               option.value.toLowerCase().includes(inputValue)
                                      })
                                    }}
                                    slotProps={{
                                      popper: {
                                        sx: {
                                          zIndex: 9999
                                        }
                                      }
                                    }}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        fullWidth
                                        variant="outlined"
                                        size="small"
                                        placeholder="Enter medicine name (press Enter to move to next field)"
                                        className="w-full"
                                        sx={{
                                          '& .MuiOutlinedInput-root': {
                                            minHeight: '40px',
                                            height: '40px',
                                            '&:hover': {
                                              '& .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#d1d5db'
                                              }
                                            },
                                            '&.Mui-focused': {
                                              '& .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#3b82f6',
                                                borderWidth: '1px'
                                              }
                                            }
                                          }
                                        }}
                                      />
                                    )}
                                  />
                                ) : (
                                    <span className="text-gray-700">{medicineItem.medicine}</span>
                                )}
                                </td>
                                <td className="px-3 py-2 text-sm text-gray-900 border-b border-gray-200 min-h-[42px] h-[42px] align-middle stable-table-cell">
                                {prescription.editable ? (
                                  <Autocomplete
                                    key={`dose-autocomplete-${prescriptionIndex}-${medicineIndex}-${language}`}
                                    fullWidth
                                    freeSolo
                                    options={filteredDosages}
                                    loading={isLoading}
                                    value={medicineItem.dosageObj || null}
                                    inputValue={medicineItem.dose}
                                    onChange={(event, newValue) => {
                                      if (newValue) {
                                        const content = getDosageContent(newValue)
                                        handleMedicineChange(
                                          prescriptionIndex,
                                          medicineIndex,
                                          "dose",
                                          content,
                                          newValue
                                        )
                                      }
                                    }}
                                    onInputChange={(event, newValue, reason) => {
                                      if (reason !== "reset") {
                                        handleMedicineChange(
                                          prescriptionIndex,
                                          medicineIndex,
                                          "dose",
                                          newValue
                                        )
                                      }
                                    }}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault()
                                          // Move to next field or next row
                                          const nextField = e.target.parentElement.parentElement.parentElement.parentElement.nextElementSibling
                                          if (nextField) {
                                            const input = nextField.querySelector('input')
                                            if (input) {
                                              input.focus()
                                            }
                                          }
                                      }
                                    }}
                                    getOptionLabel={(option) => {
                                      if (typeof option === "string") return option
                                      return getDosageContent(option)
                                    }}
                                    renderOption={(props, option) => (
                                      <li {...props}>
                                        <strong>{option.cmdId}: </strong>
                                        {getDosageContent(option)}
                                      </li>
                                    )}
                                    onBlur={(event) => {
                                      const inputValue = event.target.value.trim()
                                      if (/^\d+$/.test(inputValue)) {
                                        const matchingOption = filteredDosages.find(
                                          (option) =>
                                            option.cmdId && option.cmdId.toString() === inputValue
                                        )
                                        if (matchingOption) {
                                          const content = getDosageContent(matchingOption)
                                          handleMedicineChange(
                                            prescriptionIndex,
                                            medicineIndex,
                                            "dose",
                                            content,
                                            matchingOption
                                          )
                                        }
                                      }
                                    }}
                                    filterOptions={(options, state) => {
                                      const inputValue = state.inputValue.trim()
                                      if (inputValue === "") return options
                                      if (/^\d+$/.test(inputValue)) {
                                        return options.filter(
                                          (option) =>
                                            option.cmdId &&
                                            option.cmdId === parseInt(inputValue, 10)
                                        )
                                      }
                                      return []
                                    }}
                                    slotProps={{
                                      popper: {
                                        sx: {
                                          zIndex: 9999
                                        }
                                      }
                                    }}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        fullWidth
                                        variant="outlined"
                                        size="small"
                                        placeholder="Enter dose ID or description (press Enter to move to next field)"
                                        className="w-full"
                                        sx={{
                                          '& .MuiOutlinedInput-root': {
                                            minHeight: '40px',
                                            height: '40px',
                                            '&:hover': {
                                              '& .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#d1d5db'
                                              }
                                            },
                                            '&.Mui-focused': {
                                              '& .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#3b82f6',
                                                borderWidth: '1px'
                                              }
                                            }
                                          }
                                        }}
                                      />
                                    )}
                                  />
                                ) : (
                                    <span className="text-gray-700">{medicineItem.dose}</span>
                                )}
                                </td>
                              </tr>
                          ))
                        )}
                        </tbody>
                      </table>
                    </div>
                    <div className="px-4 py-2 bg-gray-50 border-t border-gray-200">
                      <p className="text-xs text-gray-500 flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4" />
                        <span>Tip: Press Ctrl + Delete to remove a medication row</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-4 overflow-y-auto custom-scrollbar" style={{ 
                  maxHeight: 'calc(100vh - 250px)',
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#cbd5e1 #f1f5f9'
                }}>
                  
                  {/* Follow Up Section */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-100 px-4 py-3 border-b border-gray-200">
                      <h3 className="text-md font-semibold text-gray-700 flex items-center space-x-2">
                        <CalendarDays className="w-4 h-4 text-gray-600" />
                    <span>Next Follow Up</span>
                      </h3>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-2 gap-2">
                        {[3, 7, 15, 30].map((days) => (
                          <button
                            key={days}
                            onClick={() => addFollowUp(false, days, null)}
                            className="p-2 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors duration-200 text-center"
                          >
                            <div className="text-lg font-bold text-blue-600">{days}</div>
                            <div className="text-xs text-blue-500">days</div>
                          </button>
                        ))}
                    </div>
                      <div className="mt-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Custom Date
                        </label>
                        <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded-md border border-gray-200">
                      <CalenderDatePicker
                        date={date}
                        setDate={(val) => {
                              addFollowUp(true, 0, moment(val).toDate())
                        }}
                        isCalenderIcon={true}
                      />
                          <div className="flex-1">
                            <span className="text-xs text-gray-600">
                              Click the calendar icon above to select a custom follow-up date
                            </span>
                    </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Patient History */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-100 px-4 py-3 border-b border-gray-200">
                      <h3 className="text-md font-semibold text-gray-700 flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-gray-600" />
                        <span>Patient History</span>
                      </h3>
                    </div>
                    <div className="p-4">
                      <div className="space-y-3">
                        {/* Vital Signs Summary */}
                        <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                          <h4 className="text-sm font-semibold text-blue-800 mb-2">Vital Signs</h4>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex justify-between">
                              <span className="text-blue-600">Blood Pressure:</span>
                              <span className="font-medium">
                                {checkedInPatient?.vitalSigns?.bloodPressure?.length > 0 
                                  ? `${checkedInPatient.vitalSigns.bloodPressure[checkedInPatient.vitalSigns.bloodPressure.length - 1].systolic}/${checkedInPatient.vitalSigns.bloodPressure[checkedInPatient.vitalSigns.bloodPressure.length - 1].diastolic} mmHg`
                                  : 'Not recorded'
                                }
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-600">Blood Sugar:</span>
                              <span className="font-medium">
                                {checkedInPatient?.vitalSigns?.bloodSugar?.length > 0 
                                  ? `${checkedInPatient.vitalSigns.bloodSugar[checkedInPatient.vitalSigns.bloodSugar.length - 1].value} mg/dL`
                                  : 'Not recorded'
                                }
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-600">Weight:</span>
                              <span className="font-medium">
                                {checkedInPatient?.vitalSigns?.weight?.length > 0 
                                  ? `${checkedInPatient.vitalSigns.weight[checkedInPatient.vitalSigns.weight.length - 1].value} kg`
                                  : 'Not recorded'
                                }
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-600">Height:</span>
                              <span className="font-medium">
                                {checkedInPatient?.vitalSigns?.height?.length > 0 
                                  ? `${checkedInPatient.vitalSigns.height[checkedInPatient.vitalSigns.height.length - 1].value} cm`
                                  : 'Not recorded'
                                }
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Recent Visits */}
                        <div className="p-3 bg-green-50 rounded-md border border-green-200">
                          <h4 className="text-sm font-semibold text-green-800 mb-2">Recent Visits</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-green-600">Last Visit:</span>
                              <span className="font-medium">
                                {checkedInPatient?.casePaperCreatedAt 
                                  ? moment(checkedInPatient.casePaperCreatedAt).format('DD MMM YYYY')
                                  : 'Not available'
                                }
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-green-600">Case Paper Valid Till:</span>
                              <span className="font-medium">
                                {checkedInPatient?.casePaperValidTill 
                                  ? moment(checkedInPatient.casePaperValidTill).format('DD MMM YYYY')
                                  : 'Not available'
                                }
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-green-600">Total Visits:</span>
                              <span className="font-medium">
                                {checkedInPatient?.medicalHistory?.length || 0}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Allergies & Conditions */}
                        <div className="p-3 bg-amber-50 rounded-md border border-amber-200">
                          <h4 className="text-sm font-semibold text-amber-800 mb-2">Allergies & Conditions</h4>
                          <div className="space-y-1">
                            {checkedInPatient?.healthProfile?.allergies?.length > 0 ? (
                              checkedInPatient.healthProfile.allergies.slice(-2).map((allergy, index) => (
                                <div key={index} className="flex items-center space-x-2">
                                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                  <span className="text-xs text-amber-700">{allergy}</span>
                                </div>
                          ))
                        ) : (
                              <div className="flex items-center space-x-2">
                                <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                                <span className="text-xs text-amber-700">No allergies recorded</span>
                              </div>
                            )}
                            {checkedInPatient?.healthProfile?.previousDisease?.length > 0 && (
                              checkedInPatient.healthProfile.previousDisease.slice(-2).map((disease, index) => (
                                <div key={index} className="flex items-center space-x-2">
                                  <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                                  <span className="text-xs text-amber-700">{disease}</span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => handleOpenHealthDataModal(checkedInPatient, true)}
                            className="flex-1 p-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md transition-colors duration-200 flex items-center justify-center space-x-2 text-xs"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View Full History</span>
                          </button>
                          <button 
                            onClick={() => handleOpenHealthDataModal(checkedInPatient, false)}
                            className="flex-1 p-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-md transition-colors duration-200 flex items-center justify-center space-x-2 text-xs"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit History</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

            {/* Action Buttons */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <button className="p-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-md transition-colors duration-200 flex items-center justify-center space-x-2">
                          <Edit3 className="w-4 h-4" />
                          <span>Edit</span>
                        </button>
                        <button className="p-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-md transition-colors duration-200 flex items-center justify-center space-x-2">
                          <Printer className="w-4 h-4" />
                          <span>Print</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Complete Consultation Button */}
          <div className="fixed bottom-6 right-6 z-50">
            <button
              onClick={updateAppointment}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Complete Consultation</span>
              </div>
            </button>
          </div>
        </div>
    </Modal>

      {/* Patient Health Data Modal */}
      <PatientHealthDataModal
        open={openHealthDataModal}
        handleClose={handleCloseHealthDataModal}
        patientData={{
          vitalSigns: checkedInPatient?.vitalSigns || {
            bloodPressure: [],
            bloodSugar: [],
            weight: [],
            height: [],
            temperature: [],
            pulse: []
          },
          medicalHistory: checkedInPatient?.medicalHistory || []
        }}
        onSave={handleSaveHealthData}
        patientId={checkedInPatient?.patientId}
        isViewMode={isViewMode}
      />
    </>
  )
}

export default NewDoctorModal
