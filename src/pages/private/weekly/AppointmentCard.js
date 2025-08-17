import { Grid } from "@mui/material"
import React, { useState } from "react"
import { makeStyles } from "tss-react/mui"
import Add from "assets/icons/add.svg"
import moment from "moment"
import { AddPatient } from "components"

const getStatusColor = (status) => {
  switch (status) {
    case 0:
      return "#FFF9C4";
    case 1:
      return "#BBDEFB";
    case 2:
      return "#C8E6C9";
    case 3:
      return "#FFCDD2";
    default:
      return "#DDDDE8";
  }
}

const AppointmentCard = ({ getAppointments, time, dateTime, patient }) => {
  const { classes, cx } = useStyles()
  const [openAddPatient, setOpenAddPatient] = useState(false)

  const handleCloseAddPatient = () => {
    setOpenAddPatient(false)
    getAppointments()
  }
  const handleOpenAddPatient = () => {
    setOpenAddPatient(true)
  }

  const statusColor = patient ? getStatusColor(patient.status) : "#DDDDE8";

  return (
    <>
      <Grid container className={classes.nurseCard}>
        {patient ? (
          <Grid className={cx(classes.cardContainerP, classes.statusBackground)} style={{ backgroundColor: statusColor }}>
            <Grid item className={classes.pname}>
              {patient?.patient?.name}
            </Grid>
          </Grid>
        ) : (
          <Grid onClick={handleOpenAddPatient} className={classes.cardContainer}>
            <div className={classes.barContainer}>
              <div className={classes.blueBar}></div>
              <div className={classes.time}>{time}</div>
            </div>
            <img className={classes.imgClass} src={Add} alt="Add" />
          </Grid>
        )}
      </Grid>

      {openAddPatient && (
        <AddPatient
          timeToAdd={moment(time, "hh:mm A").format("HH:mm")}
          date={moment(dateTime).toDate()}
          open={openAddPatient}
          patientId={-1}
          handleClose={handleCloseAddPatient}
        />
      )}
    </>
  )
}

export default AppointmentCard

const useStyles = makeStyles()(() => ({
  nurseCard: {
    height: "95%",
    flexDirection: "column",
    justifyContent: "center"
  },
  blueBar: {
    width: 3,
    background: "rgba(58, 75, 182, 0.50)",
    height: "100%"
  },
  blueBarP: {
    width: 3,
    background: "#3A4BB6",
    height: "100%"
  },
  imgClass: {
    width: 16,
    height: 16,
    marginRight: 12
  },
  cardContainer: {
    width: "100%",
    display: "flex",
    height: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    opacity: 0,
    cursor: "pointer",
    "&:hover": {
      opacity: 1,
      transition: "0.5s"
    }
  },
  cardContainerP: {
    width: "100%",
    display: "flex",
    height: "100%",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  statusBackground: {
    transition: "background-color 0.3s ease",
  },
  time: {
    color: "#757575",
    fontSize: 10,
    fontWeight: 700,
    marginLeft: 12
  },
  barContainer: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    color: 'white',
    padding: "4px 0",
  },
  pname: {
    fontSize: 14,
    fontWeight: 500,
    marginLeft: 8
  }
}))