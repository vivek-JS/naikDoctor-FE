import React, { useEffect, useState } from "react"
import { Toast } from "helpers/toasts/toastHelper"
import { NetworkManager, API } from "network/core"
import Piechart from "components/Charts/PieChartComponent"

export default function GenderChart() {
  const [data, setData] = useState([])

  const fetchGenderData = async () => {
    try {
      const instance = NetworkManager(API.STATS.GENDER_STATS)
      const response = await instance.request()

      if (response.code === 200) {
        setData(response.data.data)
      } else {
        throw Error()
      }
    } catch (error) {
      Toast.error("Gender data fetching failed")
    }
  }

  useEffect(() => {
    fetchGenderData()
  }, [])
  return (
    <>
      <Piechart data={data} />
    </>
  )
}
