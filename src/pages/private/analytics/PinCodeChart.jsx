import React, { useEffect, useState } from "react"
import { Grid } from "@mui/material"
import { Toast } from "helpers/toasts/toastHelper"
import { makeStyles } from "tss-react/mui"
import { NetworkManager, API } from "network/core"
import Barchart from "components/Charts/BarChartComponent"

function PinCodeChart() {
  const [data, setData] = useState([])
  const { classes } = useStyles()

  const fetchPinCodeData = async () => {
    try {
      const instance = NetworkManager(API.STATS.PINCODE_STATS)
      const response = await instance.request()

      if (response.code === 200) {
        setData(response.data.data)
      } else {
        throw Error()
      }
    } catch (error) {
      Toast.error("Pincode data fetching failed")
    }
  }

  useEffect(() => {
    fetchPinCodeData()
  }, [])

  return (
    <Grid container className={classes.container}>
      <Grid container className={classes.listandgraphcontainer}>
        <Grid item xs={12} md={9} container className={classes.graphscontainer}>
          <Grid className={classes.graphTwo} container>
            <Barchart chartData={data} dataKeyForX={"pinCode"} dataKeyForY={"count"} />
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  )
}

export default PinCodeChart

const useStyles = makeStyles()(() => ({
  listandgraphcontainer: {
    height: "70vh"
  },
  graphscontainer: {},
  graphs: {
    background: "#E4E5E7",
    width: "100%",
    height: "100%",
    padding: 6
  },
  graphTwo: {
    background: "#FFFFFF",
    height: "100%"
  }
}))
