import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./PatientForm.css";

const PatientForm = () => {
  const printRef = useRef();

  const [form, setForm] = useState({
    fullName: "",
    age: "",
    gender: "",
    dob: "",
    contactNumber: "",
    email: "",
    address: "",
    aadhaarNumber: "",
    relatives: [{ name: "", contactNumber: "", relationship: "" }]
  });

  // 🔥 NEW STATES
  const [specialties, setSpecialties] = useState([]);
const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [visitType, setVisitType] = useState("");
  const [assignedDoctorId, setAssignedDoctorId] = useState("");
  const [amount, setAmount] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const [doctors, setDoctors] = useState([]);
const [existingPatients, setExistingPatients] = useState([]);
const [selectedPatient, setSelectedPatient] = useState(null);
const [searchTerm, setSearchTerm] = useState("");
  const [submittedData, setSubmittedData] = useState(null);

  // Registration Type
const [registrationType, setRegistrationType] = useState("visit");

// Appointment States
const [appointmentDate, setAppointmentDate] = useState("");
const [slotTime, setSlotTime] = useState("");

  const BASE_URL = process.env.REACT_APP_BASE_URL;

const searchPatients = async (value) => {

  setSearchTerm(value);

  if (!value) {
    setExistingPatients([]);
    setSelectedPatient(null);
    return;
  }

  try {

    const token = localStorage.getItem("jwt");

    const res = await axios.get(
      `${BASE_URL}/api/receptionist/patients/search?query=${value}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const patients = res.data.patients || [];

    setExistingPatients(patients);

    // ✅ EXACT PATIENT ID MATCH
    const exactPatient = patients.find(
      (p) =>
        p.patientId?.toLowerCase() ===
        value.toLowerCase()
    );

    // ✅ AUTO PREFILL
    if (exactPatient) {

      setSelectedPatient(exactPatient);

      setForm({
        fullName: exactPatient.fullName || "",
        age: exactPatient.age || "",
        gender: exactPatient.gender || "",
        dob: exactPatient.dob
          ? exactPatient.dob.split("T")[0]
          : "",
        contactNumber:
          exactPatient.contactNumber || "",
        email: exactPatient.email || "",
        address: exactPatient.address || "",
        aadhaarNumber:
          exactPatient.aadhaarNumber || "",
        relatives:
          exactPatient.relatives?.length > 0
            ? exactPatient.relatives
            : [
                {
                  name: "",
                  contactNumber: "",
                  relationship: ""
                }
              ]
      });

      // optional
      setExistingPatients([]);
    }

  } catch (err) {
    console.log(err);
  }
};
  // 🔥 GET DOCTORS
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const token = localStorage.getItem("jwt");
        const res = await axios.get(`${BASE_URL}/api/receptionist/doctors`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDoctors(res.data.doctors || []);
      } catch (err) {
        console.log(err);
      }
    };
    fetchDoctors();
  }, []);

  const validateContact = (val) => /^\d*$/.test(val) && val.length <= 10;
  const validateAadhaar = (val) => /^\d{0,12}$/.test(val);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "contactNumber" && value && !validateContact(value)) {
      return toast.error("Contact number must be numeric and max 10 digits");
    }

    if (name === "aadhaarNumber" && value && !validateAadhaar(value)) {
      return toast.error("Aadhaar must be numeric and max 12 digits");
    }

    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleRelChange = (i, e) => {
    const { name, value } = e.target;
    const newR = [...form.relatives];
    newR[i][name] = value;
    setForm((p) => ({ ...p, relatives: newR }));
  };

  // 🔥 SUBMIT (MERGED)
  const handleSubmit = async (e) => {
    e.preventDefault();

  // ✅ NEW PATIENT VALIDATION
if (
  !selectedPatient &&
  (!form.fullName ||
    !form.age ||
    !form.gender ||
    !form.address)
) {
  return toast.error("Patient details missing");
}

    if (!assignedDoctorId) {
  return toast.error("Doctor required");
}

if (
  registrationType === "visit" &&
  !visitType
) {
  return toast.error("Visit type required");
}

if (
  registrationType === "appointment" &&
  !appointmentDate
) {
  return toast.error(
    "Appointment Date required"
  );
}

if (
  registrationType === "appointment" &&
  !slotTime
) {
  return toast.error(
    "Appointment Time required"
  );
}

    if (
  registrationType === "visit" &&
  visitType === "OPD" &&
  !amount
) {
  return toast.error("Payment amount required");
}

    const token = localStorage.getItem("jwt");

    const payload = {
  existingPatientId:
    selectedPatient?._id,

  ...form,

  aadhaarNumber:
    form.aadhaarNumber?.trim() || undefined,

  relatives:
    form.relatives?.filter(
      (r) =>
        r.name ||
        r.contactNumber ||
        r.relationship
    ),

  visitType,
  assignedDoctorId,

  isAppointment:
    registrationType === "appointment",

  appointmentDate,
  slotTime,

  payment:
    registrationType === "visit" &&
    visitType === "OPD"
      ? {
          amount: Number(amount),
          isPaid
        }
      : undefined
};

    try {
      const res = await axios.post(
        `${BASE_URL}/api/receptionist/register-and-visit`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(
  registrationType === "appointment"
    ? "✅ Appointment Created"
    : "✅ Patient + Visit Created"
);


localStorage.setItem("currentPatientId", res.data.patient.patientId);

    const selectedDoctor = doctors.find(
  (doc) => doc._id === assignedDoctorId
);

setSubmittedData({
  patient: res.data.patient,
  visit: res.data.visit || null,
  appointment: res.data.appointment || null,
  doctorName: selectedDoctor?.userId?.name || "N/A",
  specialty: selectedDoctor?.specialty?.name || "N/A"
});


    } 
    

    catch (err) {
  console.log("ERROR =>", err);
  console.log("RESPONSE =>", err.response?.data);

  toast.error(
    err.response?.data?.message || "Failed"
  );
}

  };
 useEffect(() => {

  const fetchSpecialties = async () => {

    try {

      const token = localStorage.getItem("jwt");

      const res = await axios.get(
        `${BASE_URL}/api/receptionist/specialties`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSpecialties(res.data.specialties || []);

    } catch (err) {
      console.log(err);
    }
  };

  fetchSpecialties();

}, []);
const fetchDoctorsBySpecialty = async (specialtyId) => {

  setSelectedSpecialty(specialtyId);

  setAssignedDoctorId("");

  if (!specialtyId) {
    setDoctors([]);
    return;
  }

  try {

    const token = localStorage.getItem("jwt");

    const res = await axios.post(
      `${BASE_URL}/api/receptionist/doctors`,
      {
        specialtyId
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setDoctors(res.data.doctors || []);

    if (!res.data.doctors?.length) {
      toast.error("No doctor available today");
    }

  } catch (err) {
    console.log(err);

    toast.error("Failed to fetch doctors");
  }
};
  // 🖨️ PRINT
const handlePrint = () => {
  const printContents = printRef.current.innerHTML;

  const win = window.open("", "", "width=1000,height=700");

  /* LAYOUT FIX: print stylesheet only (no logic change).
     - table-layout:fixed + 25% cells so label/value columns line up in every row
     - word-break so long addresses never push the table off the page
     - @page margin + print-color-adjust for consistent paper output */
  win.document.write(`
    <html>
      <head>
        <title>Patient Receipt</title>

        <style>

          @page{
            margin:12mm;
          }

          *{
            box-sizing:border-box;
          }

          body{
            font-family: Arial, sans-serif;
            padding:20px;
            color:#000;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          table{
            width:100%;
            border-collapse: collapse;
            table-layout: fixed;
          }

          td,th{
            border:1px solid #000;
            padding:10px;
            font-size:14px;
            width:25%;
            vertical-align:top;
            word-break:break-word;
            overflow-wrap:anywhere;
          }

          h1,h2,h3{
            margin:5px 0;
          }

          tr{
            page-break-inside: avoid;
          }

          @media print{
            body{
              margin:0;
              padding:0;
            }
          }

        </style>

      </head>

      <body>

        ${printContents}

      </body>

      <script>
        window.onload = function(){
          window.print();
          window.close();
        }
      </script>

    </html>
  `);

  win.document.close();
};

  return (
    /* Layout styles moved from inline style to the .pf-page class */
    <div className="pf-page">
      <h2 className="pf-title">👩‍⚕️ Patient + Visit Registration</h2>

      <form onSubmit={handleSubmit} className="pf-form">

        {/* SEARCH */}
        <section className="pf-section pf-search">
          <h3>Search Existing Patient</h3>

          <input
            type="text"
            placeholder="Search by Patient ID / Name / Contact"
            aria-label="Search by Patient ID, name or contact"
            value={searchTerm}
            onChange={(e) => searchPatients(e.target.value)}
          />

          {selectedPatient && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => {

                setSelectedPatient(null);

                setForm({
                  fullName: "",
                  age: "",
                  gender: "",
                  dob: "",
                  contactNumber: "",
                  email: "",
                  address: "",
                  aadhaarNumber: "",
                  relatives: [
                    {
                      name: "",
                      contactNumber: "",
                      relationship: ""
                    }
                  ]
                });

                setSearchTerm("");
              }}
            >
              Clear Selected Patient
            </button>
          )}

          {existingPatients.length > 0 && (
            <div className="search-results">
              {existingPatients.map((p) => (
                <div
                  key={p._id}
                  className="search-result-item"
                  onClick={() => {

                    setSelectedPatient(p);

                    setForm({
                      fullName: p.fullName || "",
                      age: p.age || "",
                      gender: p.gender || "",
                      dob: p.dob
                        ? p.dob.split("T")[0]
                        : "",
                      contactNumber: p.contactNumber || "",
                      email: p.email || "",
                      address: p.address || "",
                      aadhaarNumber: p.aadhaarNumber || "",
                      relatives:
                        p.relatives?.length > 0
                          ? p.relatives
                          : [{ name: "", contactNumber: "", relationship: "" }]
                    });

                    // ❌ ye mat karo
                    // setSearchTerm("");

                    setExistingPatients([]);
                  }}
                >
                  <b>{p.fullName}</b> ({p.patientId})

                  <br />

                  {p.contactNumber}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* PATIENT */}
        <section className="pf-section pf-grid">
          <input name="fullName" placeholder="Full Name" aria-label="Full name" value={form.fullName} onChange={handleChange} readOnly={!!selectedPatient} />
          <input
            type="date"
            name="dob"
            aria-label="Date of birth"
            title="Date of birth"
            value={form.dob}
            onChange={handleChange}
            readOnly={!!selectedPatient}
          />
          <input name="age" placeholder="Age" aria-label="Age" value={form.age} onChange={handleChange} readOnly={!!selectedPatient} />

          <select name="gender" aria-label="Gender" value={form.gender} onChange={handleChange} disabled={!!selectedPatient}>
            <option value="">Gender</option>
            <option>Male</option>
            <option>Female</option>
          </select>

          <input name="contactNumber" placeholder="Contact" aria-label="Contact number" inputMode="numeric" value={form.contactNumber} readOnly={!!selectedPatient} onChange={handleChange} />
          <input name="aadhaarNumber" placeholder="Aadhaar" aria-label="Aadhaar number" inputMode="numeric" value={form.aadhaarNumber} onChange={handleChange} />
          <input className="pf-full" name="address" placeholder="Address" aria-label="Address" value={form.address} onChange={handleChange} disabled={!!selectedPatient} />
        </section>

        {/* REGISTRATION TYPE */}
        <section className="pf-section">
          <h3 className="registration-title">
            Registration Type
          </h3>

          <div className="registration-type-container">
            <label
              className={`registration-card ${
                registrationType === "visit" ? "active" : ""
              }`}
            >
              <input
                type="radio"
                value="visit"
                checked={registrationType === "visit"}
                onChange={() => setRegistrationType("visit")}
              />
              <span>Visit Registration</span>
            </label>

            <label
              className={`registration-card ${
                registrationType === "appointment" ? "active" : ""
              }`}
            >
              <input
                type="radio"
                value="appointment"
                checked={registrationType === "appointment"}
                onChange={() => setRegistrationType("appointment")}
              />
              <span>Appointment Booking</span>
            </label>
          </div>
        </section>

        {/* VISIT / APPOINTMENT DETAILS */}
        <section className="pf-section">
          <h3>
            {registrationType === "appointment"
              ? "Appointment Details"
              : "Visit Details"}
          </h3>

          <div className="pf-grid">

            {registrationType === "visit" && (
              <select
                aria-label="Visit type"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
              >
                <option value="">Select Visit</option>
                <option value="OPD">OPD</option>
                <option value="IPD_Admission">
                  IPD Admission
                </option>
              </select>
            )}

            {/* SPECIALTY */}
            <select
              aria-label="Specialty"
              value={selectedSpecialty}
              onChange={(e) =>
                fetchDoctorsBySpecialty(e.target.value)
              }
            >
              <option value="">
                Select Specialty
              </option>

              {specialties.map((sp) => (
                <option key={sp._id} value={sp._id}>
                  {sp.name}
                </option>
              ))}
            </select>

            {/* DOCTOR */}
            <select
              aria-label="Doctor"
              value={assignedDoctorId}
              onChange={(e) =>
                setAssignedDoctorId(e.target.value)
              }
            >
              <option value="">
                Select Doctor
              </option>

              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.userId?.name}
                </option>
              ))}
            </select>

            {registrationType === "appointment" && (
              <>
                <input
                  type="date"
                  aria-label="Appointment date"
                  title="Appointment date"
                  value={appointmentDate}
                  onChange={(e) =>
                    setAppointmentDate(e.target.value)
                  }
                />

                <input
                  type="time"
                  aria-label="Appointment time"
                  title="Appointment time"
                  value={slotTime}
                  onChange={(e) =>
                    setSlotTime(e.target.value)
                  }
                />
              </>
            )}

            {/* PAYMENT */}
            {registrationType === "visit" &&
              visitType === "OPD" && (
                <>
                  <input
                    type="number"
                    placeholder="Amount"
                    aria-label="Payment amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />

                  <label className="payment-checkbox">
                    Paid
                    <input
                      type="checkbox"
                      checked={isPaid}
                      onChange={(e) => setIsPaid(e.target.checked)}
                    />
                  </label>
                </>
              )}
          </div>

          <div className="button-group">
            <button type="submit" className="submit-btn">
              Submit Registration
            </button>
          </div>
        </section>

      </form>

      {/* PRINT */}
      {submittedData && (
        <div className="pf-result">

          <div className="button-group">
            <button
              type="button"
              className="print-btn"
              onClick={handlePrint}
            >
              🖨 Print Receipt
            </button>
          </div>

          <div ref={printRef} style={{ display: "none" }}>

            <div className="print-container">

              {/* HEADER */}

              <div
                style={{
                  textAlign: "center",
                  borderBottom: "2px solid black",
                  marginBottom: "20px",
                  paddingBottom: "10px"
                }}
              >

                <h1 style={{ margin: 0 }}>
                  Dr. M.I. Jamkhanawala Tibbia Medical College
                </h1>

                <p style={{ margin: "5px 0" }}>
                  Haji Abdul Razzak Kalsekar Tibbia Hospital
                </p>

                <p style={{ margin: "5px 0" }}>
                  Anjuman-I-Islam Complex, Versova, Mumbai
                </p>

                <p style={{ margin: "5px 0" }}>
                  Contact: +91 9876543210
                </p>

                <h2 style={{ marginTop: "10px" }}>
                  Patient Registration Receipt
                </h2>

              </div>

              {/* PATIENT DETAILS */}

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginBottom: "20px"
                }}
              >

                <tbody>

                  <tr>
                    <td><b>Patient ID</b></td>
                    <td>{submittedData.patient.patientId}</td>

                    <td><b>Name</b></td>
                    <td>{submittedData.patient.fullName}</td>
                  </tr>

                  <tr>
                    <td><b>Gender</b></td>
                    <td>{submittedData.patient.gender}</td>

                    <td><b>Age</b></td>
                    <td>{submittedData.patient.age}</td>
                  </tr>

                  <tr>
                    <td><b>DOB</b></td>
                    <td>
                      {submittedData.patient.dob
                        ? new Date(submittedData.patient.dob).toLocaleDateString()
                        : "-"
                      }
                    </td>

                    <td><b>Contact</b></td>
                    <td>{submittedData.patient.contactNumber || "-"}</td>
                  </tr>

                  <tr>
                    <td><b>Email</b></td>
                    <td>{submittedData.patient.email || "-"}</td>

                    <td><b>Aadhaar</b></td>
                    <td>{submittedData.patient.aadhaarNumber || "-"}</td>
                  </tr>

                  <tr>
                    <td><b>Address</b></td>
                    <td colSpan="3">
                      {submittedData.patient.address}
                    </td>
                  </tr>

                </tbody>
              </table>

              {/* VISIT DETAILS */}

              <h3>Visit Details</h3>

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginBottom: "20px"
                }}
              >
                <tbody>

                  <tr>
                    <td>
                      <b>
                        {submittedData.appointment
                          ? "Registration Type"
                          : "Visit Type"}
                      </b>
                    </td>

                    {/* LAYOUT FIX: colSpan="3" so this row fills all 4 columns
                        (it only had 2 cells, leaving a broken half-width row) */}
                    <td colSpan="3">
                      {submittedData.appointment
                        ? "Appointment"
                        : submittedData.visit?.visitType}
                    </td>
                  </tr>

                  {submittedData.appointment && (
                    <>
                      <tr>
                        <td><b>Appointment Date</b></td>
                        <td>
                          {new Date(
                            submittedData.appointment.appointmentDate
                          ).toLocaleDateString()}
                        </td>

                        <td><b>Time</b></td>
                        <td>
                          {submittedData.appointment.slotTime}
                        </td>
                      </tr>

                      <tr>
                        <td><b>Token Number</b></td>
                        <td>
                          {submittedData.appointment.tokenNumber}
                        </td>

                        <td><b>Status</b></td>
                        <td>
                          {submittedData.appointment.status}
                        </td>
                      </tr>
                    </>
                  )}

                  {submittedData.visit && (
                    <tr>
                      <td><b>Payment Amount</b></td>
                      <td>
                        ₹ {submittedData.visit?.payment?.amount || 0}
                      </td>

                      <td><b>Payment Status</b></td>
                      <td>
                        {submittedData.visit?.payment?.isPaid
                          ? "Paid"
                          : "Pending"}
                      </td>
                    </tr>
                  )}

                  <tr>
                    <td><b>Visit Date</b></td>
                    <td colSpan="3">
                      {new Date().toLocaleString()}
                    </td>
                  </tr>

                </tbody>
              </table>

              {/* FOOTER */}

              <div
                style={{
                  marginTop: "50px",
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >

                <div>
                  Generated By Hospital System
                </div>

                <div>
                  Authorized Signature
                </div>

              </div>

            </div>

          </div>

        </div>
      )}
      <ToastContainer />
    </div>
  );
};

export default PatientForm;
