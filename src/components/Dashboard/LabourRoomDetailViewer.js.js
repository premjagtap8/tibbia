import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { toast, ToastContainer } from 'react-toastify';
import { useParams } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import './LabourRoomDetailViewer.css';

const LabourRoomDetailViewer = () => {
  const { procedureScheduleId } = useParams();
  const [labourDetailsList, setLabourDetailsList] = useState([]);
  const [patientsMap, setPatientsMap] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const token = localStorage.getItem('jwt');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const patientRes = await axios.get(`${BASE_URL}/api/receptionist/patients`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const patients = patientRes.data.patients;
        const patientMapObj = {};
        patients.forEach(p => {
          patientMapObj[p._id] = p.fullName;
        });
        setPatientsMap(patientMapObj);

        let details = [];
        await Promise.all(
          patients.map(async (p) => {
            try {
              const scheduleRes = await axios.get(`${BASE_URL}/api/procedures/schedules/${p._id}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              const labourProcedures = scheduleRes.data.procedures?.filter(proc => proc.procedureType === 'Labour Room');
              await Promise.all(
                labourProcedures.map(async (lp) => {
                  try {
                    const detailRes = await axios.get(`${BASE_URL}/api/procedures/labour-details/${lp._id}`, {
                      headers: { Authorization: `Bearer ${token}` }
                    });
                    if (detailRes.data.detail) {
                      details.push(detailRes.data.detail);
                    }
                  } catch (err) {
                    // Skip if detail missing
                  }
                })
              );
            } catch {
              // Skip this patient
            }
          })
        );
        setLabourDetailsList(details);
      } catch (err) {
        console.error('Error fetching Labour Room records:', err);
        toast.error('Failed to load Labour Room records');
      }
    };

    fetchAll();
  }, [token]);

  const filteredList = labourDetailsList.filter(d => {
    const name = patientsMap[d.patientId?._id || d.patientId] || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="lv-page">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="lv-header">
        <div>
          <h2 className="lv-title">Labour Room Records</h2>
          <p className="lv-subtitle">Search records and open a row to see the full details</p>
        </div>
        <span className="lv-count">{filteredList.length} records</span>
      </div>

      <input
        type="text"
        className="lv-search"
        placeholder="Search by patient name..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      {filteredList.length === 0 ? (
        <p className="lv-empty-card">No records found.</p>
      ) : (
        <TableContainer component={Paper} className="lv-card" elevation={0}>
          <Table className="lv-table">
            <TableHead>
              <TableRow>
                <TableCell className="lv-th">👤 Patient</TableCell>
                <TableCell className="lv-th lv-th-action">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredList.map((d, index) => (
                <TableRow key={index} className="lv-row">
                  <TableCell className="lv-td lv-patient">
                    {patientsMap[d.patientId?._id || d.patientId] || 'Unknown'}
                  </TableCell>
                  <TableCell className="lv-td lv-td-action">
                    <IconButton
                      className="lv-expand-btn"
                      onClick={() => { setSelectedDetail(d); setDialogOpen(true); }}
                      aria-label="View labour room details"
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

      {/* Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ className: 'lv-dialog-paper' }}
      >
        <DialogTitle className="lv-dialog-title">👶 Labour Room Detail</DialogTitle>
        <DialogContent dividers className="lv-dialog-content">
          {selectedDetail && (
            <>
              <p className="lv-detail"><strong>Patient:</strong> {patientsMap[selectedDetail.patientId?._id || selectedDetail.patientId]}</p>
              <p className="lv-detail"><strong>Baby Name:</strong> {selectedDetail.babyName || 'N/A'}</p>
              <p className="lv-detail"><strong>Gender:</strong> {selectedDetail.gender}</p>
              <p className="lv-detail"><strong>Date of Birth:</strong> {new Date(selectedDetail.dobBaby).toLocaleDateString()}</p>
              <p className="lv-detail"><strong>Time of Birth:</strong> {selectedDetail.timeOfBirth}</p>
              <p className="lv-detail"><strong>Weight:</strong> {selectedDetail.weight || 'N/A'}</p>
              <p className="lv-detail"><strong>Delivery Type:</strong> {selectedDetail.deliveryType}</p>
              <p className="lv-detail"><strong>Captured By:</strong> {selectedDetail.capturedByUserId?.name} ({selectedDetail.capturedByUserId?.role})</p>
            </>
          )}
        </DialogContent>
        <DialogActions className="lv-dialog-actions">
          <Button
            onClick={() => setDialogOpen(false)}
            variant="contained"
            color="primary"
            className="lv-btn-close"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default LabourRoomDetailViewer;