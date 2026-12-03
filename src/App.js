// App.js
import Home from './components/Dashboard/Home.js';
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './Admin/components/AdminDashboard';
import AddUser from './Admin/components/Add_user';
import AdminHome from './Admin/components/AdminHome';
import ViewUsers from './Admin/components/view_user';
import Login from './components/Dashboard/Login';
import AddSpeciality from './Admin/components/AddSpeciality';
import AddLabour from './Admin/components/AddLabour';
import VisitRoom from './Admin/components/VisitRoom';
import AddDepartment from './Admin/components/AddDepartment';
import ProtectedRoute from './Routes/ProtectedRoute';
import VisitRoomCategory from './Admin/components/VisitRoomCategory';
import RoomCategory from './Admin/components/AddRoomCategory';
import VisitWard from './Admin/components/VisitWard';
import AddWard from './Admin/components/AddWard';
import Procedure from './Admin/components/AddProcedure';
import ViewProcedure from './Admin/components/ViewProcedure';
import AddManualCharge from './Admin/components/AddManualCharge';
import ViewManualCharge from './Admin/components/ViewManualCharge';
import AddRefferalPartner from './Admin/components/AddReferralPartner';
import ViewRefferalPartner from './Admin/components/ViewReferralPartner';
import AddOperationTheatre from './Admin/components/AddOperationTheatre';
import ViewOperationTheatre from './Admin/components/ViewoperationTheatre';
import ViewSpecialty from './Admin/components/ViewSpecialty';
import ViewDepartment from './Admin/components/ViewDepartment';
import ReceptionistDashboard from './components/Dashboard/ReceptionistDashboard';
import PatientForm from './components/Dashboard/patient';
import ViewPatient from './components/Dashboard/ViewPatient';

import VisitForm from './components/Dashboard/VisitForm';
 import DoctorDashboard from './components/Dashboard/DoctorDashboard';
import PatientVisitsViewer from './components/Dashboard/PatientVisitsViewer';
 import DoctorDashboardHome from './components/Dashboard/DoctorDashboardHome';
 import OPDConsultationForm from './components/Dashboard/OPDConsultationForm';
 import PreviousConsultations from './components/Dashboard/PreviousConsultantPatient';
 import UpdateVisitStatusPage from './components/Dashboard/UpdateVisitStatus';
import IPDAdmissionForm from './components/Dashboard/IPDAdmissionform'
import IPDAdmissionList from './components/Dashboard/IPDAdmissionList';
import ProcedureForm from './components/Dashboard/ProcedureForm';
import AnesthesiaForm from './components/Dashboard/AnesthesiaForm';
import ViewAnesthesiaRecord from './components/Dashboard/ViewAnthesiaRecord';
import LabourRoom from './components/Dashboard/LabourRoom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import NurseDashboard from './components/Dashboard/NurseDashboard';
import LabourRoomDetailViewer from './components/Dashboard/LabourRoomDetailViewer.js';
import DailyReports from './components/Dashboard/DailyReports.js';
import NurseIPDAdmissionList from './components/Dashboard/NurseIPDAdmissionList.js';
import ViewDailyReports from './components/Dashboard/ViewDailyReports.js';
import NurseScheduledProcedures from './components/Dashboard/NurseScheduledProcedures.js';
import DischargePatient from './components/Dashboard/DischargePatient.js';
import InventoryManagerDashboard from './components/Dashboard/InventoryManagerDashboard.js';
import InventoryForm from './components/Dashboard/InventoryForm.js';
import InventoryList from './components/Dashboard/InventoryList.js';
import EditInventoryForm from './components/Dashboard/EditInventoryForm.js';
import RecordTransactionForm from './components/Dashboard/RecordTransactionForm.js';
import TransactionHistoryForm from './components/Dashboard/TransactionHistoryForm.js';
import CreateBillForm from './components/Dashboard/CreateBillForm.js';
import ViewBill from './components/Dashboard/ViewBill.js';
import PaymentForm from './components/Dashboard/PaymentForm.js';
import BillPaymentHistory from './components/Dashboard/BillPaymentHistory.js';
import IPDReportPage from './Admin/components/IPDReportPage.js';
import OPDReportPage from './Admin/components/OPDReportPage.js';

import SocketContext from "./context/SocketContext"; // ✅ same instance
import PendingTests from './components/Dashboard/PendingTests.js';

import SonographyList from "./components/Dashboard/SonographyList";

import CreateSonography from "./components/Dashboard/CreateSonography";
import CompleteScan from './components/Dashboard/CompleteScan';


import SonographyDashboard from "./components/Dashboard/SonographyDashboard";

import RadiologyDashboard from "./components/Dashboard/RadiologyDashboard";


import MonthlyLabReport from './Admin/components/MonthlyLabReport.js';
import LabDashboard from './components/Dashboard/LabDashboard.js';
import AddTest from './components/Dashboard/AddTests.js';


import AllTests from './components/Dashboard/AllTests.js';
import LabPayment from './components/Dashboard/LabPayment.js';
import QueueManagement from './components/Dashboard/QueueManagement.js';
import AppointmentList from './components/Dashboard/AppointMentList.js';
import AppointmentForm from './components/Dashboard/AppointmentForm.js';
import PatientDashboard from './components/Dashboard/PatientDashboard.js';
import BookAppointMent from './components/Dashboard/BookAppointMent.js';
import MyAppointment from './components/Dashboard/MyAppointMent.js';
import PatientRegister from './components/Dashboard/PatientRegister.js';

const App = () => {
  const ReceptionistRoutes = () => (
  <Routes>
    <Route path="patient-form" element={<PatientForm />} />
    <Route path="viewPatient" element={<ViewPatient />} />
  <Route
path="appointments"
element={<AppointmentForm/>}
/>

<Route
path="appointment-list"
element={<AppointmentList/>}
/>

<Route
path="queue-management"
element={<QueueManagement />}
/>
    <Route path="visit-form" element={<VisitForm />} />
    <Route path="patient-visits-viewer" element={<PatientVisitsViewer />} />
     <Route path="UpdatePatientStatus" element={<UpdateVisitStatusPage />} /> 
    <Route path="IPDAdmissionForm" element={<IPDAdmissionForm />} />
    <Route path="ProcedureForm" element={<ProcedureForm />} />
    <Route path="AnesthesiaForm" element={<AnesthesiaForm/>}/>
    <Route path="ViewAnesthesiaForm" element={<ViewAnesthesiaRecord />} />
    <Route path="LabourRoom" element={<LabourRoom />} />
    <Route path="ViewLabourRoom" element={<LabourRoomDetailViewer />} />
    <Route path="Billing" element={<CreateBillForm />} />
    <Route path="ViewBill" element={<ViewBill />} />
    <Route path="PaymentForm" element={<PaymentForm />} />
    <Route path="DischargePatient" element={<DischargePatient />} />
    <Route path="BillPaymentHistory" element={<BillPaymentHistory />} />

    {/* <Route path="create-sonography" element={<CreateSonography />} /> */}
  </Routes>
);
const InventoryRoutes =()=>(
  <Routes>
<Route path="inventory/InventoryForm" element={<InventoryForm />} />
  <Route path="inventory/InventoryList" element={<InventoryList />} />
  <Route path="inventory/RecordTransactionForm" element={<RecordTransactionForm />} />
  <Route path="inventory/TransactionHistoryForm" element={<TransactionHistoryForm />} /> 
  </Routes>

)



  return (
    <>
  <SocketContext/>
    <Routes>
    <Route element={<ProtectedRoute role="ADMIN" />}>
    <Route
        path="/admin-dashboard"
         element={<AdminDashboard />} 
      >
       <Route path="reports">
    <Route path="opd-register" element={<OPDReportPage />} />
    <Route path="ipd-register" element={<IPDReportPage />} />
    <Route path="monthly-lab-report" element={<MonthlyLabReport/>}/>
  </Route>   
  <Route index element={<AdminHome />} /> {/* Default dashboard home */}
        <Route path="add-user" element={<AddUser />} />
        <Route path="view-user/:type" element={<ViewUsers />} />
         <Route path="specialty" element={<AddSpeciality />} />
          <Route path="ViewSpecialty" element={<ViewSpecialty />} />
                   <Route path="department" element={<AddDepartment />} />
                    <Route path="ViewDepartment" element={<ViewDepartment />} />
                   <Route path="labourRoom" element={<AddLabour />} />
                     <Route path="visit-room" element={<VisitRoom />} />
                         <Route path="Room-Category" element={<RoomCategory />} />
                     <Route path="visitRoom" element={<VisitRoomCategory />} />
                      <Route path="Ward" element={<AddWard />} />
                     <Route path="visitWard" element={<VisitWard />} />
                    <Route path="procedure" element={<Procedure />} />
                     <Route path="view-procedure" element={<ViewProcedure />} /> 
                     <Route path="manualCharge" element={<AddManualCharge />} />
                     <Route path="view-manualCharge" element={<ViewManualCharge/>} />  
                      <Route path="partner" element={<AddRefferalPartner />} />
                     <Route path="view-partners" element={<ViewRefferalPartner/>} />  
                       <Route path="operation-theatre" element={<AddOperationTheatre />} />
                     <Route path="view-operation-theatre" element={<ViewOperationTheatre/>} />          
                    <Route path="receptionist/*" element={<ReceptionistRoutes />} />
              <Route path="nurse/*">
  <Route path="NurseIPDAdmissionList" element={<NurseIPDAdmissionList />} />
  <Route path="DailyReports" element={<DailyReports />} />
  <Route path="ViewDailyReports" element={<ViewDailyReports />} />
  <Route path="NurseScheduledProcedures" element={<NurseScheduledProcedures />} />
</Route>
<Route path ="inventory/*" element={<InventoryRoutes/>}/>
{/* {/* <Route path="inventory/InventoryForm" element={<InventoryForm />} />
  <Route path="inventory/InventoryList" element={<InventoryList />} />
  <Route path="inventory/RecordTransactionForm" element={<RecordTransactionForm />} />
  <Route path="inventory/TransactionHistoryForm" element={<TransactionHistoryForm />} /> */}
  
{/*       
      <Route path="doctor/*">
      
  <Route index element={<DoctorDashboardHome />} />
  <Route path="home" element={<DoctorDashboardHome />} />
  <Route path="ConsultationForm/:visitId" element={<OPDConsultationForm />} />
  <Route path="PreviousConsultantPatient/:patientId" element={<PreviousConsultations />} />
</Route> */}

      </Route>
      </Route>
      <Route>
  <Route path="/lab-dashboard" element={<LabDashboard/>}>

  <Route index element={<AllTests />} />

  <Route path="tests" element={<AllTests/>} />

  <Route path="add-test" element={<AddTest/>} />

  <Route path="payments" element={<LabPayment/>} />

  <Route path="pending-tests" element={<PendingTests/>} />

</Route> 
 <Route
  path="/receptionist-dashboard"element={<ReceptionistDashboard />}
>
  <Route path="patient-form" element={<PatientForm/>} />
   <Route path="viewPatient" element={<ViewPatient/>} />
      <Route path="visit-form" element={<VisitForm/>} />
        <Route
path="appointments"
element={<AppointmentForm/>}
/>

<Route
path="appointment-list"
element={<AppointmentList/>}
/>

<Route
path="queue-management"
element={<QueueManagement />}
/>
       <Route path="patient-visits-viewer" element={<PatientVisitsViewer/>} />
 <Route path="UpdatePatientStatus" element={<UpdateVisitStatusPage/>} /> 
<Route path="IPDAdmissionForm" element={<IPDAdmissionForm/>} />
<Route path="IPDAdmissionList/:patientId" element={<IPDAdmissionList />} />
 <Route path="IPDAdmissionList" element={<IPDAdmissionList />} />

<Route path="ProcedureForm" element={<ProcedureForm/>} />
<Route path="AnesthesiaForm" element={<AnesthesiaForm />} />
 
<Route path="ViewAnesthesiaForm" element={<ViewAnesthesiaRecord />} />

 <Route path="LabourRoom" element={<LabourRoom />} />

<Route path="ViewLabourRoom" element={<LabourRoomDetailViewer/>} />
<Route path="DischargePatient" element={<DischargePatient/>} />
<Route path="Billing" element={<CreateBillForm/>} />
<Route path='ViewBill' element={<ViewBill/>}/>
<Route path ="PaymentForm" element={<PaymentForm/>}/>
<Route path ="BillPaymentHistory" element ={<BillPaymentHistory/>}/>




















{/* 
<Route path="create-sonography" element={<CreateSonography />} />

<Route path="sonography-list" element={<SonographyList />} />

  {/* ✅ YE ADD KARO */}
  {/* <Route path="completeScan/:id" element={<CompleteScan />} />
 */} 

</Route>
     </Route>
  <Route  element={<ProtectedRoute role="DOCTOR" />} >
    <Route path="/doctor-dashboard"  element={<DoctorDashboard />}>
 <Route index element={<DoctorDashboardHome />} />
<Route path="home" element={<DoctorDashboardHome />} />
   <Route index element={<OPDConsultationForm />} />
   
   <Route path="ConsultationForm/:visitId" element={<OPDConsultationForm />} />
    <Route path="PreviousConsultantPatient/:patientId" element={<PreviousConsultations />} />  


{/* <Route
  path="/sonography-dashboard"
  element={<SonographyDashboard />}
/> */}


</Route>
   </Route> 

<Route  element={<ProtectedRoute role="STAFF" />} >
<Route path="/nurse-dashboard"  element={<NurseDashboard />}>
<Route path ="NurseIPDAdmissionList" element ={<NurseIPDAdmissionList/>}/>
<Route path ="DailyReports" element ={<DailyReports/>}/>
<Route path="ViewDailyReports" element={<ViewDailyReports />} />
<Route path ="NurseScheduledProcedures" element={<NurseScheduledProcedures/>}/>
</Route>
</Route>
<Route element={<ProtectedRoute role="STAFF" />}>

{/* <Route path="/sonography-dashboard" element={<SonographyDashboard />} /> */}

<Route
  path="/sonography-dashboard"
  element={<SonographyDashboard />}
/>


<Route
  path="/radiology-dashboard"
  element={<RadiologyDashboard />}
/>



{/* <Route path="/sonography-dashboard" element={<SonographyDashboard />}>

  <Route
    path="create-sonography"
    element={<CreateSonography />}
  />

  <Route
    path="sonography-list"
    element={<SonographyList />}
  />

  <Route
    path="completeScan/:id"
    element={<CompleteScan />}
  />

</Route> */}



<Route path="/inventoryManager-dashboard"  element={<InventoryManagerDashboard />} >
<Route path ="InventoryForm" element ={<InventoryForm/>}/>
<Route path ="InventoryList" element ={<InventoryList/>}/>
<Route path="inventory/edit/:id" element={<EditInventoryForm />} />
<Route path ="RecordTransactionForm" element={<RecordTransactionForm/>}/>
<Route path ="TransactionHistoryForm" element={<TransactionHistoryForm/>}/>


</Route>

</Route>




        {/* PATIENT DASHBOARD */}
  <Route
          path="/patient-register"
          element={<PatientRegister/>}
        />
        <Route
          path="/patient-dashboard"
          element={<PatientDashboard/>}
        />

        <Route
          path="/patient-dashboard/book-appointment"
          element={<BookAppointMent/>}
        />

        <Route
          path="/patient-dashboard/my-appointments"
          element={<MyAppointment/>}
        />

 


      <Route path="/" element={<Home />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
    
        <ToastContainer position="top-right" autoClose={3000} />
</>
  );
};

export default App;