import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

import {
  Typography,
  Grid,
  Button,
  MenuItem,
  TextField
} from "@mui/material";

import {
  toast,
  ToastContainer
} from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import "./BookAppointment.css";

// Styles the dropdown list (it renders in a portal, outside .ba-page)
const MENU_PROPS = {
  PaperProps: { className: "ba-menu-paper" }
};

const BookAppointMent = () => {

  const BASE_URL =
    process.env.REACT_APP_BASE_URL;

  const [specialties,
  setSpecialties] = useState([]);

  const [doctors,
  setDoctors] = useState([]);

  const [specialtyId,
  setSpecialtyId] = useState("");

  const [doctorId,
  setDoctorId] = useState("");

  const [appointmentDate,
  setAppointmentDate] = useState("");

  const [slotTime,
  setSlotTime] = useState("");

  const user =
    JSON.parse(
      localStorage.getItem("user")
    );

  const token =
    localStorage.getItem("jwt");


  // =========================
  // FETCH SPECIALTIES
  // =========================

  useEffect(() => {

    fetchSpecialties();

  }, []);

  const fetchSpecialties =
  async () => {

    try {

      const res =
        await axios.get(

          `${BASE_URL}/api/receptionist/specialties`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setSpecialties(
        res.data.specialties || []
      );

    } catch (err) {

      console.log(err);
    }
  };


  // =========================
  // FETCH DOCTORS
  // =========================

  const fetchDoctors =
  async (id) => {

    try {

      const res =
        await axios.get(

          `${BASE_URL}/api/doctor/by-specialty/${id}`,

          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setDoctors(
        res.data.doctors || []
      );

    } catch (err) {

      console.log(err);
    }
  };


  // =========================
  // BOOK APPOINTMENT
  // =========================

const handleBook = async () => {

  if (!specialtyId)
    return toast.error("Select Specialty");

  if (!doctorId)
    return toast.error("Select Doctor");

  if (!appointmentDate)
    return toast.error("Select Date");

  if (!slotTime)
    return toast.error("Enter Slot Time");

  try {
    await axios.post(
      `${BASE_URL}/api/appointments/create`,
      {
        existingPatientId: user.id,
        specialtyId,
        doctorId,
        appointmentDate,
        slotTime
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    toast.success("Appointment booked successfully");

  } catch (err) {
    toast.error(
      err.response?.data?.message ||
      "Error booking appointment"
    );
  }
};


return (
  <div className="ba-page">
    <div className="ba-card">
      <Typography
        variant="h3"
        className="ba-title"
      >
        Book Appointment
      </Typography>

      {/* className="ba-grid" is the only JSX change: it lets the CSS
          turn the MUI Grid into an overflow-free CSS grid */}
      <Grid container spacing={3} className="ba-grid">
        {/* Specialty */}
        <Grid item xs={12} md={6}>
          <TextField
            select
            fullWidth
            className="ba-field"
            label="Select Specialty"
            value={specialtyId}
            SelectProps={{ MenuProps: MENU_PROPS }}
            onChange={(e) => {
              setSpecialtyId(e.target.value);
              fetchDoctors(e.target.value);
            }}
          >
            {specialties.map((s) => (
              <MenuItem
                key={s._id}
                value={s._id}
              >
                {s.name}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Doctor */}
        <Grid item xs={12} md={6}>
          <TextField
            select
            fullWidth
            className="ba-field"
            label="Select Doctor"
            value={doctorId}
            SelectProps={{ MenuProps: MENU_PROPS }}
            onChange={(e) =>
              setDoctorId(e.target.value)
            }
          >
            {doctors.map((d) => (
              <MenuItem
                key={d._id}
                value={d._id}
              >
                {d.userId?.name}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Appointment Date */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            className="ba-field"
            type="date"
            label="Appointment Date"
            InputLabelProps={{
              shrink: true
            }}
            value={appointmentDate}
            onChange={(e) =>
              setAppointmentDate(
                e.target.value
              )
            }
          />
        </Grid>

        {/* Slot Time */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            className="ba-field"
            label="Slot Time"
            placeholder="10:00 AM"
            value={slotTime}
            onChange={(e) =>
              setSlotTime(
                e.target.value
              )
            }
          />
        </Grid>

        {/* Button */}
        <Grid item xs={12}>
          <Button
            variant="contained"
            fullWidth
            size="large"
            className="ba-btn"
            onClick={handleBook}
          >
            Book Appointment
          </Button>
        </Grid>
      </Grid>
    </div>

    <ToastContainer />
  </div>
);
};

export default BookAppointMent;