import React, { useState, useEffect } from "react"
import { Grid } from "@mui/material"
import { makeStyles } from "tss-react/mui"
import { NetworkManager, API } from "network/core"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  YAxis,
  XAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts"
import { Toast } from "helpers/toasts/toastHelper"
import DateRangePickerValue from "./DateRangePickerValue"
import dayjs from "dayjs"

export default function FootFallChart() {
  const [data, setData] = useState([])
  const [value, setValue] = useState([
    dayjs().subtract(10, "day").startOf("day"),
    dayjs().endOf("day")
  ])

  const { classes } = useStyles()

  const fetchFootFallData = async () => {
    try {
      let fromDate = dayjs(value[0]).format("YYYY-MM-DD")
      let toDate = dayjs(value[1]).format("YYYY-MM-DD")

      const instance = NetworkManager(API.STATS.FOOTFALL_STATS)
      const response = await instance.request({}, { fromDate, toDate })

      if (response.code === 200) {
        const transformedData = response.data.data.map((item) => ({
          ...item,
          date: dayjs(item.date).format("DD-MM")
        }))
        setData(transformedData)
      } else {
        throw Error()
      }
    } catch (error) {
      Toast.error("Payment data fetching failed")
    }
  }

  useEffect(() => {
    fetchFootFallData()
  }, [value])

  return (
    <Grid container className={classes.container}>
      <DateRangePickerValue value={value} setValue={setValue} />
      <Grid container className={classes.listandgraphcontainer}>
        <Grid item xs={8} md={9} className={classes.graphscontainer}>
          <Grid className={classes.graphOne} container justifyContent="center" alignItems="center">
            <ResponsiveContainer width="95%" height="90%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="appointmentCount" stroke="#0095FF" />
              </LineChart>
            </ResponsiveContainer>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  )
}

const useStyles = makeStyles()(() => ({
  listandgraphcontainer: {
    height: "70vh"
  },
  graphscontainer: {},
  todayTxt: {
    fontSize: 20,
    fontWeight: 700
  },
  graphOne: {
    background: "#FFFFFF",
    height: "90%"
  }
}))
