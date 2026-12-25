
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function DonorDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [activeSection, setActiveSection] = useState("dashboard");

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    blood_group: "",
    location: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          navigate("/", { replace: true });
          return;
        }

        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (error) throw error;

        if (data.role !== "donor") {
          navigate(
            data.role === "admin"
              ? "/admin-dashboard"
              : "/recipient-dashboard",
            { replace: true }
          );
          return;
        }

        setProfile(data);

        setFormData({
          full_name: data.full_name || "",
          phone: data.phone || "",
          blood_group: data.blood_group || "",
          location: data.location || "",
        });
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // Sidebar navigation
  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!formData.full_name.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    try {
      setSaving(true);

      const { data, error } = await supabase
        .from("profiles")
        .update({
          full_name: formData.full_name.trim(),
          phone: formData.phone.trim(),
          blood_group: formData.blood_group || null,
          location: formData.location.trim(),
        })
        .eq("id", profile.id)
        .select()
        .single();

      if (error) throw error;

      setProfile(data);
      setIsEditing(false);
      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAvailability = async () => {
    setMessage("");

    try {
      setSaving(true);

      const newStatus = !profile.is_available;

      const { data, error } = await supabase
        .from("profiles")
        .update({ is_available: newStatus })
        .eq("id", profile.id)
        .select()
        .single();

      if (error) throw error;

      setProfile(data);

      setMessage(
        newStatus
          ? "You are now available for blood donation!"
          : "You are now unavailable for blood donation."
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    navigate("/", { replace: true });
  };

  if (loading) {
    return <div className="dashboard-main">Loading your dashboard...</div>;
  }

  if (!profile) {
    return (
      <div className="dashboard-main">
        <h2>Unable to load your profile</h2>
        <p>{message || "Please sign in again."}</p>
        <button onClick={handleLogout}>Return to Login</button>
      </div>
    );
  }

  return (
    <div className="donor-dashboard">

      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">✚ BloodConnect</div>

        <nav>
          <button
            type="button"
            className={activeSection === "dashboard" ? "active" : ""}
            onClick={() => {
              setActiveSection("dashboard");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Dashboard
          </button>

          <button
            type="button"
            className={activeSection === "profile-section" ? "active" : ""}
            onClick={() => scrollToSection("profile-section")}
          >
            My Profile
          </button>

          <button
            type="button"
            onClick={() => navigate("/donation-history")}
          >
            Donation History
          </button>

          <button
            type="button"
            className={activeSection === "availability-section" ? "active" : ""}
            onClick={() => scrollToSection("availability-section")}
          >
            Availability
          </button>
        </nav>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <main className="dashboard-main" id="dashboard">

        <header className="dashboard-header">
          <div>
            <h1>Donor Dashboard</h1>
            <p>Welcome back, {profile.full_name}!</p>
          </div>

          <div className="donor-avatar">
            {profile.full_name?.charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <h2>Every Drop Counts!</h2>
            <p>
              Your willingness to donate blood can
              give someone another chance at life.
            </p>
          </div>
          <span>❤️</span>
        </section>

        <section className="dashboard-stats">
          <div className="stat-card">
            <span>🩸</span>
            <h3>0</h3>
            <p>Total Donations</p>
          </div>

          <div className="stat-card">
            <span>❤️</span>
            <h3>0</h3>
            <p>Lives Impacted</p>
          </div>

          <div className="stat-card">
            <span>📅</span>
            <h3>--</h3>
            <p>Last Donation</p>
          </div>
        </section>

        {/* My Profile */}
        <section
          className="dashboard-section"
          id="profile-section"
        >
          <div className="profile-heading">
            <h2>My Donor Profile</h2>

            {!isEditing && (
              <button
                type="button"
                className="availability-button"
                onClick={() => {
                  setFormData({
                    full_name: profile.full_name || "",
                    phone: profile.phone || "",
                    blood_group: profile.blood_group || "",
                    location: profile.location || "",
                  });
                  setMessage("");
                  setIsEditing(true);
                }}
              >
                Edit Profile
              </button>
            )}
          </div>

          {isEditing ? (
            <form
              className="profile-card profile-edit-form"
              onSubmit={handleSaveProfile}
            >
              <label>Full Name</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleChange}
              />

              <label>Blood Group</label>
              <select
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
              >
                <option value="">Select blood group</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                  (group) => (
                    <option key={group} value={group}>{group}</option>
                  )
                )}
              </select>

              <label>Location</label>
              <input
                type="text"
                name="location"
                placeholder="Enter your city or area"
                value={formData.location}
                onChange={handleChange}
              />

              <div className="profile-actions">
                <button
                  type="submit"
                  className="availability-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setIsEditing(false);
                    setMessage("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-card">
              <p><strong>Name:</strong> {profile.full_name}</p>
              <p><strong>Email:</strong> {profile.email}</p>
              <p><strong>Blood Group:</strong> {profile.blood_group || "Not added yet"}</p>
              <p><strong>Location:</strong> {profile.location || "Not added yet"}</p>
              <p><strong>Phone:</strong> {profile.phone || "Not added yet"}</p>
            </div>
          )}

          {message && (
            <p className="form-message" role="status">{message}</p>
          )}
        </section>

        {/* Availability */}
        <section
          className="dashboard-section"
          id="availability-section"
        >
          <h2>Donation Availability</h2>

          <div className="availability-card">
            <p>
              Current status:{" "}
              <strong>
                {profile.is_available ? "Available" : "Unavailable"}
              </strong>
            </p>

            <p>
              Keep your availability updated so people
              can connect with you when blood is needed.
            </p>

            <button
              type="button"
              className="availability-button"
              onClick={handleAvailability}
              disabled={saving}
            >
              {saving
                ? "Updating..."
                : profile.is_available
                  ? "Mark as Unavailable"
                  : "Mark as Available"}
            </button>
          </div>
        </section>

      </main>
    </div>
  );
}

export default DonorDashboard;
