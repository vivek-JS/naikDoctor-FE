// import React from "react"
// import PinCodeChart from "./PinCodeChart"
// import PaymentChart from "./PaymentChart"
// import GenderChart from "./GenderChart"
// import FootFallChart from "./FootFallChart"
// import ChiefComplaintChart from "./ChiefComplaintChart"

// export default function Analytics() {
//   return (
//     <>
//       <p>pin code wise </p>
//       <PinCodeChart />
//       <p>payment</p>
//       <PaymentChart />
//       <p>gender</p>
//       <GenderChart />
//       <p>daily foot fall</p>
//       <FootFallChart />
//       <p>ChiefComplaintChart</p>
//       <ChiefComplaintChart />
//     </>
//   )
// }

import React from "react"
import { Divider } from "@mui/material"
import { useAnalyticsController } from "./analytics.controller"
import AppTabs from "components/Loader/ReusableComponents/tabs"

function Analytics() {
  const { activeTab, handleChange, dummyData, value } = useAnalyticsController()

  return (
    <div style={{ padding: 16 }}>
      <h2>Analytics</h2>
      <Divider />
      <AppTabs dummy={dummyData} activeTab={activeTab} handleChange={handleChange} value={value} />
    </div>
  )
}

export default Analytics
