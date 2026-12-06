import React, { useState } from "react";

import axios from "axios";

import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem
} from "@mui/material";

import { toast, ToastContainer } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";

import { useNavigate } from "react-router-dom";

import "./PatientRegister.css";

const PatientRegister = () => {

  const navigate = useNavigate();

  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const [formData, setFormData] = useState({

    name: "",
    email: "",
    password: "",

    age: "",
    gender: "",

    contactNumber: "",

    address: ""
  });

  const handleChange = (e) => {

    setFormData({

      ...formData,

      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const res = await axios.post(

        `${BASE_URL}/api/auth/register-patient`,

        formData
      );

      toast.success(res.data.message);

      setTimeout(() => {

        navigate("/");

      }, 1500);

    } catch (err) {

      toast.error(

        err.response?.data?.message ||

        "Registration failed"
      );
    }
  };

  return (

    <div className="pr-page">

      <Container maxWidth="sm" className="pr-container">

        <ToastContainer />

        <Paper elevation={0} className="pr-card">

          <div className="pr-brand">

            <div className="pr-logo">+</div>

            <div className="pr-brand-text">
              <h2>CarePlus</h2>
              <span>Patient portal</span>
            </div>

          </div>

          <Typography variant="h4" className="pr-title">

            Patient Register

          </Typography>

          <p className="pr-subtitle">
            Create your account to book visits and view your records.
          </p>

          <form onSubmit={handleSubmit} className="pr-form">

            {/* pr-grid: 1 column on phones, 2 columns from 600px up */}
            <div className="pr-grid">

              <TextField
                fullWidth
                label="Full Name"
                name="name"
                margin="normal"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                margin="normal"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                margin="normal"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <TextField
                fullWidth
                label="Age"
                name="age"
                margin="normal"
                inputProps={{ inputMode: "numeric" }}
                value={formData.age}
                onChange={handleChange}
                required
              />

              <TextField
                fullWidth
                select
                label="Gender"
                name="gender"
                margin="normal"
                value={formData.gender}
                onChange={handleChange}
                SelectProps={{ MenuProps: { className: "pr-menu" } }}
                required
              >

                <MenuItem value="Male">
                  Male
                </MenuItem>

                <MenuItem value="Female">
                  Female
                </MenuItem>

                <MenuItem value="Other">
                  Other
                </MenuItem>

              </TextField>

              <TextField
                fullWidth
                label="Contact Number"
                name="contactNumber"
                margin="normal"
                autoComplete="tel"
                inputProps={{ inputMode: "tel" }}
                value={formData.contactNumber}
                onChange={handleChange}
                required
              />

              <TextField
                className="pr-field-full"
                fullWidth
                label="Address"
                name="address"
                margin="normal"
                autoComplete="street-address"
                multiline
                rows={3}
                value={formData.address}
                onChange={handleChange}
                required
              />

            </div>

            <Button
              fullWidth
              variant="contained"
              type="submit"
              className="pr-submit"
            >

              Register

            </Button>

          </form>

        </Paper>

      </Container>

    </div>
  );
};

export default PatientRegister;