import React, { useState } from "react"
import { Grid, Button } from "@mui/material"
import { SearchInput, AddButton, AddPatient } from "components"
import AddTentativePatient from "components/Modals/AddTentativePatient"
import TentativePatientsModal from "components/Modals/TentativePatientsModal"
import RefreshIcon from "@mui/icons-material/Refresh"
import CalendarTodayIcon from "@mui/icons-material/CalendarToday"
import moment from "moment"

function UperStrip({ date, setDate, setSearch, search, getAppointments, tentativePatientList = [], doctors = [], userType }) {
  const [openAddPatient, setOpenAddPatient] = useState(false)
  const [openAddTentativePatient, setOpenAddTentativePatient] = useState(false)
  const [openTentativePatientsModal, setOpenTentativePatientsModal] = useState(false)

  const handleOpenAddPatient = () => {
    setOpenAddPatient(true)
  }

  const handleOpenAddTentativePatient = () => {
    setOpenAddTentativePatient(true)
  }

  const handleCloseAddPatient = () => {
    setOpenAddPatient(false)
    getAppointments()
  }
  
  const handleCloseAddTentativePatient = () => {
    setOpenAddTentativePatient(false)
    getAppointments()
  }

  const handleOpenTentativePatientsModal = () => {
    setOpenTentativePatientsModal(true)
  }

  const handleCloseTentativePatientsModal = () => {
    setOpenTentativePatientsModal(false)
  }

  const handleDateChange = (e) => {
    setDate(new Date(e.target.value))
  }

  return (
    <div className="bg-white border-b border-gray-100">
      <div className="w-full px-3 py-2">
        <div className="flex flex-col lg:flex-row lg:items-center space-y-2 lg:space-y-0">
          {/* Left Side - Search and Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 lg:flex-1">
            {/* Search Input */}
            <div className="w-full sm:w-auto">
              <SearchInput
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                }}
                setSearch={setSearch}
                label="Find Patient"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              <AddButton onClick={handleOpenAddPatient} />
              
              <Button
                variant="contained"
                color="primary"
                startIcon={<RefreshIcon />}
                onClick={getAppointments}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg transition-all duration-200 ease-in-out hover:shadow-md transform hover:-translate-y-0.5 text-sm"
              >
                Refresh
              </Button>

              <Button
                variant="outlined"
                color="primary"
                onClick={handleOpenAddTentativePatient}
                className="border-blue-600 text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-all duration-200 ease-in-out hover:shadow-md transform hover:-translate-y-0.5 text-sm"
              >
                Add Tentative
              </Button>

              <Button
                variant="contained"
                color="secondary"
                onClick={handleOpenTentativePatientsModal}
                className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg transition-all duration-200 ease-in-out hover:shadow-md transform hover:-translate-y-0.5 text-sm"
              >
                View Tentative ({tentativePatientList.length})
              </Button>
            </div>
          </div>

          {/* Right Side - Date Picker */}
          <div className="flex items-center space-x-2 lg:ml-auto">
            {/* Doctor Names and Colors */}
            {doctors && doctors.length > 0 && (
              <div className="flex items-center space-x-2 mr-4">
                <span className="text-xs font-medium text-gray-600">
                  {userType === "doctor" ? "Your Schedule:" : "All Doctors:"}
                </span>
                <div className="flex items-center space-x-2">
                  {doctors.map((doctor, index) => (
                    <div
                      key={doctor._id || index}
                      className="flex items-center space-x-1 px-2 py-1 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div
                        className="w-3 h-3 rounded-full border border-gray-300"
                        style={{ backgroundColor: doctor.details?.color || '#6B7280' }}
                      ></div>
                      <span className="text-xs font-medium text-gray-700">
                        {doctor.details?.doctorName || 'Unknown Doctor'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex items-center space-x-1 text-gray-600">
              <CalendarTodayIcon className="text-blue-500 text-sm" />
              <span className="text-xs font-medium">Select Date:</span>
            </div>
            
            <input
              type="date"
              value={moment(date).format("YYYY-MM-DD")}
              onChange={handleDateChange}
              className="px-2 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 ease-in-out hover:border-blue-400 focus:outline-none text-sm"
            />
            
            <div className="text-xs text-gray-500 bg-blue-50 px-2 py-0.5 rounded-full font-medium">
              {moment(date).format("MMM DD, YYYY")}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {openAddPatient && (
        <AddPatient
          date={date}
          open={openAddPatient}
          patientId={-1}
          handleClose={handleCloseAddPatient}
        />
      )}
      
      {openAddTentativePatient && (
        <AddTentativePatient
          date={date}
          open={openAddTentativePatient}
          patientId={-1}
          handleClose={handleCloseAddTentativePatient}
        />
      )}

              {openTentativePatientsModal && (
          <TentativePatientsModal
            open={openTentativePatientsModal}
            onClose={handleCloseTentativePatientsModal}
            tentativePatientList={tentativePatientList}
            doctors={doctors}
            onRefresh={() => {
              // This will trigger a refresh of the tentative patients list
              // The parent component (Dashboard) should handle this
              console.log('Refreshing tentative patients list...')
              // You can add a callback here to refresh the data
            }}
          />
        )}
    </div>
  )
}

export default UperStrip
