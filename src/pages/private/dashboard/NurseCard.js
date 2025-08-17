import React, { useState, useEffect, useRef } from "react"
import { Typography, Button } from "@mui/material"
import { PageLoader } from "components"
import { useSelector } from "react-redux"
import moment from "moment"
import CheckInModal from "components/Modals/CheckInModal"
import { NetworkManager, API } from "network/core"
import { Toast } from "helpers/toasts/toastHelper"
import { confirmAlert } from "react-confirm-alert"
import "react-confirm-alert/src/react-confirm-alert.css"
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline"
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety"
import VisibilityIcon from "@mui/icons-material/Visibility"

const NurseCard = ({
  status,
  treatment,
  getAppointments,
  date,
  name,
  time,
  provided = null,
  patient_id,
  mobile,
  handleOpenAddPatient,
  setOpenDoctorsModal,
  checinModalAfterOut,
  payment_status,
  payment_mode,
  appointmentId,
  amount,
  checkedInPatient,
  userType,
  setCheckedInPatient,
  doctorColor,
  draggable = false,
  onDragStart = null,
  onDragEnd = null,
  isDragging = false,
  draggedAppointment = null,
  onOpenHealthData = null,
  patient = null
}) => {
  const headerData = useSelector((state) => {
    return state?.userData.userData?.details
  })
  const { tpp } = headerData || {}
  const ref = useRef(null)
  const [loading, setLoading] = useState(false)
  const [openCheckin, setOpenCheckin] = useState(false)

  const isCurrentAppointment = moment().isBetween(
    moment(time, "HH:mm"),
    moment(time, "HH:mm").add(tpp, "minutes")
  )

  const handleCloseAddPatient = (e) => {
    e.stopPropagation()
    getAppointments()
    setOpenCheckin(false)
  }
  


  useEffect(() => {
    if (checkedInPatient && userType !== "super admin") {
      if (checkedInPatient?.appointmentId === appointmentId)
        setOpenCheckin(checkedInPatient?.appointmentStatus == 3)
    }
  }, [checkedInPatient])
  
  useEffect(() => {
    if (time == checinModalAfterOut) {
      setOpenCheckin(true)
    }
  }, [checinModalAfterOut])
  
  useEffect(() => {
    if (ref) {
      ref.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [ref, date])

  const deleteAppointment = async () => {
    setLoading(true)

    const instance = NetworkManager(API.APPOINTMENT.DELETE_APPOINTMENT)
    const payload = { appointmentId: appointmentId, date: moment(date).format("YYYY-MM-DD") }
    const result = await instance.request(payload)
    if (result?.code) {
      getAppointments()
      Toast.success("Appointment Cancelled Successfully.")
    }
    setLoading(false)
  }

  const submit = (id) => {
    confirmAlert({
      customUI: ({ onClose }) => {
        return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
              <h1 className="text-xl font-bold text-gray-900 mb-4">Are you sure?</h1>
              <p className="text-gray-600 mb-6">{`Do you want to delete appointment of ${name} ?`}</p>
              <div className="flex space-x-3">
                <Button 
                  className="flex-1 bg-gray-200 text-gray-800 hover:bg-gray-300"
                  onClick={onClose}
                >
                  No
                </Button>
                <Button 
                  className="flex-1 bg-red-600 text-white hover:bg-red-700"
                  onClick={() => {
                    deleteAppointment()
                    onClose()
                  }}
                >
                  Yes, Delete
                </Button>
              </div>
            </div>
          </div>
        )
      }
    })
  }

  return (
    <>
      {loading && <PageLoader />}

      <div
        className={`rounded-lg p-2 transition-all duration-300 ease-in-out hover:shadow-sm hover:border-b-2 hover:border-b-gray-300 mb-1 relative ${
          isCurrentAppointment ? 'ring-2 ring-blue-500 ring-opacity-50' : ''
        }`}
        style={{
          backgroundColor: status === 3 ? '#f0fdf4' : status === 2 ? '#f0f4ff' : '#ffffff',
          borderLeft: status === 2 ? '8px solid #4E43D6' : `8px solid ${doctorColor || '#4E43D6'}`,
          opacity: isDragging && draggedAppointment?._id === appointmentId ? 0.5 : 1,
          transform: isDragging && draggedAppointment?._id === appointmentId ? 'rotate(5deg)' : 'none',
          cursor: draggable ? "grab" : "pointer",
          height: "42px",
          minHeight: "42px"
        }}
        onClick={() => {
          patient_id ? setOpenCheckin(true) : handleOpenAddPatient(time)
        }}
        ref={provided?.innerRef || null}
        draggable={draggable}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        {...(provided?.draggableProps || {})}
        {...(provided?.dragHandleProps || {})}
      >
        {/* Green Dot - Only for waiting status patients */}
        {status === 1 && (
          <div 
            className="absolute -top-1 left-1 w-3 h-3 rounded-full border border-white shadow-sm z-10"
            style={{ backgroundColor: '#10B981' }}
            title="Waiting status indicator"
          />
        )}

        {/* Simple Layout - Time, Name, and Action Buttons */}
        <div className="flex items-center justify-between h-full">
          {/* Time */}
          <div 
            className="text-sm font-semibold text-gray-700"
            style={{
              textDecoration: status === 3 ? 'line-through' : 'none',
              color: status === 3 ? '#6b7280' : undefined
            }}
          >
            {moment(time, "HH:mm").format("hh:mm A")}
          </div>
          
          {/* Patient Name - More Prominent */}
          <div className="flex-1 text-center">
            <Typography 
              className={`font-black text-lg ${name ? 'text-gray-900' : 'text-gray-500 italic'}`}
              noWrap
              style={{ 
                fontWeight: 900,
                textDecoration: status === 3 ? 'line-through' : 'none',
                color: status === 3 ? '#6b7280' : undefined
              }}
            >
              {name || "Not Appointed"}
            </Typography>
          </div>
          
          {/* Right Side - Action Buttons */}
          <div className="flex items-center gap-1">
            {/* Health Data Buttons - Only show for appointed patients */}
            {patient_id && name && onOpenHealthData && (
              <>
                {/* View Health Data Button */}
                <button
                  onClick={async (e) => {
                    e.stopPropagation()
                    await onOpenHealthData(patient, true) // true for view mode
                  }}
                  className="text-blue-500 hover:text-blue-700 transition-colors duration-200 p-1 rounded-full hover:bg-blue-50"
                  title="View Health Data"
                >
                  <VisibilityIcon className="w-4 h-4" />
                </button>
                
                {/* Edit Health Data Button */}
                <button
                  onClick={async (e) => {
                    e.stopPropagation()
                    await onOpenHealthData(patient, false) // false for edit mode
                  }}
                  className="text-green-500 hover:text-green-700 transition-colors duration-200 p-1 rounded-full hover:bg-green-50"
                  title="Edit Health Data"
                >
                  <HealthAndSafetyIcon className="w-4 h-4" />
                </button>
              </>
            )}
            
            {/* Delete Button - Only show for appointed patients */}
            {patient_id && name && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  submit(appointmentId)
                }}
                className="text-red-500 hover:text-red-700 transition-colors duration-200 p-1 rounded-full hover:bg-red-50"
                title="Delete Appointment"
              >
                <DeleteOutlineIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Check-in Modal */}
      {openCheckin && (
        <CheckInModal
          open={openCheckin}
          handleClose={handleCloseAddPatient}
          name={name}
          patient_id={patient_id}
          mobile={mobile}
          date={date}
          time={time}
          status={status}
          setOpenDoctorsModal={setOpenDoctorsModal}
          treatment={treatment}
          payment_status={payment_status}
          payment_mode={payment_mode}
          appointmentId={appointmentId}
          amount={amount}
          setCheckedInPatient={setCheckedInPatient}
        />
      )}
    </>
  )
}

export default NurseCard
