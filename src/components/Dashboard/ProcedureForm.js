import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import './ProcedureForm.css';

const ProcedureForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { patientId: initialPatientId, ipdAdmissionId: initialAdmissionId } = location.state || {};
  const [patients, setPatients] = useState([]);
  const [ipdAdmissions, setIpdAdmissions] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [labourRooms, setLabourRooms] = useState([]);
  const [formData, setFormData] = useState({
    patientId: initialPatientId || '',
    ipdAdmissionId: initialAdmissionId || '',
    procedureType: '',
    roomId: '',
    labourRoomId: "",
    scheduledDateTime: '',
    procedureId: '',
    surgeonId: '',
    assistantIds: [],
    anestheticId: ''
  });

  const fetchInitialData = async () => {
    const token = localStorage.getItem('jwt');
    try {
      const [
        patientRes,
        procedureRes,
        doctorRes,
        roomRes,
        lrRes
      ] = await Promise.all([
        axios.get(`${BASE_URL}/api/receptionist/patients`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${BASE_URL}/api/receptionist/procedures`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${BASE_URL}/api/receptionist/doctors`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${BASE_URL}/api/receptionist/operation-theaters`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${BASE_URL}/api/receptionist/labour-rooms`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      const allPatients = patientRes.data.patients;

      // Fetch admissions for each patient and filter only admitted ones
      const admittedPatients = [];
      for (const patient of allPatients) {
        const res = await axios.get(`${BASE_URL}/api/ipd/admissions/${patient._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const admissions = res.data.admissions || [];
        if (admissions.some(adm => adm.status === 'Admitted')) {
          admittedPatients.push(patient);
        }
      }

      setPatients(admittedPatients);
      setProcedures(procedureRes.data.procedures);
      setDoctors(doctorRes.data.doctors);
      setRooms(roomRes.data.theaters);
      setLabourRooms(lrRes.data.labourRooms);
    } catch (error) {
      console.error("Error loading initial dropdown data:", error.response?.data || error.message);
      toast.error('Failed to load initial form data');
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (!formData.patientId) return;
    const token = localStorage.getItem('jwt');
    axios
      .get(`${BASE_URL}/api/ipd/admissions/${formData.patientId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setIpdAdmissions(res.data.admissions))
      .catch(() => toast.error('Failed to load admissions'));
  }, [formData.patientId]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMultiSelectChange = e => {
    const selectedOptions = Array.from(e.target.selectedOptions, opt => opt.value);
    setFormData(prev => ({ ...prev, assistantIds: selectedOptions }));
  };

  const handleSubmit = async e => {
    console.log("Submitting Procedure:", formData);

    e.preventDefault();
    const token = localStorage.getItem('jwt');
    try {
      const normalizedFormData = {
        ...formData,
        procedureType: formData.procedureType.trim().toLowerCase()
      };

      const res = await axios.post(
        `${BASE_URL}/api/procedures/schedules`,
        normalizedFormData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('Procedure scheduled successfully!');
      // const procedureScheduleId = res.data.procedure._id;

      // if (formData.procedureType === 'OT') {
      //   navigate(`/receptionist-dashboard/AnesthesiaForm/${procedureScheduleId}`);
      // }
      // else  if (formData.procedureType === 'Labour Room') {
      //   navigate(`/receptionist-dashboard/AnesthesiaForm/${procedureScheduleId}`);
      // }

    } catch (error) {
      toast.error(error.response?.data?.message || 'Scheduling failed');
    }
  };

  return (
    <div className="pf-page">
      <div className="pf-card">
        <div className="pf-card-head">
          <h2 className="pf-title">Schedule Procedure</h2>
          <p className="pf-subtitle">Select the patient, theatre and care team for the procedure</p>
        </div>

        <form className="pf-form" onSubmit={handleSubmit}>
          <div className="pf-field">
            <label className="pf-label" htmlFor="pf-patientId">Patient</label>
            <select id="pf-patientId" className="pf-control" name="patientId" value={formData.patientId} onChange={handleChange}>
              <option value="">Select Patient</option>
              {patients?.map(p => (
                <option key={p._id} value={p._id}>{p.fullName}</option>
              ))}
            </select>
          </div>

          {formData.patientId && (
            <div className="pf-field">
              <label className="pf-label" htmlFor="pf-ipdAdmissionId">Admission</label>
              <select id="pf-ipdAdmissionId" className="pf-control" name="ipdAdmissionId" value={formData.ipdAdmissionId} onChange={handleChange}>
                <option value="">Select Admission</option>
                {ipdAdmissions?.map(a => (
                  <option key={a._id} value={a._id}>
                    {a.wardId.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="pf-field">
            <label className="pf-label" htmlFor="pf-procedureType">Procedure Type</label>
            <select id="pf-procedureType" className="pf-control" name="procedureType" value={formData.procedureType} onChange={handleChange}>
              <option value="">Select Type</option>
              <option value="OT">OT</option>
              <option value="Labour Room">Labour Room</option>
            </select>
          </div>

          {formData.procedureType === 'OT' && (
            <div className="pf-field">
              <label className="pf-label" htmlFor="pf-roomId">Operation Theatre</label>
              <select id="pf-roomId" className="pf-control" name="roomId" value={formData.roomId} onChange={handleChange}>
                <option value="">Select Room</option>
                {rooms?.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
              </select>
            </div>
          )}

          {formData.procedureType === 'Labour Room' && (
            <div className="pf-field">
              <label className="pf-label" htmlFor="pf-labourRoomId">Labour Room</label>
              <select id="pf-labourRoomId" className="pf-control" name="labourRoomId" value={formData.labourRoomId} onChange={handleChange} required>
                <option value="">Select Labour Room</option>
                {labourRooms.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
              </select>
            </div>
          )}

          <div className="pf-field">
            <label className="pf-label" htmlFor="pf-procedureId">Procedure</label>
            <select id="pf-procedureId" className="pf-control" name="procedureId" value={formData.procedureId} onChange={handleChange}>
              <option value="">Select Procedure</option>
              {procedures?.map(pr => <option key={pr._id} value={pr._id}>{pr.name}</option>)}
            </select>
          </div>

          <div className="pf-field">
            <label className="pf-label" htmlFor="pf-surgeonId">Surgeon</label>
            <select id="pf-surgeonId" className="pf-control" name="surgeonId" value={formData.surgeonId} onChange={handleChange}>
              <option value="">Select Surgeon</option>
              {doctors?.map(d => <option key={d._id} value={d._id}>{d.userId?.name}</option>)}
            </select>
          </div>

          {/* <select multiple name="assistantIds" value={formData.assistantIds} onChange={handleMultiSelectChange}>
            {doctors?.map(d => <option key={d._id} value={d._id}>{d.userId.name}</option>)}
          </select> */}

          <div className="pf-field">
            <label className="pf-label" htmlFor="pf-anestheticId">Anesthetist</label>
            <select id="pf-anestheticId" className="pf-control" name="anestheticId" value={formData.anestheticId} onChange={handleChange}>
              <option value="">Select Anesthetist</option>
              {doctors?.map(d => <option key={d._id} value={d._id}>{d.userId?.name}</option>)}
            </select>
          </div>

          <div className="pf-field pf-field-full">
            <label className="pf-label" htmlFor="pf-scheduledDateTime">Scheduled Date &amp; Time</label>
            <input
              id="pf-scheduledDateTime"
              className="pf-control"
              type="datetime-local"
              name="scheduledDateTime"
              value={formData.scheduledDateTime}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="pf-submit">Schedule Procedure</button>
        </form>
      </div>

      <ToastContainer />
    </div>
  );
};

export default ProcedureForm;