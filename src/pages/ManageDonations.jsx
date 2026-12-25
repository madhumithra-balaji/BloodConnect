
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function ManageDonations() {
  const navigate = useNavigate();

  const [donors, setDonors] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    donor_id: "",
    donation_date: "",
    hospital_name: "",
    blood_group: "",
    status: "Completed",
  };

  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { user }, error: userError } =
          await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          navigate("/", { replace: true });
          return;
        }

        const { data: admin, error: adminError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (adminError) throw adminError;

        if (admin.role !== "admin") {
          navigate("/donor-dashboard", { replace: true });
          return;
        }

        const { data: donorData, error: donorError } = await supabase
          .from("profiles")
          .select("id, full_name, email, blood_group")
          .eq("role", "donor")
          .order("full_name");

        if (donorError) throw donorError;

        const { data: donationData, error: donationError } =
          await supabase
            .from("donations")
            .select("*")
            .order("donation_date", { ascending: false });

        if (donationError) throw donationError;

        setDonors(donorData || []);
        setDonations(donationData || []);

      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "donor_id") {
      const selectedDonor = donors.find(
        (donor) => donor.id === value
      );

      setFormData((previous) => ({
        ...previous,
        donor_id: value,
        blood_group: selectedDonor?.blood_group || "",
      }));
      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (
      !formData.donor_id ||
      !formData.donation_date ||
      !formData.hospital_name.trim() ||
      !formData.blood_group
    ) {
      setMessage("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      const record = {
        donor_id: formData.donor_id,
        donation_date: formData.donation_date,
        hospital_name: formData.hospital_name.trim(),
        blood_group: formData.blood_group,
        status: formData.status,
      };

      if (editingId) {
        const { data, error } = await supabase
          .from("donations")
          .update(record)
          .eq("id", editingId)
          .select()
          .single();

        if (error) throw error;

        setDonations((previous) =>
          previous
            .map((item) => item.id === editingId ? data : item)
            .sort((a, b) =>
              b.donation_date.localeCompare(a.donation_date)
            )
        );

        setMessage("Donation record updated successfully!");
        setEditingId(null);

      } else {
        const { data, error } = await supabase
          .from("donations")
          .insert([record])
          .select()
          .single();

        if (error) throw error;

        setDonations((previous) =>
          [data, ...previous].sort((a, b) =>
            b.donation_date.localeCompare(a.donation_date)
          )
        );

        setMessage("Donation record added successfully!");
      }

      setFormData(initialForm);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (donation) => {
    setEditingId(donation.id);

    setFormData({
      donor_id: donation.donor_id,
      donation_date: donation.donation_date,
      hospital_name: donation.hospital_name,
      blood_group: donation.blood_group || "",
      status: donation.status,
    });

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(initialForm);
    setMessage("Editing cancelled.");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this donation record?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setMessage("");

      const { error } = await supabase
        .from("donations")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setDonations((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (editingId === id) {
        handleCancelEdit();
      }

      setMessage("Donation record deleted successfully!");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/", { replace: true });
  };

  if (loading) {
    return (
      <div className="dashboard-main">
        Loading donation management...
      </div>
    );
  }

  return (
    <div className="donor-dashboard">
      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          ✚ BloodConnect
        </div>

        <nav>
          <button onClick={() => navigate("/admin-dashboard")}>
            Dashboard
          </button>

          <button onClick={() => navigate("/admin-dashboard")}>
            Manage Donors
          </button>

          <button className="active">
            Donation Records
          </button>

          <button>Blood Requests</button>
          <button>Notifications</button>
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Donation Management</h1>
            <p>Manage and maintain donor donation records.</p>
          </div>
          <div className="donor-avatar">🩸</div>
        </header>

        <section className="history-banner">
          <div>
            <h2>Manage Donation Records</h2>
            <p>
              Record verified donations and maintain
              accurate donation history.
            </p>
          </div>
          <span>❤️</span>
        </section>

        <section className="dashboard-stats">
          <div className="stat-card">
            <span>🩸</span>
            <h3>{donations.length}</h3>
            <p>Total Records</p>
          </div>

          <div className="stat-card">
            <span>✅</span>
            <h3>
              {donations.filter(
                (item) => item.status === "Completed"
              ).length}
            </h3>
            <p>Completed Donations</p>
          </div>

          <div className="stat-card">
            <span>👥</span>
            <h3>{donors.length}</h3>
            <p>Registered Donors</p>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>
            {editingId ? "Edit Donation Record" : "Add Donation Record"}
          </h2>

          <form
            className="profile-card profile-edit-form"
            onSubmit={handleSubmit}
          >
            <label>Select Donor</label>
            <select
              name="donor_id"
              value={formData.donor_id}
              onChange={handleChange}
              required
            >
              <option value="">Choose a donor</option>
              {donors.map((donor) => (
                <option key={donor.id} value={donor.id}>
                  {donor.full_name} ({donor.email})
                </option>
              ))}
            </select>

            <label>Donation Date</label>
            <input
              type="date"
              name="donation_date"
              value={formData.donation_date}
              onChange={handleChange}
              required
            />

            <label>Hospital / Donation Centre</label>
            <input
              type="text"
              name="hospital_name"
              placeholder="Enter hospital name"
              value={formData.hospital_name}
              onChange={handleChange}
              required
            />

            <label>Blood Group</label>
            <select
              name="blood_group"
              value={formData.blood_group}
              onChange={handleChange}
              required
            >
              <option value="">Select blood group</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                (group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                )
              )}
            </select>

            <label>Donation Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <button
              type="submit"
              className="availability-button"
              disabled={saving}
            >
              {saving
                ? "Please wait..."
                : editingId
                  ? "Update Donation Record"
                  : "Add Donation Record"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-edit-button"
                onClick={handleCancelEdit}
                disabled={saving}
              >
                Cancel Editing
              </button>
            )}
          </form>

          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}
        </section>

        <section className="dashboard-section">
          <h2>Recent Donation Records</h2>

          {donations.length === 0 ? (
            <div className="history-empty">
              <h3>No Donation Records Yet</h3>
              <p>New donation records will appear here.</p>
            </div>
          ) : (
            <div className="history-list">
              {donations.map((donation) => {
                const donor = donors.find(
                  (item) => item.id === donation.donor_id
                );

                return (
                  <div className="history-card" key={donation.id}>
                    <div className="history-icon">🩸</div>

                    <div className="history-details">
                      <h3>{donor?.full_name || "Donor"}</h3>
                      <p>{donation.hospital_name}</p>
                      <p>
                        Date: {donation.donation_date} | Blood Group:{" "}
                        {donation.blood_group}
                      </p>
                    </div>

                    <span
                      className={`history-status ${donation.status.toLowerCase()}`}
                    >
                      {donation.status}
                    </span>

                    <div className="donation-actions">
                      <button
                        type="button"
                        className="edit-donation-button"
                        onClick={() => handleEdit(donation)}
                        disabled={saving}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-donation-button"
                        onClick={() => handleDelete(donation.id)}
                        disabled={saving}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ManageDonations;
