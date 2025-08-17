import React, { useState, useEffect } from "react"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import DialogActions from "@mui/material/DialogActions"
import { Grid, TextField, Typography, Button } from "@mui/material"
import { makeStyles } from "tss-react/mui"

const CashDenominationModal = ({ open, handleClose, totalAmount, onConfirm }) => {
  const { classes } = useStyles()
  const [denominations, setDenominations] = useState({
    2000: 0,
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
    5: 0,
    2: 0,
    1: 0
  })

  const [totalReceived, setTotalReceived] = useState(0)
  const [changeToReturn, setChangeToReturn] = useState(0)

  useEffect(() => {
    // Calculate total received amount and change to return
    const total = Object.entries(denominations).reduce(
      (acc, [note, count]) => acc + Number(note) * count,
      0
    )
    setTotalReceived(total)
    setChangeToReturn(total - totalAmount > 0 ? total - totalAmount : 0)
  }, [denominations, totalAmount])

  const handleDenominationChange = (note, value) => {
    // Ensure value is non-negative integer
    const count = Math.max(0, parseInt(value) || 0)
    setDenominations({
      ...denominations,
      [note]: count
    })
  }

  const handleSubmit = () => {
    // Create cash payment particulars array
    const cashPaymentParticulars = Object.entries(denominations)
      .filter(([count]) => count > 0)
      .map(([note, count]) => ({
        name: `${note} Rupee Note/Coin`,
        amount: Number(note) * count,
        description: `${count} x ₹${note}`
      }))

    onConfirm(cashPaymentParticulars, totalReceived, changeToReturn)
  }

  const isSubmitDisabled = totalReceived < totalAmount

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: { width: 350, maxHeight: "600px", padding: "15px 5px", borderRadius: 2.5 }
      }}>
      <DialogTitle>
        <Typography variant="h6" className={classes.modalTitle}>
          Cash Denomination Details
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography className={classes.amountText}>Total Amount: ₹{totalAmount}</Typography>
          </Grid>

          {Object.keys(denominations).map((note) => (
            <Grid item xs={6} key={note} className={classes.denominationRow}>
              <Grid container alignItems="center" spacing={1}>
                <Grid item xs={6}>
                  <Typography>₹{note}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    size="small"
                    type="number"
                    value={denominations[note]}
                    onChange={(e) => handleDenominationChange(note, e.target.value)}
                    InputProps={{ inputProps: { min: 0 } }}
                  />
                </Grid>
              </Grid>
            </Grid>
          ))}

          <Grid item xs={12} className={classes.summarySection}>
            <Grid container spacing={1}>
              <Grid item xs={12}>
                <Typography className={classes.totalText}>
                  Total Received: ₹{totalReceived}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography
                  className={
                    changeToReturn > 0
                      ? classes.changeText
                      : isSubmitDisabled
                      ? classes.insufficientText
                      : classes.exactText
                  }>
                  {changeToReturn > 0
                    ? `Change to Return: ₹${changeToReturn}`
                    : isSubmitDisabled
                    ? `Insufficient Amount (₹${totalAmount - totalReceived} more needed)`
                    : "Exact Amount"}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions className={classes.actionButtons}>
        <Button onClick={handleClose} className={classes.cancelButton}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} className={classes.submitButton} disabled={isSubmitDisabled}>
          Confirm Payment
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const useStyles = makeStyles()(() => ({
  modalTitle: {
    fontWeight: 600,
    textAlign: "center"
  },
  amountText: {
    fontWeight: 600,
    fontSize: 18,
    marginBottom: 15
  },
  denominationRow: {
    marginBottom: 5
  },
  summarySection: {
    marginTop: 15,
    paddingTop: 10,
    borderTop: "1px solid #BDBDBD"
  },
  totalText: {
    fontWeight: 600,
    fontSize: 16
  },
  changeText: {
    fontWeight: 600,
    fontSize: 16,
    color: "#FF9800"
  },
  insufficientText: {
    fontWeight: 600,
    fontSize: 16,
    color: "#F44336"
  },
  exactText: {
    fontWeight: 600,
    fontSize: 16,
    color: "#4CAF50"
  },
  actionButtons: {
    padding: "10px 16px"
  },
  cancelButton: {
    border: "1.5px solid #3A4BB6",
    color: "#3A4BB6"
  },
  submitButton: {
    backgroundColor: "#3A4BB6",
    color: "white",
    "&:disabled": {
      backgroundColor: "#9E9E9E",
      color: "#FFFFFF"
    },
    "&:hover": {
      backgroundColor: "#2D3A8C"
    }
  }
}))

export default CashDenominationModal
