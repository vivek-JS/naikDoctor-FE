import React from "react"
import { makeStyles } from "tss-react/mui"

const useStyles = makeStyles()(() => ({
  card: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px",
    borderRight: "1px solid #E5E7EB",
    minHeight: "50px",
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: "8px",
    margin: "0 2px"
  },
  heading: {
    color: "#6B7280",
    fontfamily: "Inter, sans-serif",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 500,
    lineHeight: "normal",
    textAlign: "left"
  },
  value: {
    color: "#111827",
    fontfamily: "Inter, sans-serif",
    fontSize: "20px",
    fontStyle: "normal",
    fontWeight: 700,
    lineHeight: "normal",
    textAlign: "right"
  },
  lastCard: {
    borderRight: "none"
  }
}))
const NewStatCard = ({ heading, value, nomargin, isLast }) => {
  const { classes } = useStyles()

  return (
    <div className={`${classes.card} ${isLast ? classes.lastCard : ""}`}>
      <span className={classes.heading}>{heading}</span>
      <span className={classes.value}>{value}</span>
    </div>
  )
}
export default NewStatCard
