import { useState } from "react"
import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import ChiefComplaintChart from "./ChiefComplaintChart"
import FootFallChart from "./FootFallChart"
import GenderChart from "./GenderChart"
import PaymentChart from "./PaymentChart"
import PinCodeChart from "./PinCodeChart"
import NewDoctorModal from "../../../components/Modals/NewDoctorModal"
const tabs = {
  "cheif-Complaint": true,
  "foot-fallchart": true,
  "gender-chart": true,
  "payment-chart": true,
  "pincode-chart": true,
  "newDoctorModal": true
}

const dummyData = [
  {
    value: "cheif-Complaint",
    label: "Cheif Complaint",
    comp: ChiefComplaintChart
  },
  {
    value: "foot-fallchart",
    label: "Appointment Count",
    comp: FootFallChart
  },
  {
    value: "gender-chart",
    label: "Gender Analysis",
    comp: GenderChart
  },
  {
    value: "payment-chart",
    label: "Payment Analysis",
    comp: PaymentChart
  },
  {
    value: "pincode-chart",
    label: "Pincode Analysis",
    comp: PinCodeChart
  },
  {
    value: "newDoctorModal",
    label: "Doctor Modal",
    comp: NewDoctorModal
  }
]

export const useAnalyticsController = () => {
  const [activeTab, setActiveTab] = useState()
  const value = activeTab ?? "add-admin"
  const navigate = useNavigate()
  useEffect(() => {
    const urlSearchParams = new URLSearchParams(window.location.search)
    const tab = urlSearchParams.get("tab")
    setActiveTab(tab && tabs[tab] ? tab : "cheif-Complaint")
  }, [window.location.search])

  const handleChange = (event, newValue) => {
    navigate({
      pathname: "/u/analytics",
      search: `?tab=${newValue}`
    })
  }

  return {
    activeTab,
    handleChange,
    value,
    dummyData
  }
}
