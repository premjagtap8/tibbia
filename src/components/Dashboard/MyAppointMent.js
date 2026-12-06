import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip
} from "@mui/material";

import "./MyAppointMent.css";

const MyAppointment = () => {

  const BASE_URL =
    process.env.REACT_APP_BASE_URL;

  const [appointments,
  setAppointments] = useState([]);

  const token =
    localStorage.getItem("jwt");

  const user =
    JSON.parse(
      localStorage.getItem("user")
    );


  useEffect(() => {

    fetchAppointments();

  }, []);


  const fetchAppointments =
  async () => {

    try {

      const res =
        await axios.get(

          `${BASE_URL}/api/appointments/patient/${user.id}`,

          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setAppointments(
        res.data.appointments || []
      );

    } catch (err) {

      console.log(err);
    }
  };


  return (

    <Container
      maxWidth="lg"
      className="ma-page"
    >

      <Typography
        variant="h4"
        className="ma-title"
      >
        My Appointments
      </Typography>

      <Grid
        container
        spacing={3}
        className="ma-grid"
      >

        {
          appointments.map(
            (appointment) => (

              <Grid
                item
                xs={12}
                md={6}
                key={appointment._id}
              >

                <Card
                  className="ma-card"
                >

                  <CardContent
                    className="ma-card-content"
                  >

                    <Typography
                      className="ma-row"
                    >
                      <strong
                        className="ma-label"
                      >
                        Doctor:
                      </strong>
                      {" "}
                      {
                        appointment
                        ?.doctorId
                        ?.userId
                        ?.name
                      }
                    </Typography>

                    <Typography
                      className="ma-row"
                    >
                      <strong
                        className="ma-label"
                      >
                        Date:
                      </strong>
                      {" "}
                      {
                        new Date(
                          appointment.appointmentDate
                        ).toLocaleDateString()
                      }
                    </Typography>

                    <Typography
                      className="ma-row"
                    >
                      <strong
                        className="ma-label"
                      >
                        Slot:
                      </strong>
                      {" "}
                      {
                        appointment.slotTime
                      }
                    </Typography>

                    <Typography
                      className="ma-status"
                      component="div"
                    >

                      <Chip
                        label={
                          appointment.status
                        }

                        color={
                          appointment.status === "Confirmed"
                          ? "success"
                          : appointment.status === "Rejected"
                          ? "error"
                          : "warning"
                        }

                        className={
                          `ma-chip ${
                            appointment.status === "Confirmed"
                            ? "ma-chip-success"
                            : appointment.status === "Rejected"
                            ? "ma-chip-error"
                            : "ma-chip-warning"
                          }`
                        }
                      />

                    </Typography>

                  </CardContent>

                </Card>

              </Grid>
            )
          )
        }

      </Grid>

    </Container>
  );
};

export default MyAppointment;