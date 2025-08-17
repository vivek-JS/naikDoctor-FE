

import React, { useState, useEffect } from "react"
import { getDynamicStyle } from "utils/gridUtils"
import { Grid } from "@mui/material"
import { makeStyles } from "tss-react/mui"
import moment from "moment"
import AppointmentCard from "./AppointmentCard"
import { useSelector } from "react-redux"
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd"
import { Toast } from "helpers/toasts/toastHelper"
import { NetworkManager, API } from "network/core"

const WeekSchedule = ({ getAppointments, startDateWeek, patientList }) => {
  const { classes } = useStyles()
  const [timeSlots, setTimeSlots] = useState([])
  const headerData = useSelector((state) => state?.userData.userData?.details)
  const holidays = headerData.holiday
  const { tpp, openingHours } = headerData || {}

  useEffect(() => {
    let allTimeSlots = new Set()

    openingHours.forEach((slot) => {
      const openingTime = slot?.startTime
      const closingTime = slot?.endTime

      if (openingTime && closingTime) {
        let currentTime = moment(openingTime, "hh:mm A")
        const endMoment = moment(closingTime, "hh:mm A")

        while (currentTime.isSameOrBefore(endMoment)) {
          allTimeSlots.add(currentTime.format("HH:mm"))
          currentTime.add(tpp, "minutes")
        }
      }
    })
    setTimeSlots(Array.from(allTimeSlots).sort())
  }, [openingHours, tpp])

  const isHoliday = (date, holidays) => {
    return holidays.includes(date.format('dddd'));
  };

  const onDragEnd = async (result) => {
    if (!result.destination) {
      return;
    }

    const [sourceDay] = result.source.droppableId.split('-');
    const [destDay, destTime] = result.destination.droppableId.split('-');

    const sourceDate = moment(startDateWeek).add(parseInt(sourceDay), "days");
    const destDate = moment(startDateWeek).add(parseInt(destDay), "days");

    const [appointmentId, patientId] = result.draggableId.split('-');

    const sourceKey = `${sourceDate.format("DD-MM-YYYY")}${moment(result.source.droppableId.split('-')[1], "HH:mm").format("hh:mm A")}`;
    const appointment = patientList?.get(sourceKey);

    if (appointment && appointment.status === 3) {
      Toast.error("Completed appointment cannot be moved");
      return;
    }

    if (isHoliday(destDate, holidays)) {
      Toast.error("Cannot appoint on holiday");
      return;
    }

    const instance = NetworkManager(API.APPOINTMENT.UPDATE_APPOINTMENT_DATE);

    const payload = {
      appointmentId: appointmentId,
      appointmentTime: destTime,
      date: destDate.format("YYYY-MM-DD"),
      patientId: patientId,
      existingAppointmentDate: sourceDate.format("YYYY-MM-DD"),
    };

    const response = await instance.request(payload);

    if (response.code === 201) {
      Toast.success("Appointment Updated Successfully");
      getAppointments();
    } else {
      Toast.error(response?.message);
    }
  };

  return (
    <>
      <Grid item xs={3} className={classes.listContainer}>
        <Grid
          className={classes.nurseListHeader}
          container
          justifyContent="space-between"
          alignItems="center">
          <span className={classes.todayTxt}>{moment(startDateWeek).format("MMMM YYYY")}</span>
        </Grid>
      </Grid>
      <Grid style={{ overflowX: "overlay", height: "75vh", width: "100%" }}>
        <Grid container>
          <Grid item style={getDynamicStyle(1, 8, 15)} className={classes.label}></Grid>
          {[0, 1, 2, 3, 4, 5, 6].map(day => {
            const date = moment(startDateWeek).add(day, "days");
            const isHolidayColumn = isHoliday(date, holidays);
            return (
            <Grid
                key={day}
                item
                style={getDynamicStyle(2, 8, 15)}
                className={`${classes.label} ${isHolidayColumn ? classes.holidayColumn : ''}`}
              >
                <div>{date.format("ddd, DD")}</div>
                {isHolidayColumn && <div className={classes.holidayLabel}>Holiday</div>}
              </Grid>
            );
          })}
        </Grid>
        <DragDropContext onDragEnd={onDragEnd}>
          <Grid container>
            {timeSlots?.map((time) => (
              <Grid key={time} container>
                <Grid
                  item
                  style={getDynamicStyle(1, 8, 15)}
                  className={`${classes.label} ${classes.time} ${time.includes("00:00") && classes.solidBorder}`}
                >
                  <div>{moment(time, "HH:mm").format("hh:mm A")}</div>
                </Grid>
                {[0, 1, 2, 3, 4, 5, 6].map(day => {
                  const date = moment(startDateWeek).add(day, "days");
                  const isHolidayColumn = isHoliday(date, holidays);
                  const dateTimeKey = `${date.format("DD-MM-YYYY")}${moment(time, "HH:mm").format("hh:mm A")}`;
                  const appointment = patientList?.get(dateTimeKey);
                  return (
                    <Droppable key={`${day}-${time}`} droppableId={`${day}-${time}`}>
                      {(provided) => (
                        <Grid
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          item
                          style={getDynamicStyle(2, 8, 15)}
                          className={`${classes.label} ${isHolidayColumn ? classes.holidayColumn : ''}`}
                        >
                          {!isHolidayColumn && (
                            <Draggable
                              key={appointment ? `${appointment._id}-${appointment.patientId}` : `empty-${day}-${time}`}
                              draggableId={appointment ? `${appointment._id}-${appointment.patientId}` : `empty-${day}-${time}`}
                              index={0}
                              isDragDisabled={appointment?.status === 3}
                            >
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                >
                                  <AppointmentCard
                                    time={moment(time, "HH:mm").format("hh:mm A")}
                                    dateTime={date}
                                    patient={appointment}
                                    getAppointments={getAppointments}
                                  />
                                </div>
                              )}
                            </Draggable>
                          )}
                          {provided.placeholder}
                        </Grid>
                      )}
                    </Droppable>
                  );
                })}
              </Grid>
            ))}
          </Grid>
        </DragDropContext>
      </Grid>
    </>
  )
}

export default WeekSchedule

const useStyles = makeStyles()(() => ({
  label: {
    border: "0.5px dotted #BDBDBD",
    height: 46,
    display: "flex",
    alignItems: "flex-start",
    paddingLeft: 5,
    fontSize: 16,
    fontWeight: 500,
    flexDirection: "column",
    justifyContent:'center'
  },
  patientCount: {
    color: "#3A4BB6",
    fontSize: 16,
    fontWeight: 700
  },
  time: {
    color: "#757575",
    fontSize: 12,
    fontWeight: 500
  },
  nurseListHeader: {
    padding: "20px 10px 10px 10px"
  },
  todayTxt: {
    fontSize: 19,
    fontWeight: 500,
    color: "#3A4BB6"
  },
  holidayColumn: {
    backgroundColor: '#f0f0f0',
    color: '#999',
    pointerEvents: 'none',
  },
  holidayLabel: {
    fontSize: 12,
    color: '#999',
  },
}))