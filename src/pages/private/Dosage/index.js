import React, { useState, useEffect } from "react"
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  TextField,
  InputAdornment
} from "@mui/material"
import { makeStyles } from "tss-react/mui"
import AddIcon from "@mui/icons-material/Add"
import EditIcon from "@mui/icons-material/Edit"
import DeleteIcon from "@mui/icons-material/Delete"
import SearchIcon from "@mui/icons-material/Search"
import DosageModal from "./DosageModal"
import { NetworkManager, API } from "network/core"
import { Toast } from "helpers/toasts/toastHelper"

// Add API endpoint for CMS

const useStyles = makeStyles()(() => ({
  tableContainer: {
    maxHeight: "650px",
    overflow: "auto"
  },
  searchField: {
    marginBottom: "16px"
  },
  headerCell: {
    fontWeight: "bold",
    backgroundColor: "#f5f5f5"
  },
  actionButtons: {
    display: "flex",
    justifyContent: "flex-start",
    gap: "8px"
  },
  emptyState: {
    padding: "40px",
    textAlign: "center"
  }
}))

const Dosage = () => {
  const { classes } = useStyles()
  const [dosages, setDosages] = useState([])
  const [filteredDosages, setFilteredDosages] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [currentDosage, setCurrentDosage] = useState(null)
  // Fetch dosages
  const fetchDosages = async () => {
    setIsLoading(true)
    try {
      const instance = NetworkManager(API.CMS.GET_CMS)
      const result = await instance.request()
      console.log(result)
      if (result?.code === 200) {
        setDosages(result.data?.data)
        setFilteredDosages(result.data?.data)
      } else {
        Toast.error(result.message || "Failed to fetch dosages")
      }
    } catch (error) {
      Toast.error("An error occurred while fetching dosages")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDosages()
  }, [])

  // Filter dosages based on search term
  // Update the useEffect filter to prioritize cmdId search
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredDosages(dosages)
      return
    }

    // First try to match as cmdId
    const filtered = dosages.filter(
      (dosage) =>
        String(dosage.cmdId).includes(searchTerm) ||
        dosage.marathi_content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dosage.english_content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dosage.kannada_content?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    setFilteredDosages(filtered)
  }, [searchTerm, dosages])
  // Handle opening modal for adding new dosage
  const handleAddDosage = () => {
    setCurrentDosage(null)
    setModalOpen(true)
  }

  // Handle opening modal for editing existing dosage
  const handleEditDosage = (dosage) => {
    setCurrentDosage(dosage)
    setModalOpen(true)
  }

  // Handle deleting a dosage
  const handleDeleteDosage = async (cmdId) => {
    if (!window.confirm("Are you sure you want to delete this dosage?")) {
      return
    }

    try {
      const instance = NetworkManager(API.CMS.DELETE_CMS)
      const result = await instance.request({ id: cmdId })
      console.log(result)
      if (result.code === 204) {
        Toast.success("Dosage deleted successfully")
        fetchDosages()
      } else {
        Toast.error(result.message || "Failed to delete dosage")
      }
    } catch (error) {
      Toast.error("An error occurred while deleting the dosage")
      console.error(error)
    }
  }

  // Handle modal close
  const handleModalClose = () => {
    setModalOpen(false)
    fetchDosages()
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h5" component="h1" gutterBottom>
          Dosage Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddDosage}>
          Add New Dosage
        </Button>
      </Box>

      <TextField
        className={classes.searchField}
        placeholder="Search by ID..."
        variant="outlined"
        fullWidth
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          )
        }}
      />
      <Paper>
        <TableContainer className={classes.tableContainer}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell className={classes.headerCell}>ID</TableCell>
                <TableCell className={classes.headerCell}>Marathi Content</TableCell>
                <TableCell className={classes.headerCell}>English Content</TableCell>
                <TableCell className={classes.headerCell}>Kannada Content</TableCell>
                <TableCell className={classes.headerCell}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : filteredDosages.length > 0 ? (
                filteredDosages.map((dosage) => (
                  <TableRow key={dosage._id || dosage.cmdId}>
                    <TableCell>{dosage.cmdId}</TableCell>
                    <TableCell>{dosage.marathi_content}</TableCell>
                    <TableCell>{dosage.english_content || "-"}</TableCell>
                    <TableCell>{dosage.kannada_content || "-"}</TableCell>
                    <TableCell>
                      <Box className={classes.actionButtons}>
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => handleEditDosage(dosage)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleDeleteDosage(dosage._id)}>
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Box className={classes.emptyState}>
                      <Typography variant="body1" color="textSecondary">
                        {searchTerm
                          ? "No dosages found matching your search."
                          : "No dosages found. Add your first dosage!"}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <DosageModal open={modalOpen} handleClose={handleModalClose} dosage={currentDosage} />
    </Box>
  )
}

export default Dosage
