import React from "react"
import { makeStyles } from "tss-react/mui"
import {
  Popover,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Paper,
  Box
} from "@mui/material"
import PersonIcon from "@mui/icons-material/Person"

const DoctorSelectionPopover = ({ anchorEl, open, handleClose, doctors, onSelectDoctor }) => {
  const { classes } = useStyles()

  // Filter only doctors who have both _id and doctorName
  const validDoctors = doctors.filter(
    (doctor) => doctor._id && doctor.details && doctor.details.doctorName
  )

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={handleClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "center"
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "center"
      }}
      PaperProps={{
        elevation: 3,
        className: classes.popoverPaper
      }}>
      <Paper className={classes.paper}>
        <Typography className={classes.title}>Select Doctor</Typography>

        <List className={classes.list}>
          {validDoctors.map((doctor) => (
            <ListItem
              key={doctor._id}
              onClick={() => onSelectDoctor(doctor)}
              className={classes.listItem}
              button>
              <ListItemAvatar>
                <Avatar className={classes.avatar}>
                  <PersonIcon />
                </Avatar>
              </ListItemAvatar>
              <Box className={classes.doctorInfo}>
                <ListItemText primary={doctor.details.doctorName} className={classes.doctorName} />
                <ListItemText
                  secondary={doctor.details.medicalDegree || ""}
                  className={classes.doctorDegree}
                />
              </Box>
            </ListItem>
          ))}
        </List>
      </Paper>
    </Popover>
  )
}

const useStyles = makeStyles()(() => ({
  popoverPaper: {
    width: 280,
    maxHeight: 350,
    overflow: "hidden",
    borderRadius: 12
  },
  paper: {
    padding: "12px 0",
    width: "100%",
    height: "100%"
  },
  title: {
    fontWeight: 600,
    fontSize: 16,
    color: "#3A4BB6",
    padding: "0 16px 8px 16px",
    borderBottom: "1px solid #EEEEEE"
  },
  list: {
    padding: "8px 0",
    maxHeight: 280,
    overflow: "auto"
  },
  listItem: {
    padding: "8px 16px",
    "&:hover": {
      backgroundColor: "#F5F6FF"
    }
  },
  avatar: {
    backgroundColor: "#4E43D6",
    width: 38,
    height: 38
  },
  doctorInfo: {
    display: "flex",
    flexDirection: "column"
  },
  doctorName: {
    "& .MuiTypography-root": {
      fontWeight: 500,
      fontSize: 15,
      lineHeight: "1.2",
      color: "#333333"
    }
  },
  doctorDegree: {
    "& .MuiTypography-root": {
      fontSize: 13,
      color: "#666666"
    }
  }
}))

export default DoctorSelectionPopover
