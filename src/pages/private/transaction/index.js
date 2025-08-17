import React, { useState } from "react"
import { Button, Chip, Grid, Paper, Typography, Box, IconButton, Tooltip } from "@mui/material"
import { PageLoader } from "components"
import { makeStyles } from "tss-react/mui"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import dayjs from "dayjs"
import { NetworkManager, API } from "network/core"
import { useEffect } from "react"
import moment from "moment"
import StatCard from "../dashboard/statCard"
import { LocalizationProvider } from "@mui/x-date-pickers"
import { DateRangePicker } from "@mui/x-date-pickers-pro"
import { getDynamicStyle } from "utils/gridUtils"
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf"
import DownloadIcon from "@mui/icons-material/Download"
import ReceiptIcon from "@mui/icons-material/Receipt"
import Invoice from "../dashboard/Invoice"

function Transactions() {
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false)
  const [invoiceData, setInvoiceData] = useState({ appointmentTime: "", appointmentDate: "" })
  
  const openInvoice = (appointmentTime, appointmentDate) => {
    setIsInvoiceOpen(true)
    setInvoiceData({ appointmentTime, appointmentDate })
  }
  
  const closeInvoice = () => {
    setIsInvoiceOpen(false)
  }

  const [value, setValue] = React.useState([dayjs(), dayjs()])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(false)
  const [paymentArray, setPaymentArray] = useState([])
  
  useEffect(() => {
    getAppointments()
  }, [value])
  
  const { classes } = useStyles()

  const getAppointments = async () => {
    setLoading(true)

    const year = value[0].$y
    const month = value[0].$M + 1
    const day = value[0].$D

    const startDate = `${year}-${month.toString().padStart(2, "0")}-${day
      .toString()
      .padStart(2, "0")}`

    const edyear = value[1].$y
    const edmonth = value[1].$M + 1
    const edday = value[1].$D

    const endDate = `${edyear}-${edmonth.toString().padStart(2, "0")}-${edday
      .toString()
      .padStart(2, "0")}`

    const instance = NetworkManager(API.PAYMENTS.GET_PAYMENTS)
    const result = await instance.request(
      {},
      {
        startDate: startDate,
        endDate: endDate
      }
    )
    setPaymentArray(result?.data?.data?.transcationData)
    setStats(result?.data?.data)
    setLoading(false)
  }
  
  const downloadCsv = async () => {
    const instance = NetworkManager(API.PAYMENTS.GET_PAYMENTS_CSV)

    const year = value[0].$y
    const month = value[0].$M + 1
    const day = value[0].$D

    const startDate = `${year}-${month.toString().padStart(2, "0")}-${day
      .toString()
      .padStart(2, "0")}`

    const edyear = value[1].$y
    const edmonth = value[1].$M + 1
    const edday = value[1].$D

    const endDate = `${edyear}-${edmonth.toString().padStart(2, "0")}-${edday
      .toString()
      .padStart(2, "0")}`

    const result = await instance.request(
      {},
      {
        startDate: startDate,
        endDate: endDate
      }
    )
    const url = window.URL.createObjectURL(new Blob([result?.data], { type: "text/csv" }))
    const link = document.createElement("a")
    link.href = url
    link.setAttribute(
      "download",
      `${moment(value[0]?.$d).format("DD-MM-YYYY")}-${moment(value[1]?.$d).format(
        "DD-MM-YYYY"
      )}.csv`
    )
    document.body.appendChild(link)
    link.click()
  }
  
  return (
    <Box className={classes.mainContainer}>
      {loading && <PageLoader />}
      
      {/* Header Section */}
      <Box className={classes.headerSection}>
        <Box className={classes.headerContent}>
          <Box className={classes.titleSection}>
            <ReceiptIcon className={classes.headerIcon} />
            <Typography variant="h4" className={classes.pageTitle}>
              Transactions
            </Typography>
            <Typography variant="body2" className={classes.pageSubtitle}>
              Manage and track all payment transactions
            </Typography>
          </Box>
          
          <Box className={classes.controlsSection}>
            <Box className={classes.datePickerContainer}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateRangePicker 
                  value={value} 
                  onChange={(newValue) => setValue(newValue)}
                  className={classes.datePicker}
                />
              </LocalizationProvider>
            </Box>
            
            <Button
              onClick={downloadCsv}
              className={classes.exportButton}
              variant="contained"
              startIcon={<DownloadIcon />}
            >
              Export CSV
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Stats Cards Section */}
      <Box className={classes.statsSection}>
        <Grid container spacing={3} className={classes.statsGrid}>
          <Grid item xs={12} sm={6} md={4} lg={2.4}>
            <StatCard
              heading="Total Earnings"
              value={`₹${stats?.totalEarnings || "0"}`}
              iconType="earnings"
              nomargin={true}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2.4}>
            <StatCard
              heading="Payment Received"
              value={`₹${stats?.paymentReceived || "0"}`}
              iconType="payment"
              nomargin={true}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2.4}>
            <StatCard
              heading="Payment Pending"
              value={`₹${stats?.paymentPending || "0"}`}
              iconType="pending"
              nomargin={true}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2.4}>
            <StatCard
              heading="Cash Payments"
              value={`₹${stats?.paymentByCash || "0"}`}
              iconType="payment"
              nomargin={true}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2.4}>
            <StatCard
              heading="UPI Payments"
              value={`₹${stats?.paymentByUPI || "0"}`}
              iconType="payment"
              nomargin={true}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Transactions Table Section */}
      <Paper className={classes.tableContainer} elevation={0}>
        <Box className={classes.tableHeader}>
          <Typography variant="h6" className={classes.tableTitle}>
            Transaction Details
          </Typography>
          <Typography variant="body2" className={classes.tableSubtitle}>
            {paymentArray?.length || 0} transactions found
          </Typography>
        </Box>
        
        <Box className={classes.tableWrapper}>
          {/* Table Headers */}
          <Box className={classes.tableHeadRow}>
            <Box className={classes.tableHeaderCell} style={getDynamicStyle(1, 8, 14, true)}>
              <Typography variant="subtitle2" className={classes.headerText}>Sr</Typography>
            </Box>
            <Box className={classes.tableHeaderCell} style={getDynamicStyle(2, 8, 14, true)}>
              <Typography variant="subtitle2" className={classes.headerText}>Patient Name</Typography>
            </Box>
            <Box className={classes.tableHeaderCell} style={getDynamicStyle(2, 8, 14, true)}>
              <Typography variant="subtitle2" className={classes.headerText}>Mobile Number</Typography>
            </Box>
            <Box className={classes.tableHeaderCell} style={getDynamicStyle(2, 8, 14, true)}>
              <Typography variant="subtitle2" className={classes.headerText}>Amount</Typography>
            </Box>
            <Box className={classes.tableHeaderCell} style={getDynamicStyle(2, 8, 14, true)}>
              <Typography variant="subtitle2" className={classes.headerText}>Date</Typography>
            </Box>
            <Box className={classes.tableHeaderCell} style={getDynamicStyle(2, 8, 14, true)}>
              <Typography variant="subtitle2" className={classes.headerText}>Payment Status</Typography>
            </Box>
            <Box className={classes.tableHeaderCell} style={getDynamicStyle(2, 8, 14, true)}>
              <Typography variant="subtitle2" className={classes.headerText}>Payment Mode</Typography>
            </Box>
            <Box className={classes.tableHeaderCell} style={getDynamicStyle(1, 8, 14, true)}>
              <Typography variant="subtitle2" className={classes.headerText}>Invoice</Typography>
            </Box>
          </Box>

          {/* Table Rows */}
          {paymentArray?.map((payment, index) => (
            <Box key={`payment-${index}`} className={classes.tableRow}>
              <Box className={classes.tableCell} style={getDynamicStyle(1, 8, 14, true)}>
                <Typography variant="body2" className={classes.cellText}>
                  {index + 1}
                </Typography>
              </Box>
              
              <Box className={classes.tableCell} style={getDynamicStyle(2, 8, 14, true)}>
                <Typography variant="body2" className={classes.patientNameText}>
                  {payment?.["Patient Name"] || "N/A"}
                </Typography>
              </Box>
              
              <Box className={classes.tableCell} style={getDynamicStyle(2, 8, 14, true)}>
                <Typography variant="body2" className={classes.cellText}>
                  {payment?.["Mobile Number"] || "N/A"}
                </Typography>
              </Box>
              
              <Box className={classes.tableCell} style={getDynamicStyle(2, 8, 14, true)}>
                <Typography variant="body2" className={classes.amountText}>
                  {payment?.Amount ? `₹${payment?.Amount}` : "₹0"}
                </Typography>
              </Box>
              
              <Box className={classes.tableCell} style={getDynamicStyle(2, 8, 14, true)}>
                <Typography variant="body2" className={classes.cellText}>
                  {payment?.Date || "N/A"}
                </Typography>
              </Box>
              
              <Box className={classes.tableCell} style={getDynamicStyle(2, 8, 14, true)}>
                {payment?.["Payment Status"] === "Paid" ? (
                  <Chip
                    label="Paid"
                    color="success"
                    size="small"
                    className={classes.statusChip}
                  />
                ) : (
                  <Chip
                    label="Pending"
                    color="warning"
                    size="small"
                    className={classes.statusChip}
                  />
                )}
              </Box>
              
              <Box className={classes.tableCell} style={getDynamicStyle(2, 8, 14, true)}>
                <Typography variant="body2" className={classes.paymentModeText}>
                  {payment?.["Payment Mode"]
                    ? payment?.["Payment Mode"] === "by_upi"
                      ? "UPI"
                      : "Cash"
                    : "N/A"}
                </Typography>
              </Box>
              
              <Box className={classes.tableCell} style={getDynamicStyle(1, 8, 14, true)}>
                <Tooltip title="Download Invoice" placement="top">
                  <IconButton
                    onClick={() =>
                      openInvoice(
                        payment["Appointment Time"],
                        moment(payment?.Date, "DD-MM-YYYY").format("YYYY-M-D")
                      )
                    }
                    className={classes.invoiceButton}
                    size="small"
                  >
                    <PictureAsPdfIcon className={classes.invoiceIcon} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          ))}
          
          {(!paymentArray || paymentArray.length === 0) && (
            <Box className={classes.emptyState}>
              <Typography variant="body1" className={classes.emptyStateText}>
                No transactions found for the selected date range
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Invoice Modal */}
      {isInvoiceOpen && (
        <Invoice
          openPopup={isInvoiceOpen}
          closePopup={closeInvoice}
          appointmentTime={invoiceData.appointmentTime}
          appointmentDate={invoiceData.appointmentDate}
        />
      )}
    </Box>
  )
}

export default Transactions

const useStyles = makeStyles()(() => ({
  mainContainer: {
    padding: "24px",
    backgroundColor: "#f8fafc",
    minHeight: "100vh"
  },
  
  headerSection: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "32px",
    marginBottom: "24px",
    boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)"
  },
  
  headerContent: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "24px"
  },
  
  titleSection: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  
  headerIcon: {
    fontSize: "32px",
    color: "#6366f1",
    marginBottom: "8px"
  },
  
  pageTitle: {
    fontWeight: 700,
    color: "#1e293b",
    fontSize: "28px",
    lineHeight: "1.2"
  },
  
  pageSubtitle: {
    color: "#64748b",
    fontSize: "14px",
    fontWeight: 400
  },
  
  controlsSection: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap"
  },
  
  datePickerContainer: {
    "& .MuiStack-root .MuiTextField-root .MuiOutlinedInput-root": {
      height: "44px",
      borderRadius: "8px"
    }
  },
  
  datePicker: {
    "& .MuiInputBase-root": {
      borderRadius: "8px"
    }
  },
  
  exportButton: {
    backgroundColor: "#6366f1",
    color: "#ffffff",
    borderRadius: "8px",
    padding: "10px 20px",
    height: "44px",
    textTransform: "none",
    fontWeight: 600,
    fontSize: "14px",
    boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
    "&:hover": {
      backgroundColor: "#4f46e5",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
    }
  },
  
  statsSection: {
    marginBottom: "24px"
  },
  
  statsGrid: {
    justifyContent: "center"
  },
  
  tableContainer: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)"
  },
  
  tableHeader: {
    padding: "24px 32px 16px 32px",
    borderBottom: "1px solid #e2e8f0"
  },
  
  tableTitle: {
    fontWeight: 600,
    color: "#1e293b",
    marginBottom: "4px"
  },
  
  tableSubtitle: {
    color: "#64748b",
    fontSize: "14px"
  },
  
  tableWrapper: {
    overflow: "hidden"
  },
  
  tableHeadRow: {
    display: "flex",
    backgroundColor: "#f8fafc",
    borderBottom: "1px solid #e2e8f0",
    padding: "16px 32px"
  },
  
  tableHeaderCell: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: "0 8px"
  },
  
  headerText: {
    fontWeight: 600,
    color: "#475569",
    fontSize: "13px",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  
  tableRow: {
    display: "flex",
    borderBottom: "1px solid #f1f5f9",
    padding: "16px 32px",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: "#f8fafc"
    }
  },
  
  tableCell: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: "0 8px"
  },
  
  cellText: {
    color: "#475569",
    fontSize: "14px",
    fontWeight: 400
  },
  
  patientNameText: {
    color: "#1e293b",
    fontSize: "14px",
    fontWeight: 500
  },
  
  amountText: {
    color: "#059669",
    fontSize: "14px",
    fontWeight: 600
  },
  
  paymentModeText: {
    color: "#475569",
    fontSize: "14px",
    fontWeight: 500,
    textTransform: "capitalize"
  },
  
  statusChip: {
    fontWeight: 500,
    fontSize: "12px"
  },
  
  invoiceButton: {
    color: "#dc2626",
    backgroundColor: "#fef2f2",
    padding: "8px",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: "#fee2e2",
      transform: "scale(1.05)"
    }
  },
  
  invoiceIcon: {
    fontSize: "20px"
  },
  
  emptyState: {
    padding: "48px 32px",
    textAlign: "center"
  },
  
  emptyStateText: {
    color: "#64748b",
    fontSize: "16px"
  }
}))
