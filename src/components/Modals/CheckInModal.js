import React, { useEffect, useState, useRef } from "react"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import Slide from "@mui/material/Slide"
import { Grid } from "@mui/material"
import patient from "assets/icons/patient_logo.svg"
import call_logo from "assets/icons/call_logo.svg"
import Box from "@mui/material/Box"
import Stepper from "@mui/material/Stepper"
import Step from "@mui/material/Step"
import StepLabel from "@mui/material/StepLabel"
import StepConnector, { stepConnectorClasses } from "@mui/material/StepConnector"
import { styled } from "@mui/material/styles"
import TooltipRef from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { NetworkManager, API } from "network/core"
import { PageLoader } from "components"
import Chip from "@mui/material/Chip"
import { Toast } from "helpers/toasts/toastHelper"
import { GET_API_DATE } from "utils/dateUtils"
import CashDenominationModal from "./CashDenominationModal"
import { PatientDispatcher } from "redux/dispatcher/PatientState"
import { fetchReceptionists } from "pages/private/admin/listAdmin"
import DoctorSelectionPopover from "./DoctorSelectionPopover"
import Prescription from "pages/private/dashboard/Prescription"
import Invoice from "pages/private/dashboard/Invoice"

const steps = [
  { label: "Appointed", value: 0, icon: "📅" },
  { label: "In Waiting", value: 1, icon: "⏳" },
  { label: "Check In", value: 2, icon: "✅" },
  { label: "Exit", value: 3, icon: "🚪" }
]

const QontoConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 10,
    left: "calc(-50% + 12px)",
    right: "calc(50% + 12px)"
  },
  [`&.${stepConnectorClasses.active}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      borderColor: "#4E43D6"
    }
  },
  [`&.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      borderColor: "#10B981"
    }
  },
  [`& .${stepConnectorClasses.line}`]: {
    borderColor: theme.palette.mode === "dark" ? "#E5E7EB" : "#E5E7EB",
    borderTopWidth: 3,
    borderRadius: 1
  }
}))

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="right" ref={ref} {...props} />
})

/**
 * CheckInModal Component
 * 
 * Props:
 * - Prescriptionpopup: Function to open prescription modal/view (optional)
 * - Invoicepopup: Function to open invoice modal/view (optional)
 * 
 * If these functions are not provided, the component will use built-in modals
 * for prescription and invoice functionality.
 */
const CheckInModal = ({
  status,
  date,
  time,
  open,
  handleClose,
  name,
  mobile,
  treatment,
  payment_status,
  payment_mode,
  Prescriptionpopup,
  Invoicepopup,
  appointmentId,
  amount,
  setCheckedInPatient
}) => {
  const [showPaymentMode, setShowPaymentMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [appointmentData, setAppointmentData] = useState({})
  const [cashModalOpen, setCashModalOpen] = useState(false)
  const [doctors, setDoctors] = useState([])

  // For doctor selection popover
  const [doctorPopoverOpen, setDoctorPopoverOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState(null)
  const stepperRef = useRef(null)

  // For prescription and invoice modals
  const [prescriptionModalOpen, setPrescriptionModalOpen] = useState(false)
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false)

  useEffect(() => {
    getAppointments()
  }, [])

  useEffect(() => {
    fetchReceptionists(setDoctors)
  }, [])

  const getAppointments = async () => {
    setLoading(true)
    const instance = NetworkManager(API.APPOINTMENT.APPOINTMENT_LIST)
    const result = await instance.request({}, { appointmentId: appointmentId })
    setAppointmentData(result?.data?.data)
    setLoading(false)
  }

  // Filter only valid doctors (with _id and doctorName)
  const validDoctors = doctors.filter(
    (doctor) => doctor._id && doctor.details && doctor.details.doctorName
  )

  const changeStatus = async (e, value, doctorId = null) => {
    // If same status, do nothing
    if (status === value) {
      return
    }

    // If status is changing to 2 (Check In) and we have multiple doctors
    if (value === 2 && validDoctors.length > 1 && !doctorId) {
      // Check if appointment already has a doctor assigned
      if (appointmentData?.doctorId) {
        // Use the existing doctor from appointment
        doctorId = appointmentData.doctorId
        console.log('🔍 Using existing doctor from appointment:', doctorId)
      } else {
        // Only show doctor selection if no doctor is assigned
        setAnchorEl(e.currentTarget)
        setDoctorPopoverOpen(true)
        return
      }
    }

    // If there's only one doctor, automatically select it
    if (value === 2 && validDoctors.length === 1 && !doctorId) {
      doctorId = validDoctors[0]._id
    }

    setLoading(true)
    const instance = NetworkManager(API.APPOINTMENT.CHANGE_STATUS)

    const payload = {
      appointmentId: appointmentId,
      appointmentStatus: value
    }

    // Add doctor ID to payload if provided
    if (doctorId) {
      payload.doctorId = doctorId
    }

    const result = await instance.request(payload, [])

    if (result) {
      setLoading(false)
      if (value === 2) {
        Toast.success("Patient checked in successfully")
      } else if (value === 3) {
        Toast.success("Patient exited successfully")
      } else {
        Toast.success("Status updated successfully")
      }
      handleClose(e)
    } else {
      setLoading(false)
      Toast.error("Failed to update status")
    }
  }

  const handleDoctorSelect = (doctor) => {
    setDoctorPopoverOpen(false)
    // Call changeStatus with the doctor ID
    changeStatus(null, 2, doctor._id)
  }

  // Default functions for prescription and invoice if not provided as props
  const defaultPrescriptionPopup = () => {
    setPrescriptionModalOpen(true)
  }

  const defaultInvoicePopup = () => {
    setInvoiceModalOpen(true)
  }

  // Use provided functions or fallback to defaults
  const prescriptionFunction = Prescriptionpopup || defaultPrescriptionPopup
  const invoiceFunction = Invoicepopup || defaultInvoicePopup
  
  const handleCashPaymentClick = (e) => {
    e.stopPropagation()
    setCashModalOpen(true)
    setShowPaymentMode(false)
  }

  const handleCashModalClose = () => {
    setCashModalOpen(false)
  }

  const handleCashPaymentConfirm = async (
    cashPaymentParticulars,
    totalReceived,
    changeToReturn
  ) => {
    setLoading(true)
    const instance = NetworkManager(API.APPOINTMENT.CHANGE_STATUS)

    const result = await instance.request({
      date: GET_API_DATE(date),
      appointmentId,
      time,
      paymentStatus: true,
      paymentMode: "by_cash",
      cashPaymentParticulars,
      amount: totalReceived - changeToReturn
    })

    if (result) {
      setLoading(false)
      Toast.success("Cash payment processed successfully")
      setCashModalOpen(false)
      handleClose()
      setCheckedInPatient({})
      PatientDispatcher.checkInActive({})
    } else {
      setLoading(false)
      Toast.error("Failed to process payment")
    }
  }

  const updatePaymentStatus = async (status, mode, e) => {
    if (mode === "by_cash") {
      handleCashPaymentClick(e)
      return
    }

    setLoading(true)
    const instance = NetworkManager(API.APPOINTMENT.CHANGE_STATUS)
    const result = await instance.request({
      date: GET_API_DATE(date),
      appointmentId,
      time,
      paymentStatus: status,
      paymentMode: mode,
      amount
    })

    if (result) {
      setLoading(false)
      Toast.success("Payment updated successfully")
      handleClose(e)
      setCheckedInPatient({})
      PatientDispatcher.checkInActive({})
    } else {
      setLoading(false)
      Toast.error("Failed to update payment")
    }
  }

  const getStatusColor = (stepValue) => {
    if (stepValue < status) return "text-green-600 bg-green-100"
    if (stepValue === status) return "text-blue-600 bg-blue-100"
    return "text-gray-400 bg-gray-100"
  }

  const getStatusIcon = (stepValue) => {
    if (stepValue < status) return "text-green-600"
    if (stepValue === status) return "text-blue-600"
    return "text-gray-400"
  }

  return (
    <>
      <Dialog
        PaperProps={{
          sx: { 
            width: 400, 
            maxHeight: "80vh", 
            borderRadius: "20px",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            overflow: "hidden"
          }
        }}
        open={open}
        TransitionComponent={Transition}
        keepMounted
        onClose={handleClose}
        aria-describedby="alert-dialog-slide-description">
        
        {/* Enhanced Header with Gradient Background */}
        <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 p-6 text-white">
          <div className="absolute top-0 right-0 p-3">
            {appointmentData?.status == 3 && treatment?.amt > 0 && (
              <div className="transform rotate-12">
                <Chip
                  label={payment_status ? `PAID ₹${treatment?.amt} ${payment_mode}` : "UNPAID"}
                  className={`font-bold text-sm px-3 py-1 ${
                    payment_status 
                      ? "bg-green-500 text-white shadow-lg" 
                      : "bg-red-500 text-white shadow-lg"
                  }`}
                  style={{
                    backgroundColor: payment_status ? "#10B981" : "#EF4444",
                    color: "#FFFFFF"
                  }}
                />
              </div>
            )}
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
              <span className="text-2xl">👨‍⚕️</span>
            </div>
            <h2 className="text-xl font-bold mb-1">Patient Check-In</h2>
            <p className="text-blue-100 text-sm">Manage appointment status</p>
          </div>
        </div>

        <DialogContent className="p-6">
          {loading && <PageLoader />}

          {/* Patient Information Cards */}
          <div className="space-y-4 mb-6">
            {/* Patient Name Card */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <img src={patient} alt="Patient" className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <TooltipRef title={name}>
                    <Typography className="font-semibold text-gray-800 text-lg truncate">
                      {name}
                    </Typography>
                  </TooltipRef>
                  <p className="text-blue-600 text-sm">Patient Name</p>
                </div>
              </div>
            </div>

            {/* Mobile Number Card */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <img src={call_logo} alt="Call" className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <Typography className="font-semibold text-gray-800 text-lg">
                    {mobile}
                  </Typography>
                  <p className="text-green-600 text-sm">Contact Number</p>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Status Stepper */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-6">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Appointment Status</h3>
              <p className="text-gray-600 text-sm">Click on any step to update status</p>
            </div>
            
            <div className="relative">
              <Stepper 
                activeStep={status} 
                alternativeLabel 
                connector={<QontoConnector />}
                className="mb-4"
              >
                {steps?.map((step, index) => (
                  <Step key={step.label}>
                    <StepLabel
                      style={payment_status ? { pointerEvents: "none" } : { cursor: "pointer" }}
                      onClick={(e) => changeStatus(e, step.value)}
                      className="hover:scale-105 transition-transform duration-200"
                    >
                      <div className="flex flex-col items-center space-y-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                          getStatusColor(step.value)
                        }`}>
                          {step.icon}
                        </div>
                        <span className={`text-xs font-medium transition-colors duration-300 ${
                          getStatusIcon(step.value)
                        }`}>
                          {step.label}
                        </span>
                      </div>
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </div>
          </div>

          {/* Payment Section - Enhanced */}
          {appointmentData?.status == 3 && (
            <div className="space-y-4">
              {/* Payment Collection */}
              {!payment_status && (
                <div 
                  className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-200 shadow-sm hover:shadow-md transition-all duration-300"
                  onMouseLeave={() => setShowPaymentMode(false)}
                >
                  <div className="text-center mb-3">
                    <h4 className="font-semibold text-amber-800 mb-1">Payment Collection</h4>
                    <p className="text-amber-600 text-sm">Select payment method</p>
                  </div>
                  
                  <div
                    onMouseEnter={() => setShowPaymentMode(true)}
                    className="transition-all duration-300"
                  >
                    {!showPaymentMode && (
                      <button className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold py-3 px-4 rounded-lg hover:from-amber-600 hover:to-orange-600 transform hover:scale-105 transition-all duration-300 shadow-lg">
                        💰 Collect Payment of ₹{appointmentData?.treatment?.amount || ""}
                      </button>
                    )}

                    {showPaymentMode && (
                      <div className="grid grid-cols-2 gap-3 animate-fadeIn">
                        <button
                          className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-indigo-600 transform hover:scale-105 transition-all duration-300 shadow-lg"
                          onClick={(e) => updatePaymentStatus(true, "by_upi", e)}
                        >
                          📱 UPI Payment
                        </button>
                        <button
                          className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold py-3 px-4 rounded-lg hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all duration-300 shadow-lg"
                          onClick={(e) => updatePaymentStatus(true, "by_cash", e)}
                        >
                          💵 Cash Payment
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                {appointmentData?.status == 3 && (
                  <button
                    onClick={() => {
                      invoiceFunction()
                    }}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 px-4 rounded-lg hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-300 shadow-lg"
                  >
                    📄 Invoice Details
                  </button>
                )}
                
                <button
                  onClick={() => {
                    prescriptionFunction()
                  }}
                  className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 text-white font-semibold py-3 px-4 rounded-lg hover:from-indigo-600 hover:to-blue-600 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  💊 View Prescription
                </button>
              </div>
            </div>
          )}
        </DialogContent>

        {/* Cash Denomination Modal */}
        <CashDenominationModal
          open={cashModalOpen}
          handleClose={handleCashModalClose}
          totalAmount={appointmentData?.treatment?.amount || 0}
          onConfirm={handleCashPaymentConfirm}
        />

        {/* Doctor Selection Popover */}
        <DoctorSelectionPopover
          anchorEl={anchorEl}
          open={doctorPopoverOpen}
          handleClose={() => setDoctorPopoverOpen(false)}
          doctors={doctors}
          onSelectDoctor={handleDoctorSelect}
        />

        {/* Prescription Modal */}
        <Prescription
          openPopup={prescriptionModalOpen}
          closePopup={() => setPrescriptionModalOpen(false)}
          appointmentDate={date}
          appointmentTime={time}
          appointmentId={appointmentId}
        />

        {/* Invoice Modal */}
        <Invoice
          openPopup={invoiceModalOpen}
          closePopup={() => setInvoiceModalOpen(false)}
          appointmentDate={date}
          appointmentTime={time}
        />
      </Dialog>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </>
  )
}

export default CheckInModal
