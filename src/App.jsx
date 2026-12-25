
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import DonorDashboard from "./pages/DonorDashboard";
import DonationHistory from "./pages/DonationHistory";

import AdminDashboard from "./pages/AdminDashboard";
import ManageDonors from "./pages/ManageDonors";
import ManageDonations from "./pages/ManageDonations";
import BloodRequests from "./pages/BloodRequests";
import Notifications from "./pages/Notifications";

import RecipientDashboard from "./pages/RecipientDashboard";
import RecipientRequests from "./pages/RecipientRequests";
import FindDonors from "./pages/FindDonors";
import RecipientNotifications from "./pages/RecipientNotifications";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentication */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Donor */}
        <Route path="/donor-dashboard" element={<DonorDashboard />} />
        <Route path="/donation-history" element={<DonationHistory />} />

        {/* Admin */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/manage-donors" element={<ManageDonors />} />
        <Route path="/manage-donations" element={<ManageDonations />} />
        <Route path="/blood-requests" element={<BloodRequests />} />
        <Route path="/notifications" element={<Notifications />} />

        {/* Recipient */}
        <Route path="/recipient-dashboard" element={<RecipientDashboard />} />
        <Route path="/recipient-requests" element={<RecipientRequests />} />
        <Route path="/find-donors" element={<FindDonors />} />
        <Route path="/recipient-notifications" element={<RecipientNotifications />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
