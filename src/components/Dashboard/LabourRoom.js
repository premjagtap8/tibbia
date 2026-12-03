import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import EditIcon from '@mui/icons-material/Edit';
import { IconButton } from '@mui/material';
import './LabourRoom.css';

const LabourRoom = () => {
  const [labourProcedures, setLabourProcedures] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedProcedure, setSelectedProcedure] = useState(null);
  const [form, setForm] = useState({
    babyName: '', gender: '', dobBaby: '', timeOfBirth: '',
    weight: '', deliveryType: ''
  });
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const token = localStorage.getItem('jwt');
  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : {};

  //︁1. Fetch patients and their labour room schedules
  useEffect(() => {
    const fetchAllLabourProcedures = async () => {

      try {
        const patientRes = await axios.get(`${BASE_URL}/api/receptionist/patients`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const pts = patientRes.data.patients;
        setPatients(pts);


        let allLabour = [];
        await Promise.all(pts.map(async p => {
          const sched = await axios.get(`${BASE_URL}/api/procedures/schedules/${p._id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          const labourOnly = (sched.data.procedures || [])
            .filter(proc => proc.procedureType === 'Labour Room');

          // 🔑 check if labour details already exist
          for (let proc of labourOnly) {
            try {
              const detailRes = await axios.get(
                `${BASE_URL}/api/procedures/labour-details/${proc._id}`,
                { headers: { Authorization: `Bearer ${token}` } }
              );
              if (!detailRes.data.detail) {
                proc.patientObj = p;
                allLabour.push(proc);
              }
            } catch {
              // if endpoint fails or no detail, still include
              proc.patientObj = p;
              allLabour.push(proc);
            }
          }
        }));
        setLabourProcedures(allLabour);

      } catch (err) {
        toast.error('Failed to fetch Labour Room procedures');
      }
    };
    fetchAllLabourProcedures();
  }, [token]);

  //︁2. Load existing details once “selectedProcedure” is set
  useEffect(() => {
    const fetchDetail = async () => {
      if (!selectedProcedure) return;
      try {
        const res = await axios.get(`${BASE_URL}/api/procedures/labour-details/${selectedProcedure._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.detail) setForm(res.data.detail);
        else setForm({ babyName: '', gender: '', dobBaby: '', timeOfBirth: '', weight: '', deliveryType: '' });
      } catch {
        setForm({ babyName: '', gender: '', dobBaby: '', timeOfBirth: '', weight: '', deliveryType: '' });
      }
    };
    fetchDetail();
  }, [selectedProcedure, token]);

  //︁3. Form input handler
  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  //︁4. Save labour room form
  const handleSubmit = async e => {
    e.preventDefault();
    if (!selectedProcedure) return;
    const payload = {
      ...form,
      procedureScheduleId: selectedProcedure._id,
      patientId: selectedProcedure.patientObj?._id,
      capturedByUserId: user.userId
    };
    try {
      await axios.post(`${BASE_URL}/api/procedures/labour-details`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Labour room details saved!');
      setLabourProcedures(prev => prev.filter(p => p._id !== selectedProcedure._id));
      setSelectedProcedure(null);
      setForm({ babyName: '', gender: '', dobBaby: '', timeOfBirth: '', weight: '', deliveryType: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save details');
    }
  };

  return (
    <div className="lr-page">
      <div className="lr-header">
        <div>
          <h2 className="lr-title">Labour Room Scheduled Patients</h2>
          <p className="lr-subtitle">Use the edit icon to record the delivery details</p>
        </div>
        <span className="lr-count">{labourProcedures.length} scheduled</span>
      </div>

      <div className="lr-card">
        <div className="lr-table-wrap">
          <table className="lr-table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Patient</th>
                <th>Scheduled Date</th>
                <th className="lr-th-action">Actions</th>
              </tr>
            </thead>

            <tbody>
              {labourProcedures.length === 0 ? (
                <tr>
                  <td className="lr-empty" colSpan="4">
                    No Labour Room schedules.
                  </td>
                </tr>
              ) : labourProcedures.map((p, idx) => (
                <tr key={p._id}>
                  <td data-label="Sr. No.">
                    {idx + 1}
                  </td>
                  <td data-label="Patient" className="lr-patient">
                    {patients.find(pt => pt._id === p.patientId)?.fullName || p.patientId}
                  </td>
                  <td data-label="Scheduled Date">
                    {new Date(p.scheduledDateTime).toLocaleString()}
                  </td>
                  <td data-label="Actions" className="lr-td-action">
                    <IconButton
                      className="lr-edit-btn"
                      onClick={() => setSelectedProcedure(p)}
                      color="primary"
                      aria-label="Edit labour room details"
                      title="Edit details"
                    >
                      <EditIcon />
                    </IconButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProcedure && (
        <div className="lr-overlay">
          <div className="lr-modal">
            <div className="lr-modal-head">
              <h3 className="lr-modal-title">
                Labour Room Details – {patients.find(pt => pt._id === selectedProcedure.patientId)?.fullName}
              </h3>
            </div>

            <form className="lr-form" onSubmit={handleSubmit}>
              <div className="lr-field">
                <label className="lr-label" htmlFor="lr-babyName">Baby Name</label>
                <input
                  id="lr-babyName"
                  className="lr-control"
                  name="babyName"
                  value={form.babyName}
                  onChange={handleChange}
                  placeholder="Baby Name"
                  required
                />
              </div>

              <div className="lr-field">
                <label className="lr-label" htmlFor="lr-gender">Gender</label>
                <select
                  id="lr-gender"
                  className="lr-control"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="lr-row">
                <div className="lr-field">
                  <label className="lr-label" htmlFor="lr-dobBaby">Date of Birth</label>
                  <input
                    id="lr-dobBaby"
                    className="lr-control"
                    type="date"
                    name="dobBaby"
                    value={form.dobBaby}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="lr-field">
                  <label className="lr-label" htmlFor="lr-timeOfBirth">Time of Birth</label>
                  <input
                    id="lr-timeOfBirth"
                    className="lr-control"
                    type="time"
                    name="timeOfBirth"
                    value={form.timeOfBirth}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="lr-field">
                <label className="lr-label" htmlFor="lr-weight">Weight</label>
                <input
                  id="lr-weight"
                  className="lr-control"
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  placeholder="Weight (e.g. 2.8 kg)"
                />
              </div>

              <div className="lr-field">
                <label className="lr-label" htmlFor="lr-deliveryType">Delivery Type</label>
                <select
                  id="lr-deliveryType"
                  className="lr-control"
                  name="deliveryType"
                  value={form.deliveryType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Delivery Type</option>
                  <option value="Normal">Normal</option>
                  <option value="C-section">C-section</option>
                </select>
              </div>

              <div className="lr-actions">
                <button
                  type="button"
                  className="lr-btn lr-btn-cancel"
                  onClick={() => setSelectedProcedure(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="lr-btn lr-btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default LabourRoom;