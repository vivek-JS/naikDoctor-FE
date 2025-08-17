import React from "react"
import { Grid, Popover } from "@mui/material"
import { getDynamicStyle } from "utils/gridUtils"
import { makeStyles } from "tss-react/mui"
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline"
import { AddPatient } from "components"
import { useState } from "react"

const TentativePatientPopOver = ({
  tentPopUP,
  setTentPopUP,
  tentativePatientList,
  date,
  getAppointments
}) => {
  const open = Boolean(tentPopUP)
  const handleClose = () => {
    setTentPopUP(null)
  }

  const { classes } = useStyles()
  const [openAddPatient, setOpenAddPatient] = useState(false)
  const [selectedPateint, setSelectedPateint] = useState()
  const handleCloseAddPatient = () => {
    setOpenAddPatient(false)
    getAppointments()
  }
  const handleOpenAddPatient = (id) => {
    setSelectedPateint(id)
    setOpenAddPatient(true)
  }

  return (
    <Popover
      id={"id"}
      open={open}
      tentPopUP={tentPopUP}
      onClose={handleClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "left"
      }}>
      <Grid container className={classes.inventoryContainer}>
        <Grid container className={classes.tableHead}>
          <Grid item style={getDynamicStyle(1, 4, 7, true)} className={classes.label}>
            Sr No
          </Grid>
          <Grid item style={getDynamicStyle(2, 4, 7, true)} className={classes.label}>
            Patient Name
          </Grid>
          <Grid item style={getDynamicStyle(2, 4, 7, true)} className={classes.label}>
            Mobile Number
          </Grid>
          <Grid
            item
            style={getDynamicStyle(1, 4, 7, true)}
            className={`${classes.label} ${classes.noMarginRight}`}>
            Action
          </Grid>
        </Grid>
        {tentativePatientList?.map((patient, index) => {
          return (
            <Grid container className={classes.tableRow} key={"index" + index}>
              <Grid item style={getDynamicStyle(1, 4, 7, true)} className={classes.tableCell}>
                {index + 1}
              </Grid>
              <Grid item style={getDynamicStyle(2, 4, 7, true)} className={classes.tableCell}>
                {patient?.patient?.name}
              </Grid>
              <Grid item style={getDynamicStyle(2, 4, 7, true)} className={classes.tableCell}>
                {patient?.patient?.mobileNumber}
              </Grid>
              <Grid
                onClick={() => handleOpenAddPatient(patient?.patient?._id)}
                item
                style={getDynamicStyle(1, 4, 7, true)}
                className={`${classes.tableCell} ${classes.noMarginRight}`}>
                <AddCircleOutlineIcon
                  onClick={() => handleOpenAddPatient(patient?.patient_id)}
                  style={{ color: "green", height: 25, cursor: "pointer" }}
                />
              </Grid>
            </Grid>
          )
        })}
      </Grid>{" "}
      {openAddPatient && (
        <AddPatient
          open={openAddPatient}
          patientId={selectedPateint}
          handleClose={handleCloseAddPatient}
          date={date}
        />
      )}{" "}
    </Popover>
  )
}

export default TentativePatientPopOver

const useStyles = makeStyles()(() => ({
  inventoryContainer: {
    padding: 5,
    background: "#F0F0F0",
    marginTop: 12,
    width: 600 // Increased width to accommodate the new column
  },
  noMarginRight: {
    marginRight: 0,
    cursor: "pointer"
  },
  label: {
    height: 35,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 5,
    fontSize: 17,
    fontWeight: 700,
    flexDirection: "column",
    background: "#FFF",
    color: "#3A4BB6",
    marginRight: "0.7%"
  },

  tableHead: {
    boxShadow: "0px 3px 3px 0px rgba(0, 0, 0, 0.15)",
    color: "black",
    background: "#FFF"
  },
  tableCell: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 5,
    flexDirection: "column",
    background: "#FFF",
    height: 43,
    fontWeight: 500,
    fontSize: 17,
    "&:hover": {
      backgroundColor: "#f0eded"
    },
    "& .MuiFormControl-root": {
      height: "85%",
      "& .MuiInputBase-root": {
        height: "80%",
        display: "flex",
        justifyContent: "center"
      }
    },
    marginRight: "0.7%"
  },
  tableRow: {
    marginTop: 4
  }
}))
