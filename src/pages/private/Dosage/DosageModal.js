import React, { useState, useEffect } from "react"
import {
  Box,
  Typography,
  TextField,
  Button,
  Modal,
  Backdrop,
  Fade,
  IconButton,
  Grid,
  FormHelperText
} from "@mui/material"
import { makeStyles } from "tss-react/mui"
import CloseIcon from "@mui/icons-material/Close"
import { NetworkManager, API } from "network/core"
import { Toast } from "helpers/toasts/toastHelper"

const useStyles = makeStyles()(() => ({
  modal: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 8,
    boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.2)",
    outline: "none",
    position: "relative",
    width: "100%",
    maxWidth: 600,
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "32px 24px",
    "&::-webkit-scrollbar": {
      width: "8px"
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: "rgba(0,0,0,0.2)",
      borderRadius: "4px"
    }
  },
  closeButton: {
    position: "absolute",
    right: 8,
    top: 8,
    zIndex: 1
  },
  form: {
    marginTop: "16px"
  },
  buttonContainer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "24px"
  },
  textField: {
    marginBottom: "16px",
    "& .MuiOutlinedInput-root": {
      "&.Mui-focused fieldset": {
        borderColor: "#1976d2"
      }
    },
    "& label.Mui-focused": {
      color: "#1976d2"
    }
  },
  multilineField: {
    "& .MuiOutlinedInput-root": {
      padding: "14px"
    }
  },
  formTitle: {
    marginBottom: "16px",
    color: "#333",
    fontWeight: 600
  },
  requiredLabel: {
    "& .MuiFormLabel-asterisk": {
      color: "#f44336"
    }
  },
  disabledField: {
    backgroundColor: "#f5f5f5",
    "& .MuiInputBase-input": {
      color: "#666"
    }
  }
}))

const DosageModal = ({ open, handleClose, dosage }) => {
  const { classes } = useStyles()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  // Form state
  const [formData, setFormData] = useState({
    cmdId: "",
    marathi_content: "",
    english_content: "",
    kannada_content: ""
  })

  // Initialize form with dosage data if editing
  useEffect(() => {
    if (dosage) {
      setFormData({
        cmdId: dosage.cmdId?.toString() || "",
        marathi_content: dosage.marathi_content || "",
        english_content: dosage.english_content || "",
        kannada_content: dosage.kannada_content || "",
        id: dosage?._id
      })
    } else {
      // Reset form if adding new
      setFormData({
        cmdId: "",
        marathi_content: "",
        english_content: "",
        kannada_content: ""
      })
    }
    setFormErrors({})
  }, [dosage, open])

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })

    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ""
      })
    }
  }

  // Validate form
  const validateForm = () => {
    const errors = {}

    if (!formData.marathi_content.trim()) {
      errors.marathi_content = "Marathi content is required"
    }

    if (!dosage && !formData.cmdId.trim()) {
      errors.cmdId = "CMD ID is required for new entries"
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      let instance, result

      if (dosage) {
        // Update existing dosage
        instance = NetworkManager(API.CMS.UPDATE_CMS)
        result = await instance.request({
          id: formData?.id,
          marathi_content: formData.marathi_content,
          english_content: formData.english_content,
          kannada_content: formData.kannada_content
        })
      } else {
        // Create new dosage
        instance = NetworkManager(API.CMS.CREATE_CMS)
        result = await instance.request({
          cmdId: formData.cmdId,
          marathi_content: formData.marathi_content,
          english_content: formData.english_content,
          kannada_content: formData.kannada_content
        })
      }
      console.log(result?.data?.status)
      if (result?.data?.status === "success") {
        Toast.success(dosage ? "Dosage updated successfully" : "Dosage added successfully")
        handleClose(true) // Close modal and refresh data
      } else {
        Toast.error(result.message || "Failed to save dosage")
      }
    } catch (error) {
      Toast.error("An error occurred while saving the dosage")
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => !isSubmitting && handleClose()}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500
      }}
      className={classes.modal}>
      <Fade in={open}>
        <Box className={classes.modalContent}>
          {/* Close button */}
          <IconButton
            onClick={() => !isSubmitting && handleClose()}
            className={classes.closeButton}
            disabled={isSubmitting}
            aria-label="close">
            <CloseIcon />
          </IconButton>

          {/* Modal title */}
          <Typography variant="h5" component="h2" className={classes.formTitle}>
            {dosage ? "Edit Dosage" : "Add New Dosage"}
          </Typography>

          {/* Form */}
          <form onSubmit={handleSubmit} className={classes.form}>
            <Grid container spacing={2}>
              {/* CMD ID */}
              <Grid item xs={12}>
                <TextField
                  name="cmdId"
                  label="CMD ID"
                  value={formData.cmdId}
                  onChange={handleChange}
                  fullWidth
                  variant="outlined"
                  disabled={isSubmitting || !!dosage} // Disabled when editing
                  className={`${classes.textField} ${dosage ? classes.disabledField : ""}`}
                  type="number"
                  required={!dosage}
                  error={!!formErrors.cmdId}
                  helperText={formErrors.cmdId}
                  InputProps={{
                    readOnly: !!dosage
                  }}
                />
                {dosage && <FormHelperText>CMD ID cannot be changed once created</FormHelperText>}
              </Grid>

              {/* Marathi Content */}
              <Grid item xs={12}>
                <TextField
                  name="marathi_content"
                  label="Marathi Content"
                  value={formData.marathi_content}
                  onChange={handleChange}
                  fullWidth
                  variant="outlined"
                  multiline
                  rows={4}
                  error={!!formErrors.marathi_content}
                  helperText={formErrors.marathi_content || "Required"}
                  disabled={isSubmitting}
                  className={`${classes.textField} ${classes.multilineField}`}
                  required
                  InputLabelProps={{
                    className: classes.requiredLabel
                  }}
                />
              </Grid>

              {/* English Content */}
              <Grid item xs={12}>
                <TextField
                  name="english_content"
                  label="English Content"
                  value={formData.english_content}
                  onChange={handleChange}
                  fullWidth
                  variant="outlined"
                  multiline
                  rows={4}
                  disabled={isSubmitting}
                  className={`${classes.textField} ${classes.multilineField}`}
                  placeholder="Optional"
                />
              </Grid>

              {/* Kannada Content */}
              <Grid item xs={12}>
                <TextField
                  name="kannada_content"
                  label="Kannada Content"
                  value={formData.kannada_content}
                  onChange={handleChange}
                  fullWidth
                  variant="outlined"
                  multiline
                  rows={4}
                  disabled={isSubmitting}
                  className={`${classes.textField} ${classes.multilineField}`}
                  placeholder="Optional"
                />
              </Grid>
            </Grid>

            <FormHelperText>
              Note: Marathi content is required. CMD ID cannot be changed after creation.
            </FormHelperText>

            {/* Action Buttons */}
            <Box className={classes.buttonContainer}>
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => handleClose()}
                disabled={isSubmitting}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={isSubmitting}
                sx={{ minWidth: "100px" }}>
                {isSubmitting ? "Saving..." : dosage ? "Update" : "Save"}
              </Button>
            </Box>
          </form>
        </Box>
      </Fade>
    </Modal>
  )
}

export default DosageModal
