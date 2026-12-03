import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './ViewBill.css';

// Picks a badge colour for the payment status (display only)
const statusClass = (status) => {
  const value = String(status || '').trim().toLowerCase();
  if (value === 'paid') return 'vb-badge-success';
  if (value === 'unpaid') return 'vb-badge-danger';
  if (value.includes('pending') || value.includes('partial')) return 'vb-badge-warning';
  return 'vb-badge-neutral';
};

function ViewBill() {
  const [patientId, setPatientId] = useState('');
  const [billId, setBillId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [patients, setPatients] = useState([]);

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const token = localStorage.getItem('jwt');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await axios.get(
          `${BASE_URL}/api/receptionist/patients`,
          { headers }
        );

        setPatients(res.data.patients || []);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load patients");
      }
    };

    fetchPatients();
  }, []);

  //  useEffect(() => {
  //    const token = localStorage.getItem('jwt');
  //
  //    const fetchAdmittedPatients = async () => {
  //      try {
  //        const patientRes = await axios.get(`${BASE_URL}/api/receptionist/patients`, {
  //          headers: { Authorization: `Bearer ${token}` }
  //        });
  //
  //        const allPatients = patientRes.data.patients;
  //        const admittedPatients = [];
  //
  //        for (const patient of allPatients) {
  //          const res = await axios.get(`${BASE_URL}/api/ipd/admissions/${patient._id}`, {
  //            headers: { Authorization: `Bearer ${token}` }
  //          });
  //
  //          const admissions = res.data.admissions || [];
  //          if (admissions.some(adm => adm.status === 'Admitted')) {
  //            admittedPatients.push(patient);
  //          }
  //        }
  //
  //        setPatients(admittedPatients);
  //      } catch (error) {
  //        toast.error('Failed to load admitted patients');
  //      }
  //    };
  //
  //    fetchAdmittedPatients();
  //  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    try {
      let res;
      if (billId) {
        res = await axios.get(`${BASE_URL}/api/billing/bills/${billId}`, { headers });
        setResult({ type: 'single', data: res.data.bill });
      } else if (patientId) {
        res = await axios.get(`${BASE_URL}/api/billing/bills/patient/${patientId}`, { headers });
        setResult({ type: 'list', data: res.data.bills });
      } else {
        setError('Enter either a Bill ID or Patient ID');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching data');
    }
  };

  return (
    <div className="vb-page">
      <div className="vb-header">
        <h2>Lookup Bill or Bills by Patient</h2>
        <p>Select a patient to view their billing records.</p>
      </div>

      <form onSubmit={handleSubmit} className="vb-card vb-form">
        {/* <input
          type="text"
          className="vb-control"
          value={billId}
          onChange={(e) => setBillId(e.target.value.toUpperCase())}
          placeholder="Enter Bill ID"
        /> */}

        <div className="vb-field">
          <label htmlFor="vb-patient">Patient</label>
          <select
            id="vb-patient"
            className="vb-control"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
          >
            <option value="">Select Patient</option>
            {patients.map(p => (
              <option key={p._id} value={p._id}>{p.fullName}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="vb-button">
          Fetch
        </button>
      </form>

      {error && <p className="vb-error" role="alert">{error}</p>}

      {result && result.type === 'single' && (
        <div className="vb-card vb-results">
          <h3 className="vb-section-title">Bill Details (Raw):</h3>
          <pre className="vb-raw">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}

      {result && result.type === 'list' && (
        <div className="vb-results">
          <h3 className="vb-section-title">All Bills for Patient:</h3>

          {result.data.length === 0 ? (
            <p className="vb-card vb-empty">No bills found for this patient.</p>
          ) : result.data.map(b => (
            <article key={b._id} className="vb-card vb-bill">
              <div className="vb-summary">
                <p>
                  <strong>Bill ID:</strong>
                  <span className="vb-bill-id">{b.billId}</span>
                </p>
                <p>
                  <strong>Date:</strong>
                  <span>{new Date(b.bill_date).toLocaleString()}</span>
                </p>
                <p>
                  <strong>Total:</strong>
                  <span className="vb-amount">₹{b.total_amount}</span>
                </p>
                <p>
                  <strong>Status:</strong>
                  <span className={`vb-badge ${statusClass(b.payment_status)}`}>
                    {b.payment_status}
                  </span>
                </p>
                <p>
                  <strong>Patient Type:</strong>
                  <span className={`vb-badge ${b.ipd_admission_id_ref ? 'vb-badge-danger' : 'vb-badge-success'}`}>
                    {b.ipd_admission_id_ref ? "IPD" : "OPD"}
                  </span>
                </p>
              </div>

              <h4 className="vb-table-title">Charges Summary</h4>
              <div className="vb-table-wrap">
                <table className="vb-table">
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Description</th>
                      <th scope="col">Type</th>
                      <th scope="col" className="vb-num">Qty</th>
                      <th scope="col" className="vb-num">Unit Price</th>
                      <th scope="col" className="vb-num">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {b.items?.map((item, idx) => (
                      <tr key={idx}>
                        <td data-label="#">{idx + 1}</td>
                        <td data-label="Description">{item.description || '—'}</td>
                        <td data-label="Type">{item.item_type || '—'}</td>
                        <td data-label="Qty" className="vb-num">{item.quantity}</td>
                        <td data-label="Unit Price" className="vb-num">₹{item.unit_price}</td>
                        <td data-label="Subtotal" className="vb-num">₹{(item.quantity * item.unit_price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="5" className="vb-num">Total:</td>
                      <td className="vb-num">
                        ₹{b.items?.reduce((sum, i) => sum + i.quantity * i.unit_price, 0).toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ViewBill;