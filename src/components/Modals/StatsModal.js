import React, { useEffect, useState } from "react"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import Button from "@mui/material/Button"
import { NetworkManager, API } from "network/core"
import { LineChart, Line, YAxis, XAxis, CartesianGrid, Tooltip, Legend } from "recharts"
import dayjs from "dayjs"
import { Toast } from "helpers/toasts/toastHelper"

const StatsModal = ({ open, onClose, content, patientId }) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dataKey, setDataKey] = useState("")

  const fetchStats = async () => {
    setLoading(true)
    setError(null)
    try {
      let fromDate = dayjs().subtract(10, "day").startOf("day").format("YYYY-MM-DD")
      let toDate = dayjs().endOf("day").format("YYYY-MM-DD")
      let apiEndPoint = ""

      switch (content) {
        case "bloodSugarSystolicStats":
          apiEndPoint = API.STATS.BLOOD_SUGAR_SYSTOLIC_STATS
          setDataKey("bloodPressureSystolic")
          break
        case "bloodSugarDiastolicStats":
          apiEndPoint = API.STATS.BLOOD_SUGAR_DIASTOLIC_STATS
          setDataKey("bloodPressureDiastolic")
          break
        case "sugarFastingStats":
          apiEndPoint = API.STATS.SUGAR_FASTING_STATS
          setDataKey("sugarFasting")
          break
        case "sugarAfterMealStats":
          apiEndPoint = API.STATS.SUGAR_AFTER_MEAL_STATS
          setDataKey("sugarAfterMeal")
          break
        default:
          apiEndPoint = ""
      }
      const instance = NetworkManager(apiEndPoint)
      const response = await instance.request({}, { fromDate, toDate, patientId })
      console.log(response)
      if (response.status === "success") {
        const transformedData = response.data.data.map((item) => ({
          ...item,
          date: dayjs(item.date).format("DD-MM")
        }))
        setData(transformedData)
      } else {
        throw new Error("Failed to fetch data")
      }
    } catch (error) {
      setError("Failed to fetch data")
      Toast.error("Data fetching failed")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      fetchStats()
    }
  }, [open])

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogContent style={{ padding: "20px" }}>
        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}
        {!loading && !error && data.length > 0 && (
          <div style={{ width: "100%", height: 400 }}>
            <LineChart width={500} height={300} data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={dataKey} stroke="#0095FF" />
            </LineChart>
          </div>
        )}
        {!loading && !error && data.length === 0 && (
          <p>No data available for the selected date range.</p>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default StatsModal
