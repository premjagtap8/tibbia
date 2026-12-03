import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import './IPDAdmissionList.css';

const IPDAdmissionList = () => {
  const { patientId } = useParams();

  const navigate = useNavigate();
  const token = localStorage.getItem('jwt');
  const location = useLocation();
  const [patientName] = useState(location.state?.patientName || '');

  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(Boolean(patientId));
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  useEffect(() => {
    if (!patientId) return;

    async function fetchAdmissions() {
      setLoading(true);
      try {
        const res = await axios.get(
          `${BASE_URL}/api/ipd/admissions/${patientId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        console.log("Fetching admissions for:", patientId);
        setAdmissions(res.data.admissions || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load IPD admissions');
      } finally {
        setLoading(false);
      }
    }

    fetchAdmissions();
  }, [patientId, token, BASE_URL]);

  const handleCreateProcedure = (admissionId) => {
    navigate(`/receptionist-dashboard/ProcedureForm`, { state: { patientId, ipdAdmissionId: admissionId } });
  };

  return (
    <div className="ipdl-page">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="ipdl-card">
        <div className="ipdl-header">
          <h2 className="ipdl-title">IPD Admissions for Patient</h2>
          {patientName && (
            <p className="ipdl-patient">👤 Patient: {patientName}</p>
          )}
        </div>

        <div className="ipdl-body">
          {loading ? (
            <p className="ipdl-empty" role="status">Loading admissions...</p>
          ) : admissions.length === 0 ? (
            <p className="ipdl-empty">No admissions found for this patient.</p>
          ) : (
            <ul className="ipdl-list">
              {admissions.map((adm) => (
                <li key={adm._id} className="ipdl-item">
                  <dl className="ipdl-details">
                    <div className="ipdl-detail">
                      <dt>Ward</dt>
                      <dd>{adm.wardId?.name || '—'}</dd>
                    </div>
                    <div className="ipdl-detail">
                      <dt>Bed</dt>
                      <dd>{adm.bedNumber}</dd>
                    </div>
                    <div className="ipdl-detail">
                      <dt>Status</dt>
                      <dd>
                        <span className="ipdl-status" data-status={adm.status}>
                          {adm.status}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  {/* ✅ Only show button if status is NOT discharged */}
                  {adm.status !== 'Discharged' && (
                    <button
                      type="button"
                      className="ipdl-button"
                      onClick={() => handleCreateProcedure(adm._id)}
                    >
                      Create Procedure
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default IPDAdmissionList;