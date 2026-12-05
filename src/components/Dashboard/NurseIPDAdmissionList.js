import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import {
  FaBed,
  FaChevronDown,
  FaChevronUp,
  FaHospital,
  FaClipboardList,
  FaUserMd,
  FaPlus
} from 'react-icons/fa';

import './NurseIPDAddmission.css';

const NurseIPDAdmissionList = () => {
  const [patientsWithAdmissions, setPatientsWithAdmissions] = useState([]);
  const [expandedPatientId, setExpandedPatientId] = useState(null);
  const token = localStorage.getItem('jwt');
  const navigate = useNavigate();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const patientRes = await axios.get(`${BASE_URL}/api/receptionist/patients`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const allPatients = patientRes.data.patients || [];
        const admittedPatients = [];

        for (const patient of allPatients) {
          const ipdRes = await axios.get(
            `${BASE_URL}/api/ipd/admissions/${patient._id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          const admissions = ipdRes.data.admissions || [];
          const admittedAdmissions = admissions.filter(a => a.status === 'Admitted');

          if (admittedAdmissions.length > 0) {
            // Fetch procedure schedules for this patient
            const procedureRes = await axios.get(
              `${BASE_URL}/api/procedures/schedules/${patient._id}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            const procedures = procedureRes.data.procedures || [];

            // Check if there's at least one non-completed procedure
            const hasNonCompletedProcedure = procedures.some(
              (p) => p.status !== 'Completed'
            );

            if (hasNonCompletedProcedure) {
              admittedPatients.push({
                patient,
                admissions: admittedAdmissions,
              });
            }
          }
        }

        setPatientsWithAdmissions(admittedPatients);
      } catch (err) {
        console.error("Error fetching data", err);
        toast.error("Failed to load admitted patients");
      }
    };

    fetchData();
  }, [token, BASE_URL]);

  const handleToggle = (patientId) => {
    setExpandedPatientId(prev => (prev === patientId ? null : patientId));
  };

  const handleDailyReport = (admission) => {
    navigate('/nurse-dashboard/DailyReports', {
      state: {
        ipdAdmissionId: admission._id,
        patientId: admission.patientId,
      },
    });
  };

  return (
    <div className="nipd-page">
      <ToastContainer />

      <div className="nipd-header">
        <div className="nipd-header-icon" aria-hidden="true">
          <FaUserMd />
        </div>
        <div className="nipd-header-text">
          <h2>IPD Admitted Patients</h2>
          <p>Patients currently admitted with procedures still pending</p>
        </div>
        <span
          className="nipd-count"
          aria-label={`${patientsWithAdmissions.length} admitted patients`}
        >
          {patientsWithAdmissions.length}
        </span>
      </div>

      {patientsWithAdmissions.length === 0 ? (
        <div className="nipd-empty">
          <FaBed aria-hidden="true" />
          <p>No admitted patients found.</p>
        </div>
      ) : (
        patientsWithAdmissions.map(({ patient, admissions }) => {
          const isOpen = expandedPatientId === patient._id;
          const bodyId = `nipd-body-${patient._id}`; // links the button to the panel it controls

          return (
            <div
              key={patient._id}
              className={`nipd-card ${isOpen ? 'nipd-card-open' : ''}`}
            >
              <button
                type="button"
                className="nipd-card-head"
                onClick={() => handleToggle(patient._id)}
                aria-expanded={isOpen}
                aria-controls={bodyId}
              >
                <span className="nipd-patient">
                  <span className="nipd-patient-avatar" aria-hidden="true">
                    <FaUserMd />
                  </span>
                  <span className="nipd-patient-name" title={patient.fullName}>
                    {patient.fullName}
                  </span>
                </span>
                <span className="nipd-chevron" aria-hidden="true">
                  {isOpen ? <FaChevronUp /> : <FaChevronDown />}
                </span>
              </button>

              {isOpen && (
                <div className="nipd-card-body" id={bodyId}>
                  <h4 className="nipd-subtitle">
                    <FaClipboardList aria-hidden="true" />
                    Admissions for {patient.fullName}
                  </h4>

                  {admissions.map(adm => (
                    <div key={adm._id} className="nipd-admission">
                      <div className="nipd-detail-grid">
                        <p className="nipd-detail">
                          <FaHospital aria-hidden="true" />
                          <strong>Ward:</strong> {adm.wardId?.name}
                        </p>
                        <p className="nipd-detail">
                          <FaBed aria-hidden="true" />
                          <strong>Bed:</strong> {adm.bedNumber}
                        </p>
                        <p className="nipd-detail">
                          <strong>Status:</strong>
                          <span className="nipd-status">{adm.status}</span>
                        </p>
                      </div>

                      <div className="nipd-actions">
                        <button
                          type="button"
                          className="nipd-btn"
                          onClick={() => handleDailyReport(adm)}
                        >
                          <FaPlus aria-hidden="true" /> Daily Report
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default NurseIPDAdmissionList;