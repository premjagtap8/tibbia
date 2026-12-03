import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, IconButton
} from '@mui/material';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import './DischargePatient.css';

const DischargePatient = () => {
  const [admissions, setAdmissions] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedAdmissionId, setSelectedAdmissionId] = useState(null);
  const [dischargeDate, setDischargeDate] = useState('');
  const token = localStorage.getItem('jwt');
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const fetchAdmittedPatients = async () => {
    try {
      const patientRes = await axios.get(`${BASE_URL}/api/receptionist/patients`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const admittedAdmissions = [];

      for (const patient of patientRes.data.patients) {
        const res = await axios.get(`${BASE_URL}/api/ipd/admissions/${patient._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const admissions = res.data.admissions || [];
        const admitted = admissions.filter(adm => adm.status === 'Admitted');
        admittedAdmissions.push(...admitted);
      }

      setAdmissions(admittedAdmissions);
    } catch (err) {
      toast.error('Failed to fetch admitted patients');
    }
  };

  const handleDischarge = async () => {
    try {
      await axios.put(`${BASE_URL}/api/ipd/admissions/${selectedAdmissionId}/discharge`, { dischargeDate }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Patient discharged');
      setAdmissions(prev => prev.filter(adm => adm._id !== selectedAdmissionId));
      setOpenDialog(false);
    } catch (err) {
      toast.error('Unpaid bills');
    }
  };

  const handleOpenDialog = (id) => {
    setSelectedAdmissionId(id);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedAdmissionId(null);
  };

  useEffect(() => {
    fetchAdmittedPatients();
  }, []);

  return (
    <div className="dp-page">
      <div className="dp-header">
        <div>
          <h2 className="dp-title">Currently Admitted Patients</h2>
          <p className="dp-subtitle">Select the discharge icon to discharge a patient</p>
        </div>
        <span className="dp-count">{admissions.length} admitted</span>
      </div>

      <div className="dp-card">
        <div className="dp-table-wrap">
          <table className="dp-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Ward</th>
                <th>Bed</th>
                <th>Admitted On</th>
                {/* <th>Expected Discharge</th> */}
                <th className="dp-th-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {admissions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="dp-empty">No admitted patients</td>
                </tr>
              ) : (
                admissions.map(adm => (
                  <tr key={adm._id}>
                    <td data-label="Patient" className="dp-patient">{adm.patientId?.fullName || 'N/A'}</td>
                    <td data-label="Ward">{adm.wardId?.name || 'N/A'}</td>
                    <td data-label="Bed">
                      <span className="dp-bed">{adm.bedNumber}</span>
                    </td>
                    <td data-label="Admitted On">{new Date(adm.createdAt).toLocaleString()}</td>
                    {/* <td>{new Date(adm.expectedDischargeDate).toLocaleDateString()}</td> */}
                    <td data-label="Action" className="dp-td-action">
                      <IconButton
                        className="dp-discharge-btn"
                        onClick={() => handleOpenDialog(adm._id)}
                        color="primary"
                        aria-label="Discharge patient"
                        title="Discharge patient"
                      >
                        <ExitToAppIcon />
                      </IconButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        PaperProps={{ className: 'dp-dialog-paper' }}
      >
        <DialogTitle className="dp-dialog-title">Confirm Discharge</DialogTitle>
        <DialogContent className="dp-dialog-content">
          <p className="dp-dialog-text">Are you sure you want to discharge this patient?</p>

          <label className="dp-label" htmlFor="dp-discharge-date">Discharge date</label>
          <input
            id="dp-discharge-date"
            type="date"
            className="dp-date-input"
            value={dischargeDate}
            onChange={(e) => setDischargeDate(e.target.value)}
          />
        </DialogContent>
        <DialogActions className="dp-dialog-actions">
          <Button
            onClick={handleCloseDialog}
            color="secondary"
            variant="outlined"
            className="dp-btn dp-btn-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={handleDischarge}
            color="primary"
            variant="contained"
            className="dp-btn dp-btn-primary"
          >
            Discharge
          </Button>
        </DialogActions>
      </Dialog>

      <ToastContainer />
    </div>
  );
};

export default DischargePatient;