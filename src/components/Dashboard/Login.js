import React, { useState } from "react";
import "./Login.css";
import { useNavigate, Link } from "react-router-dom";
import {
  FaEye,
  FaEyeSlash,
  FaPlus,
  FaUserMd,
  FaUserInjured,
  FaUserNurse,
  FaFlask,
  FaPills,
  FaClipboardList,
  FaBed,
  FaCalendarCheck,
  FaFileInvoiceDollar,
  FaLock,
} from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";

// Image is served from public/images/LoginPage.png (no import needed)
const HOSPITAL_BG = `${process.env.PUBLIC_URL}/images/LoginPage.png`;

// UI-only data (no effect on login logic)
const MODULES = [
  { name: "Patients, OPD and IPD", icon: <FaBed /> },
  { name: "Appointments", icon: <FaCalendarCheck /> },
  { name: "Doctors and Nurses", icon: <FaUserMd /> },
  { name: "Laboratory", icon: <FaFlask /> },
  { name: "Pharmacy", icon: <FaPills /> },
  { name: "Billing", icon: <FaFileInvoiceDollar /> },
];

const ROLES = [
  { name: "Doctor", icon: <FaUserMd /> },
  { name: "Patient", icon: <FaUserInjured /> },
  { name: "Nurse", icon: <FaUserNurse /> },
  { name: "Lab", icon: <FaFlask /> },
  { name: "Pharmacy", icon: <FaPills /> },
  { name: "Reception", icon: <FaClipboardList /> },
];

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState(""); // UI-only highlight

  const navigate = useNavigate();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${BASE_URL}/api/auth/login`,
        {
          email,
          password,
        }
      );

      const { token, user, staff } = response.data;

      localStorage.setItem("jwt", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("staff", JSON.stringify(staff));

      toast.success("Login Successful");

      if (user.role === "ADMIN")
        navigate("/admin-dashboard");
      else if (user.designation === "Receptionist")
        navigate("/receptionist-dashboard");
      else if (user.role === "DOCTOR")
        navigate("/doctor-dashboard");
      else if (
        user.designation === "Metron" ||
        user.designation === "O.T. Attendant"
      )
        navigate("/nurse-dashboard");
      else if (user.designation === "Pathologist")
        navigate("/lab-dashboard");
      else if (user.role === "PATIENT")
        navigate("/patient-dashboard");
      else if (user.designation === "Pharmacists")
        navigate("/inventoryManager-dashboard");
      else if (user.designation === "Sonography Assist")
        navigate("/sonography-dashboard");
      else if (user.designation === "Radiology")
        navigate("/radiology-dashboard");
      else {
        toast.error("Unknown Role");
      }
    } catch (err) {
      console.log(err);
      toast.error(
        err.response?.data?.message ||
          "Invalid Email or Password"
      );
    }
  };

  const handleDesignationClick = (role) => {
    setSelectedRole(role); // UI-only

    switch (role) {
      case "Doctor":
        setEmail("doctor@gmail.com");
        setPassword("123456");
        break;

      case "Patient":
        setEmail("patient@gmail.com");
        setPassword("123456");
        break;

      case "Nurse":
        setEmail("nurse@gmail.com");
        setPassword("123456");
        break;

      case "Lab":
        setEmail("lab@gmail.com");
        setPassword("123456");
        break;

      case "Pharmacy":
        setEmail("pharmacy@gmail.com");
        setPassword("123456");
        break;

      case "Reception":
        setEmail("reception@gmail.com");
        setPassword("123456");
        break;

      default:
        break;
    }
  };

  return (
    <div className="hms-login-page">
      {/* Left: HMS brand panel with hospital photo */}
      <section className="hms-login-brand">
        {/* Decorative background photo from /public/images */}
        <img
          className="hms-login-bg"
          src={HOSPITAL_BG}
          alt=""
          aria-hidden="true"
          decoding="async"
          draggable={false}
        />

        <div className="hms-login-logo">
          <div className="hms-login-logo-mark">
            <FaPlus />
          </div>
          <div className="hms-login-logo-text">
            <strong>CareCure Hospital</strong>
            <span>Dedicated to Your Health</span>
          </div>
        </div>

        <div className="hms-login-brand-body">
          <span className="hms-login-badge">HMS PORTAL</span>
          <h1>Hospital Management System</h1>
          <p>
            Doctors, nurses, reception, lab, pharmacy and
            patients all sign in here, each to their own
            workspace.
          </p>

          <svg
            className="hms-login-ecg"
            viewBox="0 0 600 56"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 30H170L190 30L206 6L228 52L246 18L262 30H600" />
          </svg>

          <div className="hms-login-modules">
            {MODULES.map((m) => (
              <div className="hms-login-module" key={m.name}>
                <span className="hms-login-module-icon" aria-hidden="true">
                  {m.icon}
                </span>
                <span>{m.name}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="hms-login-brand-note">
          Authorised users only. Patient data is protected and
          all access is logged.
        </p>
      </section>

      {/* Right: Login card */}
      <section className="hms-login-panel">
        <div className="hms-login-card">
          <form onSubmit={handleSubmit}>
            <div className="hms-login-heading">
              <span className="hms-login-heading-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 12h4l2-6 4 12 2-6h6" />
                </svg>
              </span>
              <div>
                <h2>HMS Login</h2>
                <p>Sign in to your workspace</p>
              </div>
            </div>

            <div className="hms-login-field">
              <label htmlFor="hms-login-email">
                Email or Staff ID
              </label>
              <input
                id="hms-login-email"
                type="email"
                placeholder="Email or Staff ID"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="hms-login-field">
              <label htmlFor="hms-login-password">
                Password
              </label>
              <div className="hms-login-password">
                <input
                  id="hms-login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="hms-login-toggle"
                  aria-label="Show or hide password"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button className="hms-login-btn" type="submit">
              Login
            </button>

            <div className="hms-login-secure">
              <FaLock aria-hidden="true" />
              <span>Secure, encrypted session</span>
            </div>

            <div className="hms-login-divider">
              <span>Quick select your role</span>
            </div>

            {/* Designation Cards */}
            <div className="hms-login-roles">
              {ROLES.map((r) => (
                <button
                  type="button"
                  className={`hms-login-role${
                    selectedRole === r.name ? " is-active" : ""
                  }`}
                  key={r.name}
                  aria-pressed={selectedRole === r.name}
                  onClick={() => handleDesignationClick(r.name)}
                >
                  <span className="hms-login-role-icon" aria-hidden="true">
                    {r.icon}
                  </span>
                  <span>{r.name}</span>
                </button>
              ))}
            </div>

            {/* Bottom Links */}
            <div className="hms-login-links">
              <Link to="/patient-register" className="hms-login-link">
                Register Patient
              </Link>

              <Link to="/forgot-password" className="hms-login-link">
                Forgot Password?
              </Link>
            </div>
          </form>
        </div>

        <div className="hms-login-footer">
          Terms & Conditions | Privacy Policy
        </div>
      </section>

      {/* Kept last so it never takes a grid cell */}
      <ToastContainer />
    </div>
  );
};

export default Login;