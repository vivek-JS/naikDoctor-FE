import React, { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"
import moment from "moment"
import { NetworkManager, API } from "network/core"
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Hash, 
  Calendar, 
  FileText, 
  Download, 
  Eye,
  Clock,
  DollarSign,
  CreditCard,
  VenusAndMars
} from "lucide-react"
import NewDoctorModal from "../../../components/Modals/NewDoctorModal"

function useQuery() {
  return new URLSearchParams(useLocation().search)
}

function createData(
  date,
  time,
  nextFollowUp,
  disease,
  amount,
  bloodPressureDiastolic,
  bloodPressureSystolic,
  sugarAfterMeal,
  sugarFasting,
  paymentMode,
  prescription
) {
  return {
    date,
    time,
    nextFollowUp,
    disease,
    amount,
    bloodPressureDiastolic,
    bloodPressureSystolic,
    sugarAfterMeal,
    sugarFasting,
    paymentMode,
    prescription
  }
}

function Row({ row, handleOpenDoctorsModal }) {
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
      <td className="px-4 py-3 text-sm text-gray-900 font-medium">
        {moment(row.date).format("DD MMM YYYY")}
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {row.time}
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {row.nextFollowUp === "No Follow Up" ? (
          <span className="text-gray-400 text-xs">No Follow Up</span>
        ) : (
          moment(row.nextFollowUp).format("DD MMM YYYY")
        )}
      </td>
      <td className="px-4 py-3 text-sm text-gray-700 max-w-[150px] truncate" title={row.disease}>
        {row.disease}
      </td>
      <td className="px-4 py-3 text-sm text-gray-900 font-semibold">
        ₹{row.amount}
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        <div className="flex items-center gap-2">
          {row.paymentMode === 'Cash' ? (
            <DollarSign className="w-4 h-4 text-green-600" />
          ) : row.paymentMode === 'Card' ? (
            <CreditCard className="w-4 h-4 text-blue-600" />
          ) : (
            <DollarSign className="w-4 h-4 text-gray-400" />
          )}
          <span className="capitalize">{row.paymentMode}</span>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-900">
        <button
          onClick={handleOpenDoctorsModal}
          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-150"
        >
          <Eye className="w-3 h-3 mr-1.5" />
          View
        </button>
      </td>
    </tr>
  )
}

function PatientDetails() {
  const [patient, setPatient] = useState(null)
  const [rows, setRows] = useState([])
  const [openDoctorsModal, setOpenDoctorsModal] = useState(false)
  const query = useQuery()
  const patientId = query.get("patient_id")

  const downloadCsv = async () => {
    const instance = NetworkManager(API.PATIENT.GET_PATIENT_CSV)
    const result = await instance.request({}, { patientId: patient?._id })
    const randomNumber = Math.random()
    const url = window.URL.createObjectURL(new Blob([result?.data], { type: "text/csv" }))
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", `${randomNumber}.csv`)
    document.body.appendChild(link)
    link.click()
  }

  useEffect(() => {
    getPatientDetails()
  }, [patientId])

  const getPatientDetails = async () => {
    const instance = NetworkManager(API.PATIENT.GET_PATIENT_WITH_APPOINTMENT_DETAILS)
    const patientData = await instance.request({}, { patientId })

    if (patientData?.data?.data?.appointments) {
      const appointments = patientData.data.data.appointments
      const formattedRows = appointments.map((appointment) => {
        return createData(
          moment(appointment.date).format("YYYY-MM-DD"),
          appointment.appointments?.appointmentTime || "N/A",
          appointment.appointments.nextFollowUpDate
            ? moment(appointment.appointments.nextFollowUpDate).format("YYYY-MM-DD")
            : "No Follow Up",
          appointment.appointments.treatment?.disease || "N/A",
          appointment.appointments.treatment?.amount || 0,
          appointment.appointments.treatment?.bloodPressureDiastolic || "N/A",
          appointment.appointments.treatment?.bloodPressureSystolic || "N/A",
          appointment.appointments.treatment?.sugarAfterMeal || "N/A",
          appointment.appointments.treatment?.sugarFasting || "N/A",
          appointment.appointments?.paymentMode || "N/A",
          appointment.appointments.treatment?.prescriptions || []
        )
      })
      setRows(formattedRows)
    }

    setPatient(patientData?.data?.data)
  }

  const handleCloseDoctorsModal = () => {
    setOpenDoctorsModal(false)
  }

  const handleOpenDoctorsModal = () => {
    setOpenDoctorsModal(true)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Patient Details</h1>
            <p className="text-gray-600 text-sm">Complete patient information and appointment history</p>
          </div>
          <button
            onClick={downloadCsv}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-150 shadow-sm hover:shadow-md"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </div>

        {/* Patient Information Cards */}
        {patient ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-blue-100 rounded-lg mr-3">
                  <User className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Patient Name</h3>
              </div>
              <p className="text-gray-900 font-semibold">{patient?.name || "N/A"}</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-green-100 rounded-lg mr-3">
                  <Hash className="w-4 h-4 text-green-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Patient ID</h3>
              </div>
              <p className="text-gray-900 font-mono text-sm">{patient?._id || "N/A"}</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-purple-100 rounded-lg mr-3">
                  <Phone className="w-4 h-4 text-purple-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Mobile</h3>
              </div>
              <p className="text-gray-900 font-semibold">{patient?.mobileNumber || "N/A"}</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-orange-100 rounded-lg mr-3">
                  <Mail className="w-4 h-4 text-orange-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Email</h3>
              </div>
              <p className="text-gray-900 font-semibold text-sm truncate" title={patient?.email}>
                {patient?.email || "N/A"}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-red-100 rounded-lg mr-3">
                  <MapPin className="w-4 h-4 text-red-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Address</h3>
              </div>
              <p className="text-gray-900 text-sm line-clamp-2" title={patient?.address}>
                {patient?.address || "N/A"}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                  <Hash className="w-4 h-4 text-indigo-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Pin Code</h3>
              </div>
              <p className="text-gray-900 font-semibold">{patient?.pinCode || "N/A"}</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-yellow-100 rounded-lg mr-3">
                  <FileText className="w-4 h-4 text-yellow-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Aadhar</h3>
              </div>
              <p className="text-gray-900 font-semibold">{patient?.aadharNumber || "N/A"}</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-pink-100 rounded-lg mr-3">
                  <Calendar className="w-4 h-4 text-pink-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Date of Birth</h3>
              </div>
              <p className="text-gray-900 font-semibold">
                {patient?.dob ? moment(patient.dob).format("DD MMM YYYY") : "N/A"}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-teal-100 rounded-lg mr-3">
                  <VenusAndMars className="w-4 h-4 text-teal-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Gender</h3>
              </div>
              <p className="text-gray-900 font-semibold capitalize">{patient?.gender || "N/A"}</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-150">
              <div className="flex items-center mb-2">
                <div className="p-2 bg-cyan-100 rounded-lg mr-3">
                  <Calendar className="w-4 h-4 text-cyan-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Admission Date</h3>
              </div>
              <p className="text-gray-900 font-semibold">
                {patient?.createdAt ? moment(patient.createdAt).format("DD MMM YYYY") : "N/A"}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <div className="text-gray-400 mb-4">
              <User className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-600">No patient details available</p>
          </div>
        )}

        {/* Appointments Table */}
        {rows.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Clock className="w-4 h-4 mr-2 text-blue-600" />
                Appointment History
                <span className="ml-2 text-sm text-gray-500 font-normal">({rows.length} appointments)</span>
              </h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Time
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Follow Up
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Disease
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payment
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {rows.map((row, index) => (
                    <Row key={index} row={row} handleOpenDoctorsModal={handleOpenDoctorsModal} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* No Appointments Message */}
        {rows.length === 0 && patient && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <div className="text-gray-400 mb-4">
              <Clock className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-600">No appointments found for this patient</p>
          </div>
        )}

        {/* Doctor Modal */}
        {openDoctorsModal && (
          <NewDoctorModal
            open={openDoctorsModal}
            handleClose={handleCloseDoctorsModal}
            selectedPatientId={patientId}
            fromPatientDetails={true}
          />
        )}
      </div>
    </div>
  )
}

export default PatientDetails
