import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Button,
  CircularProgress,
  Container,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './PatientVisitsViewer.css';

const PatientVisitsViewer = () => {
  const [patientId, setPatientId] = useState('');
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);
const BASE_URL = process.env.REACT_APP_BASE_URL;
  useEffect(() => {
    if (patientId.trim() === '') {
      setVisits([]);
    }
  }, [patientId]);

  const fetchVisits = async () => {
    if (!patientId.trim()) {
      toast.error('Please enter a Patient ID');
      return;
    }

    const token = localStorage.getItem('jwt');
    if (!token) {
      toast.error('Please login again');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/receptionist/visits/${patientId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setVisits(res.data.visits || []);
    } catch (err) {
      console.error('Fetch visits error:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch visits');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth={false} disableGutters className="patient-visits-page">
      <div className="pv-card">
      <Box className="pv-header">
        <Box>
          <Typography variant="h4" component="h2" className="pv-title">
            Search Patient Visits
          </Typography>
          <Typography component="p" className="pv-subtitle">
            Enter a patient ID to view their visit history
          </Typography>
        </Box>
        {visits.length > 0 && (
          <Typography component="span" className="pv-total">
            Total Visits: {visits.length}
          </Typography>
        )}
      </Box>

      <Box className="pv-search">
        <TextField
          fullWidth
          size="small"
          variant="outlined"
          label="Enter Patient ID"
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') fetchVisits();
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  className="pv-search-btn"
                  aria-label="Search visits"
                  onClick={fetchVisits}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={20} /> : <SearchIcon />}
                </IconButton>
              </InputAdornment>
            )
          }}
        />
      </Box>

      {visits.length > 0 ? (
        <Box>
          <TableContainer component={Paper} elevation={0} className="pv-table-wrapper">
            <Table className="pv-table">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Visit Type</strong></TableCell>
                  <TableCell><strong>Doctor</strong></TableCell>
                  <TableCell><strong>Referred By</strong></TableCell>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visits.map((visit) => (
                  <TableRow key={visit._id}>
                    <TableCell data-label="Visit Type">{visit.visitType}</TableCell>
                    <TableCell data-label="Doctor">
                      {visit.assignedDoctorId?.fullName ||
                        visit.assignedDoctorId?.userId?.name ||
                        'N/A'}
                    </TableCell>
                    <TableCell data-label="Referred By">{visit.referredBy?.name || 'N/A'}</TableCell>
                    <TableCell data-label="Date">{new Date(visit.visitDate).toLocaleString()}</TableCell>
                    <TableCell data-label="Status">
                      <span className="pv-status">{visit.status}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ) : (
        !loading && (
          <Typography className="pv-empty">
            No visits found or no data available.
          </Typography>
        )
      )}
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </Container>
  );
};

export default PatientVisitsViewer;
