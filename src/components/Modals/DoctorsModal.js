import React, { useEffect, useState } from "react"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import Slide from "@mui/material/Slide"
import { CalenderDatePicker, InputField, PageLoader } from "components"
import { useFormik } from "formik"
import { Autocomplete, Grid, InputAdornment } from "@mui/material"
import { NavLink } from "react-router-dom"
import Checkbox from "@mui/material/Checkbox"
import { NetworkManager, API } from "network/core"
import moment from "moment"
import { GENDERS } from "utils/consts"
import * as Yup from "yup"
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline"
import { Toast } from "helpers/toasts/toastHelper"
import { GET_API_DATE } from "utils/dateUtils"
import { PatientDispatcher } from "redux/dispatcher/PatientState"
import InfoIcon from "@mui/icons-material/Info"
import StatsModal from "./StatsModal"
import { useSelector } from "react-redux"

const label = { inputProps: { "aria-label": "Checkbox demo" } }

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />
})

export default function DoctorsModal({
  particular,
  setParticular,
  prescription,
  setPrescription,
  open,
  handleClose,
  checkedInPatient,
  deseases,
  setDeases,
  date,
  getAppointments,
  selectedPatientId,
  setAmount,
  setCheckedInPatient,
  fromPatientDetails = false
}) {
  const headerData = useSelector((state) => state)
  const data = headerData?.userData?.userData
  const [selectedTab, setSelectedTab] = useState("PP")
  const [patientData, setpatientData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [inventoryData, setInventoryData] = useState([])
  const [prescriptionSuggestion, setPrescriptionSuggestion] = useState([])
  const [prescriptionInput, setPrescriptionInput] = useState("")
  const [followUpDate, setFollowUpDate] = useState(null)

  // for report modal
  const [isStatsModalOpen, setStatsModalOpen] = useState(false)
  const [modalContent, setModalContent] = useState("")
  const [patientIdForModal, setPatientIdForModal] = useState(null)

  useEffect(() => {
    if (checkedInPatient?.patientId || selectedPatientId) {
      getPatient()
      getAppointmentsDetails()
    }
  }, [checkedInPatient?.patientId, selectedPatientId])

  useEffect(() => {
    getInventory()
    getMedicineData()
  }, [])

  /* this code is used to fetch medicine name to show in prescription drop down */
  const getMedicineData = async () => {
    const instance = NetworkManager(API.MEDICINE.GET_MEDICINE)
    const result = await instance.request({}, [prescriptionInput])
    if (result.code === 200) {
      setPrescriptionSuggestion(
        result?.data?.medicines?.map((inventory) => {
          return { label: inventory?.medicineName }
        })
      )
    } else {
      setPrescriptionSuggestion([])
    }
    setLoading(false)
  }

  const showStatsModal = (statsFor) => {
    let content = ""
    switch (statsFor) {
      case "bloodSugarSystolicStats":
        content = "bloodSugarSystolicStats"
        break
      case "bloodSugarDiastolicStats":
        content = "bloodSugarDiastolicStats"
        break
      case "sugarFastingStats":
        content = "sugarFastingStats"
        break
      case "sugarAfterMealStats":
        content = "sugarAfterMealStats"
        break
      default:
        content = "No Stats Available"
    }

    setModalContent(content)
    setPatientIdForModal(checkedInPatient?.patientId)
    setStatsModalOpen(true)
  }

  const getAppointmentsDetails = async () => {
    setLoading(true)
    const instance = NetworkManager(API.APPOINTMENT.APPOINTMENT_LIST)
    const result = await instance.request({}, { appointmentId: checkedInPatient?.appointmentId })
    console.log(result)
    setLoading(false)
  }

  const getPatient = async () => {
    setLoading(true)
    const instance = NetworkManager(API.PATIENT.GET_PATIENT_DETAILS)
    const data = await instance.request({}, { patientId: checkedInPatient?.patientId })
    setpatientData(!fromPatientDetails ? data.data.data : data.data.data[0])
    setLoading(false)
  }

  const getInventory = async () => {
    const instance = NetworkManager(API.INVENTORY.GET_INVENTORY)
    setLoading(true)
    const result = await instance.request({})

    if (result.data.status === "Success") {
      setInventoryData(
        result?.data?.data?.map((inventory) => {
          return { label: inventory?.itemName, ...inventory }
        })
      )
    } else {
      setInventoryData([])
    }
    setLoading(false)
  }

  const addFollowUp = async (state, days, followUpDate) => {
    let payload = null
    if (state === true) {
      payload = {
        date: followUpDate,
        patientId: checkedInPatient?.patientId || selectedPatientId
      }
    } else {
      payload = {
        date: days ? GET_API_DATE(moment(date).add(days, "days").toDate()) : date,
        patientId: checkedInPatient?.patientId || selectedPatientId
      }
    }

    setFollowUpDate(payload?.date)

    const instance = NetworkManager(API.FOLLOW_UP.ADD_FOLLOW_UP)
    const result = await instance.request(payload)

    if (result) {
      if (result?.errors) {
        return
      }
      Toast.info(
        days != 0
          ? `Follow up appointment created succesfully after ${days}`
          : `Follow up appointment created succesfully for ${moment(date, "DD-MM-YYYY").format(
              "DD-MMM-YYYY"
            )}`
      )
    }
  }

  const changeStatus = async () => {
    setLoading(true)

    const instance = NetworkManager(API.APPOINTMENT.CHANGE_STATUS)

    let totalChargePerItem = data?.details?.doctorFee

    for (let i = 0; i < particular?.length; i++) {
      const chargePerItem = particular[i].charge_per_item
      totalChargePerItem += chargePerItem
    }

    setAmount(totalChargePerItem)

    const payload = {
      appointmentId: checkedInPatient?.appointmentId,
      disease: deseases.deseas,
      sugarFasting: deseases.sugarFasting,
      sugarAfterMeal: deseases.sugarAfterMeal,
      bloodPressureSystolic: deseases.bloodPressureSystolic,
      bloodPressureDiastolic: deseases.bloodPressureDiastolic,
      description: deseases.decsription,
      particulars: particular,
      prescriptions: prescription,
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

      setPrescription([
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
          unitToTake: "1"
        }
      ])
      setDeases([])
      handleClose()
      setLoading(false)
      setCheckedInPatient({})
      PatientDispatcher.checkInActive({})
      Toast.success("Patient exited succesfully.")
    }
  }

  let diff = moment.duration(moment().diff(moment(patientData?.dob)))
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      Age: `${diff.years()} Yrs`,
      suger: "",
      bp: 0,
      deseas: "",
      patient_name: patientData?.name,
      gender: patientData?.gender,
      description: ""
    },
    validationSchema: Yup.object().shape({
      deseas: Yup.string().required("Deseas Name is required.")
    }),
    onSubmit: () => {
      // Do something with values
    }
  })

  const { values } = formik || {}

  const changeTab = (tab) => {
    setSelectedTab(tab)
  }

  const changeParticulars = (index, value, key) => {
    let cpyPart = [...particular]
    if (key === "qtyUsed") {
      const numValue = Number(value)
      const maxQty = cpyPart[index].qty || Infinity
      const clampedValue = Math.max(0, Math.min(maxQty, numValue))
      cpyPart[index][key] = clampedValue
      cpyPart[index]["charge_per_item"] = clampedValue * cpyPart[index].charge
    } else {
      cpyPart[index][key] = value
    }
    setParticular(cpyPart)
  }

  const changeParticularsAllValues = (index, value) => {
    let cpyPart = [...particular]
    cpyPart[index] = {
      item: value?.itemName,
      qtyUsed: 1,
      charge: value?.charges,
      charge_per_item: value?.charges,
      itemId: value?._id,
      qty: value?.qty
    }
    setParticular(cpyPart)
  }

  const deletePerticulars = (index) => {
    let cpyPart = [...particular]
    cpyPart.splice(index, 1)
    setParticular(cpyPart)
  }

  const changePrescription = (index, value, key, is_checkbox) => {
    let cpyPart = [...prescription]
    if (key === "unitToTake") {
      cpyPart[index][key] = value
    } else {
      cpyPart[index][key] = is_checkbox ? !cpyPart[index][key] : value
    }
    setPrescription(cpyPart)
  }

  const deletePrescription = (index) => {
    let cpyPart = [...prescription]
    cpyPart.splice(index, 1)
    setPrescription(cpyPart)
  }

  const changeDesease = (value, key) => {
    let cpyPart = { ...deseases }
    cpyPart[key] = value
    setDeases(cpyPart)
  }

  const { healthProfile } = patientData || {}

  useEffect(() => {
    getMedicineData()
  }, [prescriptionInput])

  return (
    <Dialog
      PaperProps={{ 
        sx: { 
          width: "1000px", 
          maxHeight: "90vh",
          borderRadius: "20px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          overflow: "hidden"
        } 
      }}
      maxWidth="md"
      open={open}
      TransitionComponent={Transition}
      keepMounted
      onClose={handleClose}
      aria-describedby="alert-dialog-slide-description">
      
      {/* Enhanced Header with Gradient Background */}
      <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 p-6 text-white">
        <div className="text-center">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <span className="text-3xl">👨‍⚕️</span>
          </div>
          <h2 className="text-2xl font-bold mb-2">Patient Treatment & Diagnosis</h2>
          <p className="text-blue-100 text-sm">Complete patient examination and prescription management</p>
        </div>
      </div>

      <DialogContent className="p-0">
        {loading && <PageLoader />}
        
        <form onSubmit={formik.handleSubmit} className="p-6">
          {/* Enhanced Tab Navigation */}
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm mb-6">
            <div className="flex items-center justify-center space-x-2">
              <button
                type="button"
                onClick={() => changeTab("PP")}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 text-sm ${
                  selectedTab === "PP"
                    ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg transform scale-105"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800"
                }`}
              >
                <span className="flex items-center space-x-2">
                  <span className="text-lg">👤</span>
                  <span>Patient Profile</span>
                  <span className="bg-white/20 px-2 py-1 rounded-full text-xs">Follow Up</span>
                </span>
              </button>
              
              <button
                type="button"
                onClick={() => changeTab("TP")}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 text-sm ${
                  selectedTab === "TP"
                    ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg transform scale-105"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800"
                }`}
              >
                <span className="flex items-center space-x-2">
                  <span className="text-lg">💊</span>
                  <span>Treatment & Prescription</span>
                </span>
              </button>
            </div>
          </div>

          {selectedTab === "PP" ? (
            <div className="space-y-6">
              {/* Patient Profile Section */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200 shadow-sm">
                <h3 className="text-xl font-bold text-blue-800 mb-4 flex items-center">
                  <span className="w-3 h-3 bg-blue-500 rounded-full mr-3"></span>
                  Patient Profile
                </h3>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-blue-600 text-sm font-medium mb-1">Patient Name</p>
                    <p className="text-gray-800 font-semibold">{values?.patient_name || 'N/A'}</p>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-blue-600 text-sm font-medium mb-1">Age</p>
                    <p className="text-gray-800 font-semibold">{values?.Age || 'N/A'}</p>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-blue-600 text-sm font-medium mb-1">Sex</p>
                    <p className="text-gray-800 font-semibold">{GENDERS[values?.gender] || 'N/A'}</p>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-blue-600 text-sm font-medium mb-1">Chief Complaint</p>
                    <p className="text-gray-800 font-semibold">{checkedInPatient?.chiefComplaint || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Current Status Section */}
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200 shadow-sm">
                <h3 className="text-xl font-bold text-emerald-800 mb-4 flex items-center">
                  <span className="w-3 h-3 bg-emerald-500 rounded-full mr-3"></span>
                  Current Status
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-emerald-100">
                    <p className="text-emerald-600 text-sm font-medium mb-2">Allergies</p>
                    <div className="space-y-1">
                      {healthProfile?.allergies?.length > 0 ? (
                        healthProfile.allergies.map((allergy, index) => (
                          <span key={index} className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full mr-1 mb-1">
                            {allergy.name || "N/A"}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 text-sm">No allergies recorded</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border border-emerald-100">
                    <p className="text-emerald-600 text-sm font-medium mb-2">Habits</p>
                    <div className="space-y-1">
                      {healthProfile?.habits?.length > 0 ? (
                        healthProfile.habits.map((habit, index) => (
                          <span key={index} className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full mr-1 mb-1">
                            {habit.name || "N/A"}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 text-sm">No habits recorded</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border border-emerald-100">
                    <p className="text-emerald-600 text-sm font-medium mb-2">Current Treatment</p>
                    <div className="space-y-1">
                      {healthProfile?.currentTreatment?.length > 0 ? (
                        healthProfile.currentTreatment.map((treatment, index) => (
                          <span key={index} className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mr-1 mb-1">
                            {treatment.name || "N/A"}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 text-sm">No current treatment</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Patient History Section */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200 shadow-sm">
                <h3 className="text-xl font-bold text-purple-800 mb-4 flex items-center">
                  <span className="w-3 h-3 bg-purple-500 rounded-full mr-3"></span>
                  Patient History
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-purple-100">
                    <p className="text-purple-600 text-sm font-medium mb-2">Previous Diseases</p>
                    <div className="space-y-1">
                      {healthProfile?.previousDisease?.length > 0 ? (
                        healthProfile.previousDisease.map((disease, index) => (
                          <span key={index} className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full mr-1 mb-1">
                            {disease.name || "N/A"}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 text-sm">No previous diseases</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border border-purple-100">
                    <p className="text-purple-600 text-sm font-medium mb-2">Surgery History</p>
                    <div className="space-y-1">
                      {healthProfile?.surgery?.length > 0 ? (
                        healthProfile.surgery.map((surgery, index) => (
                          <span key={index} className="inline-block bg-pink-100 text-pink-800 text-xs px-2 py-1 rounded-full mr-1 mb-1">
                            {surgery.name || "N/A"}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 text-sm">No surgery history</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Medical History Button */}
              <div className="text-center">
                <NavLink to={`/u/patients/patientDetails?patient_id=${checkedInPatient?.patientId}`}>
                  <button
                    type="button"
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold px-8 py-3 rounded-lg hover:from-indigo-600 hover:to-purple-600 transform hover:scale-105 transition-all duration-300 shadow-lg"
                  >
                    📋 View Complete Medical History
                  </button>
                </NavLink>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Examination and Diagnosis Section */}
              <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-6 border border-orange-200 shadow-sm">
                <h3 className="text-xl font-bold text-orange-800 mb-4 flex items-center">
                  <span className="w-3 h-3 bg-orange-500 rounded-full mr-3"></span>
                  Examination & Diagnosis
                </h3>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white rounded-lg p-4 border border-orange-100">
                    <p className="text-orange-600 text-sm font-medium mb-2">BP Systolic</p>
                    <div className="flex items-center space-x-2">
                      <InputField
                        id="bloodPressureSystolic"
                        type="number"
                        value={deseases?.bloodPressureSystolic}
                        onChange={(value) => changeDesease(value.target.value, "bloodPressureSystolic")}
                        className="flex-1"
                      />
                      <InfoIcon
                        onClick={() => showStatsModal("bloodSugarSystolicStats")}
                        className="text-orange-500 cursor-pointer hover:text-orange-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border border-orange-100">
                    <p className="text-orange-600 text-sm font-medium mb-2">BP Diastolic</p>
                    <div className="flex items-center space-x-2">
                      <InputField
                        id="bloodPressureDiastolic"
                        type="number"
                        value={deseases?.bloodPressureDiastolic}
                        onChange={(value) => changeDesease(value.target.value, "bloodPressureDiastolic")}
                        className="flex-1"
                      />
                      <InfoIcon
                        onClick={() => showStatsModal("bloodSugarDiastolicStats")}
                        className="text-orange-500 cursor-pointer hover:text-orange-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border border-orange-100">
                    <p className="text-orange-600 text-sm font-medium mb-2">Fasting Sugar</p>
                    <div className="flex items-center space-x-2">
                      <InputField
                        id="sugarFasting"
                        type="number"
                        value={deseases?.sugarFasting}
                        onChange={(value) => changeDesease(value.target.value, "sugarFasting")}
                        className="flex-1"
                      />
                      <InfoIcon
                        onClick={() => showStatsModal("sugarFastingStats")}
                        className="text-orange-500 cursor-pointer hover:text-orange-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border border-orange-100">
                    <p className="text-orange-600 text-sm font-medium mb-2">PP Sugar</p>
                    <div className="flex items-center space-x-2">
                      <InputField
                        id="sugarAfterMeal"
                        type="number"
                        value={deseases?.sugarAfterMeal}
                        onChange={(value) => changeDesease(value.target.value, "sugarAfterMeal")}
                        className="flex-1"
                      />
                      <InfoIcon
                        onClick={() => showStatsModal("sugarAfterMealStats")}
                        className="text-orange-500 cursor-pointer hover:text-orange-600 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-white rounded-lg p-4 border border-orange-100">
                    <p className="text-orange-600 text-sm font-medium mb-2">Disease</p>
                    <InputField
                      id="deseas"
                      type="text"
                      placeholder="Enter disease name"
                      value={deseases?.deseas}
                      onChange={(value) => changeDesease(value.target.value, "deseas")}
                    />
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border border-orange-100">
                  <p className="text-orange-600 text-sm font-medium mb-2">Description (Optional)</p>
                  <InputField
                    id="description"
                    placeholder="Enter additional description..."
                    value={deseases.decsription}
                    onChange={(value) => changeDesease(value.target.value, "decsription")}
                    fullWidth
                  />
                </div>
              </div>

              {/* Particulars Section */}
              <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl p-6 border border-cyan-200 shadow-sm">
                <h3 className="text-xl font-bold text-cyan-800 mb-4 flex items-center">
                  <span className="w-3 h-3 bg-cyan-500 rounded-full mr-3"></span>
                  Treatment Particulars
                </h3>
                
                <div className="bg-white rounded-lg p-4 border border-cyan-100 mb-4">
                  <div className="grid grid-cols-12 gap-2 mb-3 text-sm font-medium text-cyan-700">
                    <div className="col-span-5">Item</div>
                    <div className="col-span-3">Quantity</div>
                    <div className="col-span-3">Charges</div>
                    <div className="col-span-1">Action</div>
                  </div>

                  {particular?.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 mb-3 items-center">
                      <div className="col-span-5">
                        <Autocomplete
                          disablePortal
                          id="combo-box-demo"
                          options={inventoryData}
                          onChange={(props, option) => {
                            changeParticularsAllValues(index, option, "item")
                          }}
                          value={item?.item}
                          renderInput={(params) => (
                            <InputField
                              {...params}
                              id="deseas"
                              type="text"
                              placeholder="Select item"
                              value={item?.item}
                              onChange={(value) => {
                                changeParticulars(index, value.target.value, "item")
                              }}
                            />
                          )}
                        />
                      </div>
                      
                      <div className="col-span-3">
                        <InputField
                          id="deseas"
                          type="number"
                          placeholder="Qty"
                          value={item?.qtyUsed}
                          onChange={(event) => {
                            changeParticulars(index, event.target.value, "qtyUsed")
                          }}
                          inputProps={{
                            min: 0,
                            max: item?.qty || Infinity,
                            step: 1
                          }}
                        />
                      </div>
                      
                      <div className="col-span-3">
                        <InputField
                          id="deseas"
                          type="number"
                          placeholder="Charges"
                          value={item?.charge_per_item}
                          onChange={(value) =>
                            changeParticulars(index, value.target.value, "charge_per_item")
                          }
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">₹</InputAdornment>
                            )
                          }}
                        />
                      </div>
                      
                      {index > 0 && (
                        <div className="col-span-1">
                          <button
                            type="button"
                            onClick={() => deletePerticulars(index)}
                            className="w-8 h-8 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors flex items-center justify-center"
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setParticular([...particular, { item: "", qtyUsed: "" }])
                    }}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold px-4 py-2 rounded-lg hover:from-cyan-600 hover:to-blue-600 transform hover:scale-105 transition-all duration-300"
                  >
                    ➕ Add Item
                  </button>
                </div>
              </div>

              {/* Prescription Section */}
              <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl p-6 border border-violet-200 shadow-sm">
                <h3 className="text-xl font-bold text-violet-800 mb-4 flex items-center">
                  <span className="w-3 h-3 bg-violet-500 rounded-full mr-3"></span>
                  Prescription Management
                </h3>
                
                <div className="bg-white rounded-lg p-4 border border-violet-100">
                  <div className="grid grid-cols-12 gap-2 mb-3 text-sm font-medium text-violet-700">
                    <div className="col-span-6">Medication Details</div>
                    <div className="col-span-6">Dosage Schedule</div>
                  </div>

                  {prescription?.map((pres, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
                      <div className="col-span-6 grid grid-cols-3 gap-2">
                        <div>
                          <Autocomplete
                            disablePortal
                            id="combo-box-demo"
                            options={prescriptionSuggestion}
                            onChange={(props, option) => {
                              changePrescription(index, option?.label, "presc")
                            }}
                            value={pres.presc}
                            renderInput={(params) => (
                              <InputField
                                {...params}
                                id="deseas"
                                type="text"
                                placeholder="Medicine"
                                value={pres.presc}
                                onChange={(value) => {
                                  setPrescriptionInput(value.target.value)
                                  changePrescription(index, value.target.value, "presc")
                                }}
                                getOptionLabel={(option) => option.label}
                              />
                            )}
                          />
                        </div>
                        
                        <div>
                          <InputField
                            id="deseas"
                            type="text"
                            placeholder="Drug"
                            value={pres.drug}
                            onChange={(value) =>
                              changePrescription(index, value.target.value, "drug")
                            }
                          />
                        </div>
                        
                        <div>
                          <InputField
                            id="deseas"
                            type="number"
                            placeholder="Unit"
                            value={pres.unit}
                            onChange={(value) =>
                              changePrescription(index, value.target.value, "unit")
                            }
                          />
                        </div>
                      </div>

                      <div className="col-span-6">
                        <div className="grid grid-cols-4 gap-1 text-xs">
                          <div className="text-center">
                            <p className="font-medium text-violet-600 mb-1">Breakfast</p>
                            <div className="flex justify-center space-x-1">
                              <Checkbox
                                onChange={(value) =>
                                  changePrescription(index, value.target.value, "brkPre", true)
                                }
                                checked={pres?.brkPre}
                                {...label}
                                size="small"
                              />
                              <Checkbox
                                onChange={(value) =>
                                  changePrescription(index, value.target.value, "brkPost", true)
                                }
                                checked={pres?.brkPost}
                                {...label}
                                size="small"
                              />
                            </div>
                          </div>
                          
                          <div className="text-center">
                            <p className="font-medium text-violet-600 mb-1">Lunch</p>
                            <div className="flex justify-center space-x-1">
                              <Checkbox
                                onChange={(value) =>
                                  changePrescription(index, value.target.value, "lunchPre", true)
                                }
                                checked={pres?.lunchPre}
                                {...label}
                                size="small"
                              />
                              <Checkbox
                                onChange={(value) =>
                                  changePrescription(index, value.target.value, "lunchPost", true)
                                }
                                checked={pres?.lunchPost}
                                {...label}
                                size="small"
                              />
                            </div>
                          </div>
                          
                          <div className="text-center">
                            <p className="font-medium text-violet-600 mb-1">Dinner</p>
                            <div className="flex justify-center space-x-1">
                              <Checkbox
                                onChange={(value) =>
                                  changePrescription(index, value.target.value, "dnPre", true)
                                }
                                checked={pres?.dnPre}
                                {...label}
                                size="small"
                              />
                              <Checkbox
                                onChange={(value) =>
                                  changePrescription(index, value.target.value, "dnPost", true)
                                }
                                checked={pres?.dnPost}
                                {...label}
                                size="small"
                              />
                            </div>
                          </div>
                          
                          <div className="text-center">
                            <p className="font-medium text-violet-600 mb-1">Dosage</p>
                            <div className="flex justify-center space-x-1">
                              <Checkbox
                                onChange={() => changePrescription(index, "1/2", "unitToTake")}
                                checked={pres?.unitToTake === "1/2"}
                                {...label}
                                size="small"
                              />
                              <Checkbox
                                onChange={() => changePrescription(index, "1", "unitToTake")}
                                checked={pres?.unitToTake === "1"}
                                {...label}
                                size="small"
                              />
                            </div>
                          </div>
                        </div>
                        
                        {index > 0 && (
                          <div className="col-span-12 text-right mt-2">
                            <button
                              type="button"
                              onClick={() => deletePrescription(index)}
                              className="w-6 h-6 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors flex items-center justify-center"
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setPrescription([
                        ...prescription,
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
                          unitToTake: "1"
                        }
                      ])
                    }}
                    className="bg-gradient-to-r from-violet-500 to-purple-500 text-white font-semibold px-4 py-2 rounded-lg hover:from-violet-600 hover:to-purple-600 transform hover:scale-105 transition-all duration-300"
                  >
                    💊 Add Prescription
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>
      </DialogContent>

      {/* Enhanced Footer Actions */}
      <DialogActions className="p-6 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between w-full">
          {/* Follow-up Section */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl p-4 flex items-center space-x-4">
            <span className="font-semibold">Next Follow Up:</span>
            <div className="flex space-x-2">
              <button
                onClick={() => addFollowUp(false, 3, null)}
                className="w-8 h-8 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
              >
                3
              </button>
              <button
                onClick={() => addFollowUp(false, 7, null)}
                className="w-8 h-8 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
              >
                7
              </button>
              <button
                onClick={() => addFollowUp(false, 15, null)}
                className="w-8 h-8 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
              >
                15
              </button>
              <button
                onClick={() => addFollowUp(false, 30, null)}
                className="w-8 h-8 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
              >
                30
              </button>
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <CalenderDatePicker
                  date={date}
                  setDate={(val) => {
                    addFollowUp(true, 0, moment(val).format("YYYY-MM-DD"))
                  }}
                  isCalenderIcon={true}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={() => handleClose()}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-all duration-300"
            >
              ❌ Cancel
            </button>
            
            <button
              type="submit"
              onClick={selectedTab === "PP" ? () => setSelectedTab("TP") : () => changeStatus()}
              className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all duration-300 shadow-lg"
            >
              {selectedTab === "PP" ? "➡️ Next" : "✅ Complete & Exit"}
            </button>
          </div>
        </div>
      </DialogActions>

      <StatsModal
        open={isStatsModalOpen}
        onClose={() => setStatsModalOpen(false)}
        content={modalContent}
        patientId={patientIdForModal}
      />
    </Dialog>
  )
}
