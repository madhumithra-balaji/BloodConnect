
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function RecipientDashboard() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    patient_name: "",
    hospital_name: "",
    blood_group: "",
    units: "1",
    contact_phone: "",
    location: "",
    required_by: "",
    urgency: "Normal",
  });

  useEffect(() => {
    checkRecipient();
  }, []);

  const checkRecipient = async () => {
    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        navigate("/");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .single();

      if (error) throw error;

      if (data.role !== "recipient") {
        navigate(
          data.role === "admin"
            ? "/admin-dashboard"
            : "/donor-dashboard"
        );
        return;
      }

      setProfile(data);

      setFormData((previous) => ({
        ...previous,
        patient_name: data.full_name || "",
        contact_phone: data.phone || "",
        location: data.location || "",
      }));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (
      !formData.patient_name.trim() ||
      !formData.hospital_name.trim() ||
      !formData.blood_group ||
      !formData.contact_phone.trim() ||
      !formData.location.trim() ||
      !formData.required_by
    ) {
      setMessage("Please fill in all required fields.");
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.contact_phone.trim())) {
      setMessage("Please enter a valid 10-digit contact number.");
      return;
    }

    const units = Number(formData.units);

    if (!Number.isInteger(units) || units < 1 || units > 20) {
      setMessage("Units must be between 1 and 20.");
      return;
    }

    try {
      setSubmitting(true);

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error("Please log in again.");
      }

      const { error } = await supabase
        .from("blood_requests")
        .insert({
          requester_id: authData.user.id,
          patient_name: formData.patient_name.trim(),
          hospital_name: formData.hospital_name.trim(),
          blood_group: formData.blood_group,
          units,
          contact_phone: formData.contact_phone.trim(),
          location: formData.location.trim(),
          required_by: formData.required_by,
          urgency: formData.urgency,
        });

      if (error) throw error;

      setMessage("Blood request submitted successfully!");

      setFormData({
        patient_name: profile?.full_name || "",
        hospital_name: "",
        blood_group: "",
        units: "1",
        contact_phone: profile?.phone || "",
        location: profile?.location || "",
        required_by: "",
        urgency: "Normal",
      });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return <div className="history-loading">Loading recipient dashboard...</div>;
  }

  return (
    <div className="recipient-dashboard">

      <aside className="recipient-sidebar">
        <div>
          <h2>✚ BloodConnect</h2>
          <p>Recipient Portal</p>
        </div>

        <nav>
            <button onClick={() => navigate("/find-donors")}>
  Find Donors
</button>
<button onClick={() => navigate("/recipient-notifications")}>
  My Notifications
</button>
          <button
            className="active"
            onClick={() => navigate("/recipient-dashboard")}
          >
            ♥ Request Blood
          </button>

          <button onClick={() => navigate("/recipient-requests")}>
            ☷ My Blood Requests
          </button>
        </nav>

        <button className="recipient-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="recipient-main">

        <header className="recipient-header">
          <div>
            <h1>Blood Request</h1>
            <p>Submit your blood requirement.</p>
          </div>

          <div className="recipient-user">
            <div className="recipient-avatar">
              {profile?.full_name?.charAt(0)?.toUpperCase() || "R"}
            </div>
            <span>{profile?.full_name || "Recipient"}</span>
          </div>
        </header>

        <section className="recipient-banner">
          <div>
            <span className="recipient-eyebrow">RECIPIENT PORTAL</span>
            <h2>Welcome, {profile?.full_name || "Recipient"}!</h2>
            <p>
              Submit your patient's blood requirement.
              Our administration team will review your request.
            </p>
          </div>
          <div className="recipient-banner-icon">✚</div>
        </section>

        <section className="recipient-form-card">

          <div className="recipient-section-heading">
            <div>
              <h2>Blood Requirement Details</h2>
              <p>Enter the patient's information accurately.</p>
            </div>
            <span className="recipient-required">* Required fields</span>
          </div>

          {message && (
            <div className="recipient-message">{message}</div>
          )}

          <form onSubmit={handleSubmit} className="recipient-form">

            <div className="recipient-form-grid">

              <div className="recipient-form-group">
                <label>Patient Name *</label>
                <input
                  name="patient_name"
                  value={formData.patient_name}
                  onChange={handleChange}
                  placeholder="Enter patient name"
                  required
                />
              </div>

              <div className="recipient-form-group">
                <label>Hospital Name *</label>
                <input
                  name="hospital_name"
                  value={formData.hospital_name}
                  onChange={handleChange}
                  placeholder="Enter hospital name"
                  required
                />
              </div>

              <div className="recipient-form-group">
                <label>Blood Group *</label>
                <select
                  name="blood_group"
                  value={formData.blood_group}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select blood group</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                    (group) => (
                      <option key={group} value={group}>{group}</option>
                    )
                  )}
                </select>
              </div>

              <div className="recipient-form-group">
                <label>Units Required *</label>
                <input
                  type="number"
                  name="units"
                  min="1"
                  max="20"
                  value={formData.units}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="recipient-form-group">
                <label>Contact Number *</label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength="10"
                  required
                />
              </div>

              <div className="recipient-form-group">
                <label>Location *</label>
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter area or city"
                  required
                />
              </div>

              <div className="recipient-form-group">
                <label>Required By *</label>
                <input
                  type="date"
                  name="required_by"
                  min={new Date().toLocaleDateString("en-CA")}
                  value={formData.required_by}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="recipient-form-group">
                <label>Urgency Level *</label>
                <select
                  name="urgency"
                  value={formData.urgency}
                  onChange={handleChange}
                >
                  <option value="Normal">Normal</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

            </div>

            <div className="recipient-form-footer">
              <p>Please verify all details before submitting.</p>

              <button
                type="submit"
                disabled={submitting}
                className="recipient-submit-button"
              >
                {submitting ? "Submitting..." : "Submit Blood Request →"}
              </button>
            </div>

          </form>
        </section>

        <footer className="recipient-footer">
          BloodConnect © 2026 | Care. Connect. Save Lives.
        </footer>

      </main>
    </div>
  );
}

export default RecipientDashboard;
