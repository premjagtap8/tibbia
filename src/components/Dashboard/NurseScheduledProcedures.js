import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Tabs,
  Tab,
  Select,
  MenuItem,
  CircularProgress,
  FormControl,
  useMediaQuery
} from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useTheme } from '@mui/material/styles';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';

import './NurseScheduledProcedures.css';

const TABS = ['Scheduled', 'In Progress', 'Completed'];

// "In Progress" -> "in-progress" (used for badge / card colour classes)
const slug = (status) => String(status || '').toLowerCase().replace(/\s+/g, '-');
const statusClass = (status) => `nsp-status nsp-status-${slug(status)}`;

// Locale-aware, compact date + time (e.g. "4 Dec 2026" / "10:30 am")
const dateFmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const timeFmt = new Intl.DateTimeFormat(undefined, { timeStyle: 'short' });
const formatWhen = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: 'N/A', time: '' };
  return { date: dateFmt.format(d), time: timeFmt.format(d) };
};

const NurseScheduledProcedures = () => {
  const [procedures, setProcedures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Scheduled');
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const theme = useTheme();
  // < 600px  : phone  -> scrollable tabs, single-column cards
  // < 1200px : phone + tablet -> card grid (an 8-column table is too tight here,
  //            especially when a sidebar takes width from the content area)
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const useCards = useMediaQuery(theme.breakpoints.down('lg'));

  const fetchAllProcedures = async () => {
    const token = localStorage.getItem('jwt');
    try {
      const res = await axios.get(`${BASE_URL}/api/receptionist/patients`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const patients = res.data.patients || [];

      const allProcedurePromises = patients.map(patient =>
        axios
          .get(`${BASE_URL}/api/procedures/schedules/${patient._id}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .then(res => res.data.procedures.map(proc => ({ ...proc, patient })))
          .catch(() => [])
      );

      const allProcedures = (await Promise.all(allProcedurePromises)).flat();
      setProcedures(allProcedures);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load procedures');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    const token = localStorage.getItem('jwt');
    try {
      await axios.put(
        `${BASE_URL}/api/procedures/schedules/${id}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Status updated to ${newStatus}`);
      setProcedures(prev => prev.map(p => (p._id === id ? { ...p, status: newStatus } : p)));
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  useEffect(() => {
    fetchAllProcedures();
  }, []);

  const filteredProcedures = procedures.filter(p => p.status === activeTab);

  // Same status dropdown as before (used in both the card and table views)
  const renderStatusSelect = (proc) =>
    proc.status !== 'Completed' && (
      <FormControl fullWidth size="small" className="nsp-select">
        <Select
          displayEmpty
          value=""
          renderValue={() => 'Update status'}
          onChange={(e) => updateStatus(proc._id, e.target.value)}
          inputProps={{
            'aria-label': `Update status for ${proc.procedureId?.name || 'procedure'}`,
          }}
          MenuProps={{ PaperProps: { className: 'nsp-menu' } }}
        >
          <MenuItem value="In Progress">In Progress</MenuItem>
          <MenuItem value="Completed">Completed</MenuItem>
          <MenuItem value="Cancelled">Cancelled</MenuItem>
        </Select>
      </FormControl>
    );

  const getRoom = (proc) =>
    proc.procedureType?.toLowerCase() === 'ot'
      ? proc.roomId?.name || 'N/A'
      : proc.labourRoomId?.name || 'N/A';

  if (loading) {
    return (
      <div className="nsp-page">
        <div className="nsp-loading" role="status" aria-live="polite">
          <CircularProgress className="nsp-spinner" />
          <p>Loading procedures...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="nsp-page">
      <div className="nsp-header">
        <div className="nsp-header-icon" aria-hidden="true">
          <AssignmentRoundedIcon />
        </div>
        <div className="nsp-header-text">
          <h2>Nurse Dashboard – Procedures</h2>
          <p>Track scheduled procedures and update their status</p>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        variant={isPhone ? 'scrollable' : 'standard'}
        scrollButtons={isPhone ? 'auto' : false}
        allowScrollButtonsMobile
        centered={!isPhone}
        aria-label="Procedure status"
        className="nsp-tabs"
      >
        {TABS.map(tab => (
          <Tab
            key={tab}
            label={
              <span className="nsp-tab-label">
                {tab}
                <span className="nsp-tab-count">
                  {procedures.filter(p => p.status === tab).length}
                </span>
              </span>
            }
            value={tab}
            className="nsp-tab"
          />
        ))}
      </Tabs>

      {filteredProcedures.length === 0 ? (
        <div className="nsp-empty">
          <AssignmentRoundedIcon aria-hidden="true" />
          <p>No procedures found in "{activeTab}" tab.</p>
        </div>
      ) : (
        <>
          {useCards ? (
            <div className="nsp-cards">
              {filteredProcedures.map(proc => {
                const when = formatWhen(proc.scheduledDateTime);
                return (
                  <article
                    className={`nsp-card nsp-card-${slug(proc.status)}`}
                    key={proc._id}
                  >
                    <div className="nsp-card-head">
                      <h3>{proc.procedureId?.name || 'N/A'}</h3>
                      <span className={statusClass(proc.status)}>{proc.status}</span>
                    </div>

                    <dl className="nsp-card-list">
                      <div>
                        <dt>Patient</dt>
                        <dd>{proc.patient?.fullName || 'N/A'}</dd>
                      </div>
                      <div>
                        <dt>Date & Time</dt>
                        <dd>{when.date}{when.time && `, ${when.time}`}</dd>
                      </div>
                      <div>
                        <dt>Room</dt>
                        <dd>{getRoom(proc)}</dd>
                      </div>
                      <div>
                        <dt>Type</dt>
                        <dd>{proc.procedureType}</dd>
                      </div>
                      <div>
                        <dt>Surgeon</dt>
                        <dd>{proc.surgeonId?.userId?.name || 'N/A'}</dd>
                      </div>
                    </dl>

                    {renderStatusSelect(proc)}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="nsp-table-wrap">
              <table className="nsp-table">
                <caption className="nsp-sr-only">{activeTab} procedures</caption>
                <thead>
                  <tr>
                    <th scope="col">Procedure</th>
                    <th scope="col">Patient</th>
                    <th scope="col">Date & Time</th>
                    <th scope="col">Room</th>
                    <th scope="col">Type</th>
                    <th scope="col">Surgeon</th>
                    <th scope="col">Status</th>
                    <th scope="col">Update</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProcedures.map((proc) => {
                    const when = formatWhen(proc.scheduledDateTime);
                    return (
                      <tr key={proc._id}>
                        <td className="nsp-strong">{proc.procedureId?.name || 'N/A'}</td>
                        <td>{proc.patient?.fullName || 'N/A'}</td>
                        <td>
                          <span className="nsp-when-date">{when.date}</span>
                          {when.time && <span className="nsp-when-time">{when.time}</span>}
                        </td>
                        <td>{getRoom(proc)}</td>
                        <td>{proc.procedureType}</td>
                        <td>{proc.surgeonId?.userId?.name || 'N/A'}</td>
                        <td>
                          <span className={statusClass(proc.status)}>{proc.status}</span>
                        </td>
                        <td className="nsp-update-cell">{renderStatusSelect(proc)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <ToastContainer />
    </div>
  );
};

export default NurseScheduledProcedures;