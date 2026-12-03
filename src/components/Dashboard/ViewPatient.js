import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  CircularProgress,
  TextField,
  IconButton,
  InputAdornment,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Collapse,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./ViewPatient.css";

const ViewPatient = () => {
  const [patients, setPatients] = useState([]);
  const [searchId, setSearchId] = useState("");
  const [filteredPatient, setFilteredPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openRow, setOpenRow] = useState(null);
const [selectedPatient, setSelectedPatient] = useState(null);
const [dialogOpen, setDialogOpen] = useState(false);


    const BASE_URL = process.env.REACT_APP_BASE_URL;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const token = localStorage.getItem("jwt");
        const res = await axios.get(
          `${BASE_URL}/api/receptionist/patients`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // const activePatients = res.data.patients?.filter(
        //   (p) => p.status.toLowerCase() !== "discharged"
        // );
       setPatients(res.data.patients || []); 
      } catch (err) {
        toast.error("Failed to fetch patients");
      }
    };

    fetchPatients();
  }, []);
//   const normalizeDate = (dob) => {
//   if (!dob) return null;
//   const parts = dob.split("/").map(Number);
//   if (parts.length !== 3) return null;
//   const [day, month, year] = parts;
//   return `${year.toString().padStart(4,"0")}-${month.toString().padStart(2,"0")}-${day.toString().padStart(2,"0")}`;
// };
const handleSearch = () => {
  const search = searchId.trim();
  if (!search) {
    setFilteredPatient(null);
    return;
  }

  const found = patients.filter((p) => {
    // Match by Patient ID or Name
    if (p.patientId?.toLowerCase() === search.toLowerCase()) return true;
    if (p.fullName?.toLowerCase().includes(search.toLowerCase())) return true;

    // Match by Aadhaar (ignore spaces)
    if (p.aadhaarNumber?.replace(/\s/g, '').includes(search.replace(/\s/g, ''))) return true;

  

    return false;
  });

  if (found.length > 0) {
    setFilteredPatient(found); // always an array
  } else {
    setFilteredPatient([]);
    toast.error("No patient found");
  }
}
  const renderTableRow = (p, index) => (
    <React.Fragment key={p.patientId} >
      <TableRow hover className="vp-row">
          <TableCell>{index + 1}</TableCell>
        <TableCell >{p.patientId}</TableCell>
        <TableCell>{p.fullName}</TableCell>
        {!isMobile && <TableCell >{new Date(p.dob).toLocaleDateString()}</TableCell>}
        {!isMobile && <TableCell >{p.gender}</TableCell>}
        {!isMobile && <TableCell >{p.contactNumber}</TableCell>}
 <TableCell>
  <span
    className={`vp-status ${
      p.status === "Discharged" ? "vp-status-discharged" : "vp-status-active"
    }`}
  >
    {p.status === "Discharged"
      ? "Discharged"
      : "Active"}
  </span>
</TableCell>
        <TableCell >
        <IconButton
          className="vp-more-btn"
          aria-label="View patient details"
          onClick={() => {
  setSelectedPatient(p);
  setDialogOpen(true);
}}>
  <ExpandMoreIcon />
</IconButton>

        </TableCell>
      </TableRow>
      <TableRow className="vp-detail-row">
        {/* colSpan fixed to match the real column count:
            desktop/tablet = 8 columns, mobile = 5 columns */}
        <TableCell colSpan={isMobile ? 5 : 8}>
          <Collapse in={openRow === index} timeout="auto" unmountOnExit>
            <Box className="vp-expand">
              <Typography><strong>Email:</strong> {p.email}</Typography>
              <Typography><strong>Address:</strong> {p.address}</Typography>
              <Typography mt={1}><strong>Relatives:</strong></Typography>
              {p.relatives?.length ? (
                <ul>
                  {p.relatives.map((r, i) => (
                    <li key={i}>
                      {r.name} ({r.relationship}) - {r.contactNumber}
                    </li>
                  ))}
                </ul>
              ) : (
                <Typography>No relatives listed.</Typography>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </React.Fragment>
  );

const rowsToRender = filteredPatient && filteredPatient.length > 0 ? filteredPatient : [...patients].reverse();



  return (
    <Container maxWidth="lg" disableGutters className="vp-page">
      <div className="vp-header">
        <Typography variant="h4" component="h1" className="vp-title">
          Patient Records
        </Typography>
        <Typography className="vp-subtitle">
          Search a patient by ID, name or Aadhaar number.
        </Typography>
      </div>

      <div className="vp-card vp-search-card">
        <TextField
          className="vp-search"
          label="Search by Patient ID, Name or Aadhaar"
          variant="outlined"
          fullWidth
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={handleSearch} aria-label="Search">
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </div>

      {loading ? (
        <Box display="flex" justifyContent="center" my={5}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} className="vp-card vp-table-wrap">
          <Table size={isMobile ? "small" : "medium" } className="vp-table">
          <TableHead>
  <TableRow>
    <TableCell>Sr. No.</TableCell>
    <TableCell>Patient ID</TableCell>
    
    <TableCell>Name</TableCell>
    {!isMobile && <TableCell>DOB</TableCell>}
    {!isMobile && <TableCell>Gender</TableCell>}
    {!isMobile && <TableCell>Contact</TableCell>}
    <TableCell>Status</TableCell>
    <TableCell>More</TableCell>
  </TableRow>
</TableHead>

            <TableBody>
              {rowsToRender.map((p, i) => renderTableRow(p, i))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ToastContainer position="top-right" autoClose={3000} />
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ className: "vp-dialog" }}
      >
  <DialogTitle className="vp-dialog-title">Patient Details</DialogTitle>
  <DialogContent dividers>
    {selectedPatient && (
      <>
        <Typography><strong>Full Name:</strong> {selectedPatient.fullName}</Typography>
        <Typography><strong>DOB:</strong> {new Date(selectedPatient.dob).toLocaleDateString()}</Typography>
        <Typography><strong>Gender:</strong> {selectedPatient.gender}</Typography>
        <Typography><strong>Email:</strong> {selectedPatient.email}</Typography>
        <Typography><strong>Contact Number:</strong> {selectedPatient.contactNumber}</Typography>
       <Typography><strong>Aadhaar Number:</strong> {selectedPatient.aadhaarNumber}</Typography>

        <Typography><strong>Address:</strong> {selectedPatient.address}</Typography>
 <Typography mt={2} className="vp-section-title">
  <strong>Visit History:</strong>
</Typography>

{selectedPatient.visits?.length > 0 ? (

  selectedPatient.visits.map((visit, index) => (

    <Box
      key={visit._id}
      className="vp-visit-card"
    >

      <Typography>
        <strong>Visit #{index + 1}</strong>
      </Typography>

      <Typography>
        <strong>Visit Type:</strong>{" "}
        {visit.visitType}
      </Typography>

      <Typography>
        <strong>Doctor:</strong>{" "}
        {visit.assignedDoctorId?.userId?.name || "N/A"}
      </Typography>

      <Typography>
        <strong>Billing Type:</strong>{" "}
        {visit.billingType}
      </Typography>

      <Typography>
        <strong>Payment:</strong>{" "}
        ₹ {visit.payment?.amount || 0}
      </Typography>

      <Typography>
        <strong>Payment Status:</strong>{" "}
        {visit.payment?.isPaid
          ? "Paid"
          : "Pending"}
      </Typography>

      <Typography>
        <strong>Status:</strong>{" "}
        {visit.status}
      </Typography>

      <Typography>
        <strong>Visit Date:</strong>{" "}
        {new Date(visit.createdAt).toLocaleString()}
      </Typography>

    </Box>

  ))

) : (
  <Typography>No visit found</Typography>
)}
        <Typography mt={2} className="vp-section-title"><strong>Relatives:</strong></Typography>
        {selectedPatient.relatives?.length ? (
          <ul>
            {selectedPatient.relatives.map((r, i) => (
              <li key={i}>
                {r.name} ({r.relationship}) - {r.contactNumber}
              </li>
            ))}
          </ul>
        ) : (
          <Typography>No relatives listed.</Typography>
        )}
      </>
    )}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setDialogOpen(false)} color="primary" className="vp-close-btn">
      Close
    </Button>
  </DialogActions>
</Dialog>

    </Container>
  );
};

export default ViewPatient;
