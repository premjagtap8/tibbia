import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './ViewAntesiaRecord.css';

const ViewAnesthesiaRecord = () => {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const BASE_URL = process.env.REACT_APP_BASE_URL;

  // ✅ FETCH ONLY ANESTHESIA RECORDS (NO PROCEDURE LINK)
  const fetchAllAnesthesiaRecords = async () => {
    const token = localStorage.getItem('jwt');

    try {
      const res = await axios.get(
        `${BASE_URL}/api/procedures/anesthesia-records`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      console.log("API DATA:", res.data.records); // debug

      setRecords(res.data.records || []);
      setFilteredRecords(res.data.records || []);

    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAnesthesiaRecords();
  }, []);

  // ✅ SEARCH FILTER
  useEffect(() => {
    const lower = searchTerm.toLowerCase();

    const filtered = records.filter(record =>
      record?.patientId?.fullName?.toLowerCase().includes(lower)
    );

    setFilteredRecords(filtered);
  }, [searchTerm, records]);

  const handleOpenDialog = (record) => {
    setSelectedRecord(record);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedRecord(null);
  };

  if (loading) {
    return <div className="vr-page"><div className="vr-center-text">Loading...</div></div>;
  }

  return (
    <div className="vr-page">
      <div className="vr-header">
        <div>
          <h2 className="vr-title">Anesthesia Records</h2>
          <p className="vr-subtitle">Search records and open a row to see the full details</p>
        </div>
        <span className="vr-count">{filteredRecords.length} records</span>
      </div>

      {/* 🔍 Search */}
      <input
        type="text"
        className="vr-search"
        placeholder="Search by patient name..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
      />

      {filteredRecords.length === 0 ? (
        <div className="vr-center-text vr-empty-card">No records found.</div>
      ) : (
        <TableContainer component={Paper} className="vr-card" elevation={0}>
          <Table className="vr-table">
            <TableHead>
              <TableRow>
                <TableCell className="vr-th"><strong>👤 Patient Name</strong></TableCell>
                <TableCell className="vr-th"><strong>Procedure Type</strong></TableCell>
                <TableCell className="vr-th vr-th-action"><strong>Details</strong></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredRecords.map((record) => (
                <TableRow key={record._id} className="vr-row">
                  <TableCell className="vr-td vr-patient">
                    {record.patientId?.fullName || 'Unknown'}
                  </TableCell>

                  <TableCell className="vr-td">
                    {record.procedureType || 'N/A'}
                  </TableCell>

                  <TableCell className="vr-td vr-td-action">
                    <IconButton
                      className="vr-expand-btn"
                      onClick={() => handleOpenDialog(record)}
                      aria-label="View record details"
                      title="View details"
                    >
                      <ExpandMoreIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>

          </Table>
        </TableContainer>
      )}

      {/* ✅ DETAILS DIALOG */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{ className: 'vr-dialog-paper' }}
      >
        <DialogTitle className="vr-dialog-title">📝 Anesthesia Record Details</DialogTitle>

        <DialogContent dividers className="vr-dialog-content">
          {selectedRecord && (
            <>
              <p className="vr-detail">
                <strong>👤 Patient:</strong>{" "}
                {selectedRecord.patientId?.fullName || 'Unknown'}
              </p>

              <p className="vr-detail">
                <strong>🏥 Procedure Type:</strong>{" "}
                {selectedRecord.procedureType || 'N/A'}
              </p>

              <p className="vr-detail">
                <strong>👨‍⚕️ Anesthetist:</strong>{" "}
                {selectedRecord.anestheticId?.userId?.name || 'N/A'}
              </p>

              <p className="vr-detail">
                <strong>💉 Anesthesia:</strong>{" "}
                {selectedRecord.anesthesiaName || 'N/A'} (
                {selectedRecord.anesthesiaType || 'N/A'})
              </p>

              <p className="vr-detail">
                <strong>⏱️ Induce Time:</strong>{" "}
                {selectedRecord.induceTime
                  ? new Date(selectedRecord.induceTime).toLocaleString()
                  : 'N/A'}
              </p>

              <p className="vr-detail">
                <strong>✅ End Time:</strong>{" "}
                {selectedRecord.endTime
                  ? new Date(selectedRecord.endTime).toLocaleString()
                  : 'N/A'}
              </p>

              <p className="vr-detail">
                <strong>💊 Medicines Used:</strong>{" "}
                {selectedRecord.medicinesUsedText || 'N/A'}
              </p>
            </>
          )}
        </DialogContent>

        <DialogActions className="vr-dialog-actions">
          <Button
            onClick={handleCloseDialog}
            variant="contained"
            className="vr-btn-close"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <ToastContainer />
    </div>
  );
};

export default ViewAnesthesiaRecord;