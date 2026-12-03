import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, X, Cross } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import "./LoginModal.css";

const LoginModal = ({ onClose }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const emailRef = useRef(null);
  const navigate = useNavigate();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  // Esc to close, lock background scroll, focus the email field
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (emailRef.current) emailRef.current.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  // ---- Login logic: identical to Login.js ----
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

  return (
    <div
      className="lm-overlay"
      onMouseDown={(e) => {
        // Close only when the blurred backdrop itself is clicked
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="lm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lm-title"
      >
        <div className="lm-header">
          <div className="lm-heading">
            <span className="lm-mark">
              <Cross size={18} strokeWidth={2.5} />
            </span>
            <div>
              <h2 id="lm-title">Log in</h2>
              <p>CareCure Hospital</p>
            </div>
          </div>
          <button
            type="button"
            className="lm-close"
            onClick={onClose}
            aria-label="Close login"
          >
            <X size={18} />
          </button>
        </div>

        <form className="lm-body" onSubmit={handleSubmit}>
          <div className="lm-field">
            <label className="lm-sr" htmlFor="lm-email">
              Email or Staff ID
            </label>
            <input
              id="lm-email"
              ref={emailRef}
              type="email"
              placeholder="Email or Staff ID"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="lm-field">
            <label className="lm-sr" htmlFor="lm-password">
              Password
            </label>
            <input
              id="lm-password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="lm-toggle"
              aria-label="Show or hide password"
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <Link to="/forgot-password" className="lm-forgot">
            Forgot your password?
          </Link>

          <button className="lm-submit" type="submit">
            Login
          </button>
        </form>

        <div className="lm-footer">
          New patient?{" "}
          <Link to="/patient-register" className="lm-link">
            Register here
          </Link>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default LoginModal;