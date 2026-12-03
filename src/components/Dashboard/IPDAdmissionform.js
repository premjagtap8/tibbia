// export default IPDAdmissionForm;

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAdmissionAdvice } from "../../context/AdmissionAdviceContext";
import socket from "../../context/socket";
import "./IPDAddmissionform.css";

const IPDAdmissionForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("jwt");
  const { adviceData } = useAdmissionAdvice();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const patient = location.state?.patient || null;
  const visit = location.state?.visit || null;

  const [patientId, setPatientId] = useState(
    adviceData?.patientDbId || patient?._id || ""
  );
  const [visitId, setVisitId] = useState(
    adviceData?.visitId || visit?._id || ""
  );
  const [admittingDoctorId, setAdmittingDoctorId] = useState(
    adviceData?.admittingDoctorId || visit?.assignedDoctorId || ""
  );

  const [patientName, setPatientName] = useState(
    adviceData?.patientName || patient?.name || visit?.patientName || ""
  );
  const [doctorName, setDoctorName] = useState(
    adviceData?.doctorName || visit?.doctorName || ""
  );

  const [wards, setWards] = useState([]);
  const [roomCategories, setRoomCategories] = useState([]);

  const [wardId, setWardId] = useState("");
  const [bedNumber, setBedNumber] = useState("");
  const [roomCategoryId, setRoomCategoryId] = useState("");
  const [expectedDischargeDate, setExpectedDischargeDate] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const printRef = useRef();

  // 🔄 FETCH DATA + SOCKET (KEEPING YOUR SOCKET)
  useEffect(() => {
    fetchWards();
    fetchRoomCategories();

    // socket.on("newIPDAdmissionAdvice", (data) => {
    //   console.log("🔥 FORM SOCKET RECEIVED:", data);

    //   toast.info(`Doctor advised admission for Patient`);

    //   setPatientId(data.patientDbId || "");
    //   setVisitId(data.visitId || "");
    //   setAdmittingDoctorId(data.admittingDoctorId || "");
    //   setPatientName(data.patientName || "");
    //   setDoctorName(data.doctorName || "");
    // });

    // return () => socket.off("newIPDAdmissionAdvice");
  }, []);

  // ✅ CONTEXT SYNC (MOST IMPORTANT)
  useEffect(() => {
    if (adviceData) {
      console.log("✅ Context data applied:", adviceData);

      setPatientId(adviceData.patientDbId || "");
      setVisitId(adviceData.visitId || "");
      setAdmittingDoctorId(adviceData.admittingDoctorId || "");
      setPatientName(adviceData.patientName || "");
      setDoctorName(adviceData.doctorName || "");
    }
  }, [adviceData]);

  const fetchWards = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/receptionist/wards`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWards(res.data.wards || []);
    } catch {
      toast.error("Failed to load wards");
    }
  };

  const fetchRoomCategories = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/api/receptionist/room-categories`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRoomCategories(res.data.roomCategories || []);
    } catch {
      toast.error("Failed to load room categories");
    }
  };

  // ✔ SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !patientId ||
      !visitId ||
      !wardId ||
      !bedNumber ||
      !roomCategoryId ||
      !admittingDoctorId
    ) {
      return toast.error("All required fields must be filled.");
    }

    const payload = {
      patientId,
      visitId,
      wardId,
      bedNumber,
      roomCategoryId,
      admittingDoctorId,
      expectedDischargeDate,
    };

    try {
      await axios.post(`${BASE_URL}/api/ipd/admissions`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("IPD Admission successful!");
      setSubmitted(true);
      fetchWards();

      navigate(`/receptionist-dashboard/IPDAdmissionList/${patientId}`, {
        state: { patientName },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Admission failed");
    }
  };

  const selectedWard = wards.find((w) => w._id === wardId);

  return (
    <div className="ipd-page">
      <ToastContainer />

      {!submitted ? (
        <form onSubmit={handleSubmit} className="ipd-card">
          <div className="ipd-header">
            <h2 className="ipd-title">IPD Admission</h2>
            <p className="ipd-subtitle">Assign a ward, bed and room category</p>
          </div>

          <div className="ipd-grid">
            <div className="ipd-field">
              <label htmlFor="ipd-patient">Patient</label>
              <input id="ipd-patient" readOnly value={patientName} />
            </div>

            <div className="ipd-field">
              <label htmlFor="ipd-doctor">Doctor</label>
              <input id="ipd-doctor" readOnly value={doctorName} />
            </div>

            <div className="ipd-field">
              <label htmlFor="ipd-ward">Ward</label>
              <select id="ipd-ward"
                value={wardId}
                onChange={(e) => {
                  setWardId(e.target.value);
                  setBedNumber("");
                }}
              >
                <option value="">Select Ward</option>
                {wards.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="ipd-field">
              <label htmlFor="ipd-bed">Bed Number</label>
              <select id="ipd-bed"
                value={bedNumber}
                onChange={(e) => setBedNumber(e.target.value)}
                disabled={!wardId}
              >
                <option value="">Select a bed</option>

                {selectedWard?.beds?.map((b) => (
                  <option
                    key={b.bedNumber}
                    value={b.bedNumber}
                    disabled={b.status !== "available"}
                  >
                    Bed {b.bedNumber} — {b.status}
                  </option>
                ))}

                {!selectedWard?.beds?.length && (
                  <option disabled>No beds found</option>
                )}
              </select>
            </div>

            <div className="ipd-field">
              <label htmlFor="ipd-room">Room Category</label>
              <select id="ipd-room"
                value={roomCategoryId}
                onChange={(e) => setRoomCategoryId(e.target.value)}
              >
                <option value="">Select category</option>
                {roomCategories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="ipd-field">
              <label htmlFor="ipd-discharge">Expected Discharge Date</label>
              <input id="ipd-discharge"
                type="date"
                value={expectedDischargeDate}
                onChange={(e) => setExpectedDischargeDate(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="ipd-submit">
            Admit
          </button>
        </form>
      ) : (
        <h3 className="ipd-success">Admission Completed Successfully 🎉</h3>
      )}
    </div>
  );
};

export default IPDAdmissionForm;