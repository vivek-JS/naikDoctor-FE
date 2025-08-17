import React, { useEffect, useState } from "react"
import { Grid } from "@mui/material"
import { Toast } from "helpers/toasts/toastHelper"
import { makeStyles } from "tss-react/mui"
import { NetworkManager, API } from "network/core"
import Barchart from "components/Charts/BarChartComponent"
import DateRangePickerValue from "./DateRangePickerValue"
import dayjs from "dayjs"

export default function ChiefComplaintChart() {
  const [data, setData] = useState([])
  const { classes } = useStyles()
  const [value, setValue] = useState([
    dayjs().subtract(10, "day").startOf("day"),
    dayjs().endOf("day")
  ])

  const fetchChiefComplaintData = async () => {
    try {
      let fromDate = dayjs(value[0]).format("YYYY-MM-DD")
      let toDate = dayjs(value[1]).format("YYYY-MM-DD")

      const instance = NetworkManager(API.STATS.CHIEFCOMPLAINT_STATS)
      const response = await instance.request({}, { fromDate, toDate })

      if (response.code === 200) {
        setData(response.data.data)
      } else {
        throw Error()
      }
    } catch (error) {
      Toast.error("Chief complaint data fetching failed")
    }
  }

  useEffect(() => {
    fetchChiefComplaintData()
  }, [value])

  return (
    <Grid container className={classes.container}>
      <DateRangePickerValue value={value} setValue={setValue} />
      <Grid container className={classes.listandgraphcontainer}>
        <Grid item xs={12} md={9} container className={classes.graphscontainer}>
          <Grid className={classes.graphTwo} container>
            <Barchart
              chartData={data}
              dataKeyForX={"chiefComplaint"}
              dataKeyForY={"totalPatientWithThisComplaint"}
            />
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  )
}

const useStyles = makeStyles()(() => ({
  container: {
    marginTop: 18
  },
  listandgraphcontainer: {
    height: "70vh",
    marginTop: 12
  },
  graphscontainer: {
    paddingLeft: 8
  },
  graphs: {
    background: "#E4E5E7",
    width: "100%",
    height: "100%",
    padding: 6
  },
  graphTwo: {
    background: "#FFFFFF",
    height: "100%"
  },
  dateRangeDisplay: {
    marginTop: 16,
    padding: 8
  }
}))
