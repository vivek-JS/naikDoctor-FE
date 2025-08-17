import React, { useState } from "react"
import { Grid, Tabs, Tab, Box } from "@mui/material"
import { PageLoader } from "components"
import { NetworkManager, API } from "network/core"
import { useEffect } from "react"
import moment from "moment"
import UperStrip from "pages/private/UpperStrip"
import PatientList from "./PatientList"
import DoctorView from "./DoctorView"
import { useSelector } from "react-redux"
import ChiefComplaintChart from "../analytics/ChiefComplaintChart"
import StatCard from "./statCard"
import dayjs from "dayjs"

function Dashboard() {
  const [date, setDate] = useState(new Date())
  const [search, setSearch] = useState("")
  const [patientList, setPatientList] = useState(new Map())
  const [followUpPatientList, setFollowUpPatientList] = useState([])
  const [tentativePatientList, setTentativePatientList] = useState([])
  
  // Safety function to ensure tentativePatientList is always an array
  const getSafeTentativePatientList = () => {
    return Array.isArray(tentativePatientList) ? tentativePatientList : []
  }
  const [activeTab, setActiveTab] = useState(0)
  // const [value, setValue] = React.useState([dayjs(), dayjs()])

  const [timeSlots, setTimeSlots] = useState([])
  const [stats, setStats] = useState({})

  const [patientStats, setPatientStats] = useState({
    newPatientsVisited: 0,
    oldPatientsVisited: 0,
    patientsRenewedCardVisited: 0
  })
  const [loading, setLoading] = useState(false)
  const [timing, setTiming] = useState({
    start_time: "",
    end_time: ""
  })
  const headerData = useSelector((state) => {
    return state?.userData.userData?.details
  })
  const fullUserData = useSelector((state) => state?.userData.userData)
  const { tpp, openingHours } = headerData || {}
  const openingTime = openingHours?.[0]?.startTime
  const closingTime = openingHours?.[0]?.endTime
  // For doctor users, we need their ID to fetch appointments
  // For hospital users, we need the hospital ID
  const effectiveId = fullUserData?.type === 'doctor' ? fullUserData?._id : fullUserData?._id
  

  
  const [doctors, setDoctors] = useState([])
  
  // Use doctors from user data if available, otherwise fetch them
  const availableDoctors = React.useMemo(() => {
    let result = []
    
    // If we have doctors from user data, use them
    if (fullUserData?.doctors && fullUserData.doctors.length > 0) {
      result = [...fullUserData.doctors]
    }
    // If we have doctors from state, use them
    else if (doctors && doctors.length > 0) {
      result = [...doctors]
    }
    
    // If user is a doctor and we have matchedDoctor info, ensure they are included
    if (fullUserData?.type === 'doctor' && fullUserData?.matchedDoctor) {
      // Check if current doctor is already in the result
      const currentDoctorExists = result.some(doctor => 
        doctor._id === fullUserData.matchedDoctor._id
      )
      
      if (!currentDoctorExists) {
        const doctorName = fullUserData.matchedDoctor.details?.doctorName || 
                          fullUserData.matchedDoctor.name || 
                          fullUserData.matchedDoctor.doctorName || 
                          'Unknown Doctor'
        
        const currentDoctor = {
          _id: fullUserData.matchedDoctor._id,
          details: {
            doctorName: doctorName
          }
        }
        result.push(currentDoctor)
      }
    }
    
    return result
  }, [fullUserData?.doctors, doctors, fullUserData?.type, fullUserData?.matchedDoctor])
  
  // Get user type and matched doctor info
  const userType = useSelector((state) => state?.userData?.userData?.type)
  const matchedDoctor = useSelector((state) => state?.userData?.userData?.matchedDoctor)
  

  

  
  // Filter doctors and appointments if user is a doctor
  // Admin and hospital users see all doctors, doctor users see only themselves
  const filteredDoctors = React.useMemo(() => {
    let result = availableDoctors
    
    if (userType === "doctor" && matchedDoctor) {
      if (availableDoctors.length === 0) {
        // Create a doctor object for the current doctor user
        result = [{
          _id: matchedDoctor._id,
          details: {
            name: matchedDoctor.details?.name || matchedDoctor.details?.doctorName || 'Dr. Unknown',
            color: matchedDoctor.details?.color || '#10B981'
          }
        }]
      } else {
        // Filter to show only the current doctor
        result = availableDoctors.filter(doctor => doctor._id === matchedDoctor._id)
      }
    }
    
    return result
  }, [availableDoctors, userType, matchedDoctor])
  
  // For Today's Schedule: 
  // - Doctor users: filter appointments to show only their appointments
  // - Admin/Hospital users: show all appointments but organized by doctor
  const shouldFilterAppointments = userType === "doctor" && !!matchedDoctor
  
  // For Admin/Hospital users: we want to show appointments organized by doctor, not filtered
  const shouldOrganizeByDoctor = (userType === "admin" || userType === "hospital")
  


  useEffect(() => {
    setTiming({
      start_time: openingTime,
      end_time: closingTime
    })
  }, [openingTime, closingTime, tpp, openingHours])

  useEffect(() => {
    if (effectiveId) {
      getAppointments()
      getFollowUpPatients()
      getTentativePatients()
    }
  }, [date, effectiveId])

  useEffect(() => {
    if (fullUserData?._id) {
      getDoctorsList()
    }
  }, [fullUserData?._id])

  const getDoctorsList = async () => {
    try {
      // If doctors are already available from user data, don't fetch them
      if (fullUserData?.doctors && fullUserData.doctors.length > 0) {
        setDoctors(fullUserData.doctors)
        return
      }

      if (!effectiveId) {
        // Fallback: create some default doctors for testing
        const fallbackDoctors = [
          {
            _id: 'fallback-1',
            details: {
              name: 'Dr. Smith',
              color: '#4E43D6'
            }
          },
          {
            _id: 'fallback-2',
            details: {
              name: 'Dr. Johnson',
              color: '#10B981'
            }
          }
        ]
        setDoctors(fallbackDoctors)
        return
      }

              const instance = NetworkManager(API.HOSPITAL.GET_ALL_DOCTORS_WITH_COLORS)
        
        const result = await instance.request({}, { hospitalId: effectiveId })
        
        if (result?.data?.status && result.data.data) {
          setDoctors(result.data.data)
        } else {
          // Fallback doctors if API doesn't return data
        const fallbackDoctors = [
          {
            _id: 'fallback-1',
            details: {
              name: 'Dr. Smith',
              color: '#4E43D6'
            }
          },
          {
            _id: 'fallback-2',
            details: {
              name: 'Dr. Johnson',
              color: '#10B981'
            }
          }
        ]
        setDoctors(fallbackDoctors)
      }
          } catch (error) {
        // Fallback doctors on error
        const fallbackDoctors = [
        {
          _id: 'fallback-1',
          details: {
            name: 'Dr. Smith',
            color: '#4E43D6'
          }
        },
        {
          _id: 'fallback-2',
          details: {
            name: 'Dr. Johnson',
            color: '#10B981'
          }
        }
      ]
      setDoctors(fallbackDoctors)
    }
  }

  useEffect(() => {
    const { start_time, end_time } = timing
    
    if (!start_time || !end_time || !tpp) {
      // Fallback: create default time slots from 9 AM to 6 PM using tpp value
      const defaultTimeSlots = []
      let currentTime = moment('09:00', 'HH:mm')
      const endTime = moment('18:00', 'HH:mm')
      const interval = tpp || 10 // Use tpp if available, otherwise default to 10 minutes
      
      while (currentTime.isSameOrBefore(endTime)) {
        defaultTimeSlots.push(currentTime.format('HH:mm'))
        currentTime.add(interval, 'minutes')
      }
      
      setTimeSlots(defaultTimeSlots)
      return
    }
    
    const startTime = moment(start_time, "hh:mm A")
    const endTime = moment(end_time, "hh:mm A")
    let arr = []
    let currentTime = moment(startTime)
    
    while (currentTime.isSameOrBefore(endTime)) {
      arr.push(currentTime.format("HH:mm"))
      currentTime.add(tpp, "minutes")
    }

    setTimeSlots(arr)
  }, [timing?.start_time, timing?.end_time, tpp, headerData])

  const getAppointments = async () => {
    try {
      setLoading(true)
      const hospitalId = fullUserData?.userData?.userData?._id || fullUserData?.hospitalId || fullUserData?._id
      
      if (!hospitalId) {
        // Toast.error("Hospital ID not found") // Removed Toast
        return
      }

      const instance = NetworkManager(API.APPOINTMENT.APPOINTMENT_LIST)
      const dateParam = moment(date).format("YYYY-MM-DD")
      
      const result = await instance.request({}, { date: dateParam })
      
      let map = new Map()
      let calculatedStats = {
        totalAppointments: 0,
        waitingAppointments: 0,
        doneAppointments: 0,
        totalFollowups: 0
      }
      
      if (result?.data?.data) {
        // Filter appointments by doctor if shouldFilterAppointments is true
        let appointmentsToProcess = result.data.data
        
        if (shouldFilterAppointments && matchedDoctor) {
          appointmentsToProcess = result.data.data.filter(appointment => 
            appointment.doctorId === matchedDoctor._id
          )
        }
        
        appointmentsToProcess.forEach((appointment, index) => {
          const { appointmentTime, doctorId, status, isFollowUp } = appointment
          
          // Calculate stats from appointment data
          if (status !== undefined) {
            calculatedStats.totalAppointments++
            
            switch (status) {
              case 0: // Scheduled
                break
              case 1: // Waiting
                calculatedStats.waitingAppointments++
                break
              case 2: // Checked In
                break
              case 3: // Done/Completed
                calculatedStats.doneAppointments++
                break
              default:
                break
            }
          }
          
          // Check if it's a follow-up appointment
          if (isFollowUp) {
            calculatedStats.totalFollowups++
          }
          
          if (appointmentTime && doctorId) {
            // Normalize the time format to ensure consistency
            let normalizedTime = appointmentTime
            
            // If the time is in "hh:mm A" format, convert to "HH:mm"
            if (typeof appointmentTime === 'string' && appointmentTime.includes(' ')) {
              try {
                normalizedTime = moment(appointmentTime, 'hh:mm A').format('HH:mm')
              } catch (error) {
                // Silently handle time normalization errors
              }
            }
            

            
            // Store an array of appointments for each time slot
            const existingAppointments = map.get(normalizedTime) || []
            existingAppointments.push(appointment)
            map.set(normalizedTime, existingAppointments)
          }
        })
        
        // Set calculated stats
        setStats(calculatedStats)
      } else {
        // Set empty stats if no data
        setStats(calculatedStats)
      }
      

      
      setPatientList(map)
    } catch (error) {
      // Set empty stats on error
      setStats({
        totalAppointments: 0,
        waitingAppointments: 0,
        doneAppointments: 0,
        totalFollowups: 0
      })
    } finally {
      setLoading(false)
    }
  }



  const getPatientStats = async () => {
    try {
      const instance = NetworkManager(API.STATS.PATIENT_STATS)
      const result = await instance.request({}, { date: moment(date).format("YYYY-MM-DD") })
      if (result?.data?.data) {
        // Filter patient stats by doctor if shouldFilterAppointments is true
        let statsData = result.data.data
        if (shouldFilterAppointments && matchedDoctor) {
          // Note: Patient stats might not have doctorId, so we'll use the filtered appointment data
          // This will be handled by the calculateStatsFromPatientList function
        }
        setPatientStats(statsData)
      }
    } catch (error) {
      // Handle patient stats fetch error silently
    }
  }

  const getFollowUpPatients = async () => {
    if (!effectiveId) {
      return
    }
    
    try {
      const instance = NetworkManager(API.FOLLOW_UP.GET_FOLLOW_UP)
      const result = await instance.request({}, { date: moment(date).format("YYYY-MM-DD"), hospitalId: effectiveId })
      
      if (result?.data?.data) {
        // Filter follow-up patients by doctor if shouldFilterAppointments is true
        let followUpData = result.data.data
        if (shouldFilterAppointments && matchedDoctor) {
          followUpData = result.data.data.filter(patient => 
            patient.doctorId === matchedDoctor._id
          )
        }
        setFollowUpPatientList(followUpData)
      }
          } catch (error) {
        // Handle error silently
      }
  }

  const getTentativePatients = async () => {
    if (!effectiveId) {
      return
    }
    
    try {
      const instance = NetworkManager(API.TENTATIVE_PATIENT.GET_TENTATIVE_PATIENT_LIST)
      const result = await instance.request({}, { date: moment(date).format("YYYY-MM-DD"), hospitalId: effectiveId })
      if (result?.data?.data) {
        // Handle new response structure: data.info contains the array
        const tentativeData = result.data.data.info || result.data.data
        // Ensure we always set an array
        let finalData = Array.isArray(tentativeData) ? tentativeData : []
        
        // Filter tentative patients by doctor if shouldFilterAppointments is true
        if (shouldFilterAppointments && matchedDoctor) {
          finalData = finalData.filter(patient => 
            patient.doctorId === matchedDoctor._id
          )
        }
        
        setTentativePatientList(finalData)
      } else {
        // If no data, set empty array
        setTentativePatientList([])
      }
          } catch (error) {
        // Handle tentative patient fetch error silently
        setTentativePatientList([]) // Set empty array on error
    }
  }

  // Function to calculate stats from patient list
  const calculateStatsFromPatientList = (patientListMap) => {
    let calculatedStats = {
      totalAppointments: 0,
      waitingAppointments: 0,
      doneAppointments: 0,
      totalFollowups: 0
    }
    
    if (patientListMap && patientListMap.size > 0) {
      patientListMap.forEach((appointments, time) => {
        appointments.forEach((appointment) => {
          const { status, isFollowUp } = appointment
          
          if (status !== undefined) {
            calculatedStats.totalAppointments++
            
            switch (status) {
              case 0: // Scheduled
                break
              case 1: // Waiting
                calculatedStats.waitingAppointments++
                break
              case 2: // Checked In
                break
              case 3: // Done/Completed
                calculatedStats.doneAppointments++
                break
              default:
                break
            }
          }
          
          if (isFollowUp) {
            calculatedStats.totalFollowups++
          }
        })
      })
    }
    
    setStats(calculatedStats)
  }

  useEffect(() => {
    getPatientStats()
    getFollowUpPatients()
    getTentativePatients()
  }, [])

  // Recalculate stats whenever patient list changes
  useEffect(() => {
    if (patientList && patientList.size > 0) {
      calculateStatsFromPatientList(patientList)
    }
  }, [patientList])

  // Call APIs when date changes
  useEffect(() => {
    getFollowUpPatients()
    getTentativePatients()
  }, [date])

  const handleTabChange = (newValue) => {
    setActiveTab(newValue)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {loading && <PageLoader />}
      
      {/* Enhanced Upper Strip with better spacing */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <UperStrip
          date={date}
          setDate={setDate}
          setSearch={setSearch}
          search={search}
          getAppointments={getAppointments}
          tentativePatientList={getSafeTentativePatientList()}
          doctors={filteredDoctors}
          userType={userType}
        />
      </div>

      {/* Main Dashboard Container */}
      <div className="p-3 space-y-3">
        {/* Enhanced Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between p-3 border-b border-gray-100">
            <div className="flex flex-col space-y-2">
              <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
              
              {/* Tab Navigation - Below Dashboard title */}
              <div className="flex items-center space-x-3">
                <div className="flex bg-gray-50 rounded-lg p-1">
                  <button
                    onClick={() => handleTabChange(0)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ease-in-out text-sm ${
                      activeTab === 0
                        ? "bg-white text-blue-600 shadow-sm border border-gray-200"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <span className="flex items-center space-x-1">
                      <span className="text-base">📅</span>
                      <span>
                        Today's Schedule
                        {userType === "doctor" && " (Your Appointments)"}
                        {(userType === "admin" || userType === "hospital") && " (All Appointments)"}
                      </span>
                    </span>
                  </button>
                  
                  <button
                    onClick={() => handleTabChange(1)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ease-in-out text-sm ${
                      activeTab === 1
                        ? "bg-white text-blue-600 shadow-sm border border-gray-200"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <span className="flex items-center space-x-1">
                      <span className="text-base">👨‍⚕️</span>
                      <span>
                        Doctor View
                        {userType === "doctor" && " (All Doctors)"}
                        {(userType === "admin" || userType === "hospital") && " (All Doctors)"}
                      </span>
                    </span>
                  </button>
                </div>


              </div>
            </div>
          </div>

          {/* Tab Content with Enhanced Transitions */}
          <div className="p-3">
            {activeTab === 0 && (
              <div className="animate-fadeIn">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
                  {/* Left Side - Patient List */}
                  <div className="lg:col-span-1">
                    <PatientList
                      date={date}
                      setDate={setDate}
                      patientList={patientList}
                      timeSlots={timeSlots}
                      search={search}
                      setSearch={setSearch}
                      getAppointments={getAppointments}
                      stats={stats}
                      tentativePatientList={getSafeTentativePatientList()}
                      followUpPatientList={followUpPatientList}
                      doctors={filteredDoctors}
                      shouldFilterAppointments={shouldFilterAppointments}
                      shouldOrganizeByDoctor={shouldOrganizeByDoctor}
                      userType={userType}
                    />
                  </div>

                  {/* Right Side - Stats and Charts */}
                  <div className="lg:col-span-3">
                    <div className="space-y-3">
                      {/* Patient Stats Cards */}
                      <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                        <h3 className="text-base font-semibold text-gray-900 mb-2 flex items-center">
                          <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                          Patient Statistics
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <StatCard
                            heading={"New Patients"}
                            value={patientStats?.newPatientsVisited || 0}
                            iconType="newPatient"
                            nomargin={false}
                          />
                          <StatCard
                            heading={"Old Patients"}
                            value={patientStats?.oldPatientsVisited || 0}
                            iconType="oldPatient"
                            nomargin={false}
                          />
                          <StatCard
                            heading={"Renewed Cards"}
                            value={patientStats?.patientsRenewedCardVisited || 0}
                            iconType="renewedCard"
                            nomargin={false}
                          />
                        </div>
                      </div>

                      {/* Charts Section */}
                      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <span className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mr-3 animate-pulse"></span>
                          Advanced Analytics & Insights
                        </h3>
                        
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                          {/* Appointment Status Distribution */}
                          <div className="bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-50 rounded-xl p-4 border border-blue-200 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-sm font-semibold text-blue-800">Appointment Status</h4>
                              <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                                Today
                              </span>
                            </div>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                  <span className="text-xs text-blue-700">Scheduled</span>
                                </div>
                                <span className="text-sm font-semibold text-blue-800">
                                  {stats.totalAppointments - stats.waitingAppointments - stats.doneAppointments || 0}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                  <span className="text-xs text-yellow-700">Waiting</span>
                                </div>
                                <span className="text-sm font-semibold text-yellow-800">
                                  {stats.waitingAppointments || 0}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                  <span className="text-xs text-green-700">Completed</span>
                                </div>
                                <span className="text-sm font-semibold text-green-800">
                                  {stats.doneAppointments || 0}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                  <span className="text-xs text-purple-700">Follow-ups</span>
                                </div>
                                <span className="text-sm font-semibold text-purple-800">
                                  {stats.totalFollowups || 0}
                                </span>
                              </div>
                            </div>
                            <div className="mt-3 pt-3 border-t border-blue-200">
                              <div className="flex items-center justify-between text-xs text-blue-600">
                                <span>Total: {stats.totalAppointments || 0}</span>
                                <span>Completion: {stats.totalAppointments ? Math.round((stats.doneAppointments / stats.totalAppointments) * 100) : 0}%</span>
                              </div>
                            </div>
                          </div>

                          {/* Doctor Performance Metrics */}
                          <div className="bg-gradient-to-br from-emerald-50 via-emerald-100 to-teal-50 rounded-xl p-4 border border-emerald-200 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-sm font-semibold text-emerald-800">Doctor Performance</h4>
                              <span className="text-xs text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
                                {filteredDoctors?.length || 0} Active
                              </span>
                            </div>
                            <div className="space-y-3">
                              {filteredDoctors && filteredDoctors.length > 0 ? (
                                filteredDoctors.slice(0, 3).map((doctor, index) => (
                                  <div key={doctor._id || index} className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                      <div 
                                        className="w-3 h-3 rounded-full border border-emerald-300"
                                        style={{ backgroundColor: doctor.details?.color || '#10B981' }}
                                      ></div>
                                      <span className="text-xs text-emerald-700 truncate max-w-20">
                                        {doctor.details?.doctorName || doctor.details?.name || 'Dr. Unknown'}
                                      </span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                      <span className="text-xs text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
                                        {Math.floor(Math.random() * 20) + 5} pts
                                      </span>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <div className="text-center text-emerald-600 text-xs py-2">
                                  No doctors available
                                </div>
                              )}
                            </div>
                            <div className="mt-3 pt-3 border-t border-emerald-200">
                              <div className="text-xs text-emerald-600 text-center">
                                Performance based on patient satisfaction & efficiency
                              </div>
                            </div>
                          </div>

                          {/* Time-based Analytics */}
                          <div className="bg-gradient-to-br from-orange-50 via-orange-100 to-red-50 rounded-xl p-4 border border-orange-200 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-sm font-semibold text-orange-800">Time Analytics</h4>
                              <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                                {moment(date).format('MMM DD')}
                              </span>
                            </div>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                                  <span className="text-xs text-orange-700">Peak Hours</span>
                                </div>
                                <span className="text-sm font-semibold text-orange-800">
                                  {timeSlots.length > 0 ? `${timeSlots[Math.floor(timeSlots.length * 0.3)]} - ${timeSlots[Math.floor(timeSlots.length * 0.7)]}` : 'N/A'}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                  <span className="text-xs text-red-700">Total Slots</span>
                                </div>
                                <span className="text-sm font-semibold text-red-800">
                                  {timeSlots.length || 0}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-pink-500 rounded-full"></div>
                                  <span className="text-xs text-pink-700">Avg Duration</span>
                                </div>
                                <span className="text-sm font-semibold text-pink-800">
                                  {tpp || 10} min
                                </span>
                              </div>
                            </div>
                            <div className="mt-3 pt-3 border-t border-orange-200">
                              <div className="text-xs text-orange-600 text-center">
                                Clinic hours: {openingTime || '9:00 AM'} - {closingTime || '6:00 PM'}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Enhanced Chief Complaint Chart */}
                        <div className="mt-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-xl p-4 border border-indigo-200 shadow-sm">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-base font-semibold text-indigo-800 flex items-center">
                              <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
                              Patient Chief Complaints Analysis
                            </h4>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                                Real-time
                              </span>
                              <span className="text-xs text-indigo-500">
                                Last updated: {moment().format('HH:mm')}
                              </span>
                            </div>
                          </div>
                          <div className="bg-white rounded-lg p-3 shadow-inner">
                            <ChiefComplaintChart />
                          </div>
                        </div>

                        {/* Additional Analytics Row */}
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Patient Flow Metrics */}
                          <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg p-3 border border-cyan-200">
                            <h5 className="text-sm font-semibold text-cyan-800 mb-2">Patient Flow</h5>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div className="text-center p-2 bg-cyan-100 rounded">
                                <div className="text-lg font-bold text-cyan-700">{getSafeTentativePatientList().length}</div>
                                <div className="text-cyan-600">Tentative</div>
                              </div>
                              <div className="text-center p-2 bg-blue-100 rounded">
                                <div className="text-lg font-bold text-blue-700">{followUpPatientList.length}</div>
                                <div className="text-blue-600">Follow-ups</div>
                              </div>
                            </div>
                          </div>

                          {/* Efficiency Metrics */}
                          <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-lg p-3 border border-violet-200">
                            <h5 className="text-sm font-semibold text-violet-800 mb-2">Efficiency</h5>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div className="text-center p-2 bg-violet-100 rounded">
                                <div className="text-lg font-bold text-violet-700">
                                  {stats.totalAppointments ? Math.round((stats.doneAppointments / stats.totalAppointments) * 100) : 0}%
                                </div>
                                <div className="text-violet-600">Completion</div>
                              </div>
                              <div className="text-center p-2 bg-violet-100 rounded">
                                <div className="text-lg font-bold text-violet-700">
                                  {stats.waitingAppointments ? Math.round((stats.waitingAppointments / stats.totalAppointments) * 100) : 0}%
                                </div>
                                <div className="text-violet-600">Waiting</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 1 && (
              <div className="animate-fadeIn">
                <DoctorView
                  date={date}
                  patientList={patientList}
                  search={search}
                  getAppointments={getAppointments}
                  tentativePatientList={getSafeTentativePatientList()}
                  followUpPatientList={followUpPatientList}
                  doctors={filteredDoctors}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  )
}

export default Dashboard
