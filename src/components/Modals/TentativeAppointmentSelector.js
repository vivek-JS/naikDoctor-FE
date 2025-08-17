import React, { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import { NetworkManager, API } from "network/core"
import { Toast } from "helpers/toasts/toastHelper"
import moment from "moment"

export default function TentativeAppointmentSelector({ 
  open, 
  handleClose, 
  onSelectTentativeAppointment,
  date 
}) {
  const [tentativeAppointments, setTentativeAppointments] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  
  const headerData = useSelector((state) => state?.userData?.userData?.details)
  const hospitalId = headerData?._id

  useEffect(() => {
    if (open && hospitalId && date) {
      fetchTentativeAppointments()
    }
  }, [open, hospitalId, date])

  const fetchTentativeAppointments = async () => {
    try {
      setLoading(true)
      console.log('=== FETCHING TENTATIVE APPOINTMENTS ===')
      console.log('Hospital ID:', hospitalId)
      console.log('Date:', moment(date).format('YYYY-MM-DD'))
      
      const instance = NetworkManager(API.TENTATIVE_PATIENT.GET_TENTATIVE_PATIENT_LIST)
      const result = await instance.request({}, { 
        hospitalId, 
        date: moment(date).format('YYYY-MM-DD') 
      })
      
      console.log('Tentative appointments API response:', result)
      console.log('Response status:', result?.data?.status)
      console.log('Response data:', result?.data?.data)
      
      if (result?.data?.status && result.data.data) {
        const tentativeList = result.data.data.info || []
        console.log('Setting tentative appointments:', tentativeList.length, 'items')
        setTentativeAppointments(tentativeList)
      } else {
        console.log('No tentative appointments data in API response')
        setTentativeAppointments([])
      }
    } catch (error) {
      console.error('❌ Error fetching tentative appointments:', error)
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      })
      Toast.error('Failed to fetch tentative appointments')
      setTentativeAppointments([])
    } finally {
      setLoading(false)
    }
  }

  const handleSelectAppointment = (tentativeAppointment) => {
    console.log('=== SELECTING TENTATIVE APPOINTMENT ===')
    console.log('Selected appointment:', tentativeAppointment)
    console.log('Patient data:', tentativeAppointment?.patient)
    console.log('Assigned doctor:', tentativeAppointment?.assignedDoctor)
    console.log('Serial number:', tentativeAppointment?.serialNumber)
    
    onSelectTentativeAppointment(tentativeAppointment)
    handleClose()
  }

  const filteredAppointments = tentativeAppointments.filter(item => {
    if (!item.patient) return false
    
    const searchLower = searchTerm.toLowerCase()
    return (
      item.patient.name?.toLowerCase().includes(searchLower) ||
      item.patient.mobileNumber?.includes(searchTerm) ||
      item.patient.address?.toLowerCase().includes(searchLower)
    )
  })

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[999999] overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-80 transition-opacity"
        onClick={handleClose}
        style={{ backdropFilter: 'blur(4px)' }}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-blue-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Select Tentative Appointment</h2>
                <p className="text-green-100 mt-1 text-sm">
                  Choose a tentative appointment to convert to scheduled appointment
                </p>
              </div>
              <button
                onClick={handleClose}
                className="text-white hover:text-green-100 transition-colors duration-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-4">
            {/* Search */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search by patient name, mobile, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            {/* Refresh Button */}
            <div className="mb-4 flex justify-between items-center">
              <button
                onClick={fetchTentativeAppointments}
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {loading ? 'Refreshing...' : 'Refresh List'}
              </button>
              <span className="text-sm text-gray-600">
                {filteredAppointments.length} tentative appointment(s) found
              </span>
            </div>

            {/* Appointments List */}
            <div className="max-h-96 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                  <span className="ml-2 text-gray-600">Loading tentative appointments...</span>
                </div>
              ) : filteredAppointments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  {searchTerm ? 'No tentative appointments match your search' : 'No tentative appointments found for this date'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAppointments.map((item, index) => (
                    <div
                      key={item._id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-green-300 hover:shadow-md transition-all duration-200 cursor-pointer bg-gradient-to-r from-gray-50 to-green-50"
                      onClick={() => handleSelectAppointment(item)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded-full">
                              #{item.serialNumber || index + 1}
                            </div>
                            <h3 className="font-semibold text-gray-800 text-lg">
                              {item.patient?.name || 'Unknown Patient'}
                            </h3>
                            {item.assignedDoctor && (
                              <div className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                Doctor Assigned
                              </div>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Mobile:</span> {item.patient?.mobileNumber || 'N/A'}
                            </div>
                            <div>
                              <span className="font-medium">Email:</span> {item.patient?.email || 'N/A'}
                            </div>
                            <div>
                              <span className="font-medium">Address:</span> {item.patient?.address || 'N/A'}
                            </div>
                            <div>
                              <span className="font-medium">Created:</span> {moment(item.tentativeAppointmentCreatedAt).format('MMM DD, YYYY hh:mm A')}
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-green-600 font-semibold text-sm">
                            Click to Select
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Convert to scheduled
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Selected date: {moment(date).format('MMMM DD, YYYY')}
              </div>
              <button
                onClick={handleClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 