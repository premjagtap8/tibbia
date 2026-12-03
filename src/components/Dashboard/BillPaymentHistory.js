import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button
} from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import './BillPaymentHistory.css';

export default function BillPaymentHistory() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [bills, setBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const printRef = useRef(null);
  const token = localStorage.getItem('jwt');
  const headers = { Authorization: `Bearer ${token}` };
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const isMobile = useMediaQuery('(max-width:600px)');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const patientRes = await axios.get(`${BASE_URL}/api/receptionist/patients`, { headers });
        // const allPatients = patientRes.data.patients;
        // const admittedPatients = [];

        // for (const patient of allPatients) {
        //   const res = await axios.get(`${BASE_URL}/api/ipd/admissions/${patient._id}`, { headers });
        //   const admissions = res.data.admissions || [];
        //   if (admissions.some(adm => adm.status === 'Admitted')) {
        //     admittedPatients.push(patient);
        //   }
        // }

        setPatients(patientRes.data.patients || []);
      } catch {
        toast.error('Failed to load patients');
      }
    };

    fetchPatients();
  }, []);

  useEffect(() => {
    if (!selectedPatient) return setBills([]);
    axios.get(`${BASE_URL}/api/billing/bills/patient/${selectedPatient}`, { headers })
      .then(res => setBills(res.data.bills))
      .catch(() => setError('Could not load bills'));
  }, [selectedPatient]);

  const handleBillClick = async (bill) => {
    setSelectedBill(bill);
    try {
      const res = await axios.get(`${BASE_URL}/api/billing/payments/${bill._id}`, { headers });
      setPayments(res.data.payments);
    } catch {
      setError('Could not load payments');
    }
    setOpenDialog(true);
  };

  const handlePrint = () => {
    if (!printRef.current) return;
    const printContents = printRef.current.innerHTML;
    const newWindow = window.open('', '', 'width=900,height=700');
    newWindow.document.write(`
    <html>
      <head>
        <title>Bill & Payment History</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color: #243b36; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
          th { background-color: #e5f4ee; }
          h2, h3, h4 { margin-top: 1rem; }
          .bph-num { text-align: right; }
          .bph-type { display: inline-block; font-weight: bold; padding: 6px 12px; border: 1px solid #ccc; border-radius: 6px; }
          .bph-items { display: flex; flex-direction: column; gap: 8px; }
          .bph-item, .bph-payment { border: 1px solid #ccc; padding: 8px 12px; border-radius: 6px; break-inside: avoid; }
          .bph-payment { margin-bottom: 8px; }
          .bph-item-title { font-weight: bold; margin-bottom: 6px; }
          .bph-item-grid { display: grid; grid-template-columns: 120px 1fr; gap: 6px 8px; }
          .bph-total-card { display: flex; justify-content: space-between; font-weight: bold; padding: 8px 12px; border: 1px solid #ccc; border-radius: 6px; }
        </style>
      </head>
      <body>
        ${printContents}
      </body>
    </html>
  `);
    newWindow.document.close();
    newWindow.print();
  };

  return (
    <div className="bph-page">
      <div className="bph-header">
        <h2>Patient Bill & Payment History</h2>
        <p>Select a patient, then open a bill to see its charges and payments.</p>
      </div>

      <div className="bph-card">
        <div className="bph-field">
          <label htmlFor="bph-patient">Patient</label>
          <select
            id="bph-patient"
            className="bph-control"
            value={selectedPatient}
            onChange={e => setSelectedPatient(e.target.value)}
          >
            <option value="">-- Select --</option>
            {patients.map(p => (
              <option key={p._id} value={p._id}>{p.fullName}</option>
            ))}
          </select>
        </div>
      </div>

      {bills.length > 0 && (
        <div className="bph-card bph-bills">
          <h3 className="bph-section-title">All Bills:</h3>
          <ul className="bph-list">
            {bills.map(b => (
              <li key={b._id}>
                <Button
                  className={`bph-bill-btn ${selectedBill?._id === b._id ? 'bph-bill-btn-active' : ''}`}
                  onClick={() => handleBillClick(b)}
                  fullWidth
                >
                  {new Date(b.bill_date).toLocaleDateString()}
                  {" - "}
                  {b.ipd_admission_id_ref ? "🏥 IPD" : "🩺 OPD"}
                  {" "}
                  ({b.payment_status})
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Bill Details Dialog */}
      <Dialog
        className="bph-dialog"
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle className="bph-dialog-title">Bill Details</DialogTitle>
        <DialogContent className="bph-dialog-content" ref={printRef}>
          {selectedBill && (
            <>
              <p className={`bph-type ${selectedBill.ipd_admission_id_ref ? 'bph-type-ipd' : 'bph-type-opd'}`}>
                {selectedBill.ipd_admission_id_ref
                  ? "🏥 IPD Patient"
                  : "🩺 OPD Patient"}
              </p>

              <h4 className="bph-subtitle">Charges Summary</h4>

              {isMobile ? (
                // ---------- MOBILE: CARD VIEW ----------
                <div className="bph-items">
                  {(selectedBill.items || []).map((item, idx) => {
                    const qty = Number(item?.quantity || 0);
                    const unit = Number(item?.unit_price || 0);
                    const sub = qty * unit;

                    return (
                      <div key={idx} className="bph-item">
                        <div className="bph-item-title">Item #{idx + 1}</div>

                        <div className="bph-item-grid">
                          <div className="bph-muted">Description</div>
                          <div>{item?.description || '—'}</div>

                          <div className="bph-muted">Type</div>
                          <div>{item?.item_type || '—'}</div>

                          <div className="bph-muted">Qty</div>
                          <div>{qty}</div>

                          <div className="bph-muted">Unit Price</div>
                          <div>₹{unit.toFixed(2)}</div>

                          <div className="bph-muted">Subtotal</div>
                          <div className="bph-strong">₹{sub.toFixed(2)}</div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Total Card */}
                  <div className="bph-total-card">
                    <span>Total</span>
                    <span>
                      ₹
                      {(selectedBill.items || [])
                        .reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.unit_price || 0), 0)
                        .toFixed(2)}
                    </span>
                  </div>
                </div>
              ) : (
                // ---------- DESKTOP: TABLE VIEW ----------
                <div className="bph-table-wrap">
                  <table className="bph-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Description</th>
                        <th>Type</th>
                        <th className="bph-num">Qty</th>
                        <th className="bph-num">Unit Price</th>
                        <th className="bph-num">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedBill.items || []).map((item, idx) => {
                        const qty = Number(item?.quantity || 0);
                        const unit = Number(item?.unit_price || 0);
                        const sub = qty * unit;

                        return (
                          <tr key={idx}>
                            <td>{idx + 1}</td>
                            <td>{item?.description || '—'}</td>
                            <td>{item?.item_type || '—'}</td>
                            <td className="bph-num">{qty}</td>
                            <td className="bph-num">₹{unit.toFixed(2)}</td>
                            <td className="bph-num">₹{sub.toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={5} className="bph-num">Total:</td>
                        <td className="bph-num">
                          ₹
                          {(selectedBill.items || [])
                            .reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.unit_price || 0), 0)
                            .toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}

              <h4 className="bph-subtitle">Payment History</h4>
              {payments.length === 0 ? (
                <p className="bph-muted">No payments for this bill.</p>
              ) : (
                payments.map(p => (
                  <div key={p._id} className="bph-payment">
                    <p><strong>Date:</strong> {new Date(p.payment_date).toLocaleString()}</p>
                    <p><strong>Amount:</strong> ₹{p.amount_paid}</p>
                    <p><strong>Method:</strong> {p.payment_method}</p>
                    <p>
                      <strong>By:</strong>{" "}
                      {p.received_by_user_id_ref
                        ? `${p.received_by_user_id_ref?.name} (${p.received_by_user_id_ref?.role})`
                        : "n/a"}
                    </p>
                  </div>
                ))
              )}
            </>
          )}
        </DialogContent>
        <DialogActions className="bph-dialog-actions">
          <Button onClick={handlePrint} className="bph-btn bph-btn-primary">
            Print
          </Button>
          <Button onClick={() => setOpenDialog(false)} className="bph-btn bph-btn-secondary">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {selectedPatient && bills.length === 0 && (
        <p className="bph-message">No bills for this patient.</p>
      )}

      {error && <p className="bph-message" role="alert">{error}</p>}
    </div>
  );
}