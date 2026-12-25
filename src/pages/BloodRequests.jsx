
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function BloodRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const fetchRequests = async () => {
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

        const { data, error } = await supabase
          .from("blood_requests")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        setRequests(data || []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [navigate]);

  const handleStatusChange = async (id, status) => {
    try {
      setSavingId(id);
      setMessage("");

      const { data, error } = await supabase
        .from("blood_requests")
        .update({ status })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      setRequests((previous) =>
        previous.map((item) =>
          item.id === id ? data : item
        )
      );

      setMessage("Request status updated successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blood request?"
    );

    if (!confirmed) return;

    try {
      setSavingId(id);
      setMessage("");

      const { error } = await supabase
        .from("blood_requests")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setRequests((previous) =>
        previous.filter((item) => item.id !== id)
      );

      setMessage("Blood request deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSavingId(null);
    }
  };

  const filteredRequests = requests.filter((item) => {
    const matchesSearch = [
      item.patient_name,
      item.hospital_name,
      item.blood_group,
      item.location,
    ].some((value) =>
      value?.toLowerCase().includes(search.toLowerCase())
    );

    const matchesFilter =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/", { replace: true });
  };

  if (loading) {
    return (
      <div className="dashboard-main">
        Loading blood requests...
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

          <button onClick={() => navigate("/manage-donations")}>
            Donation Records
          </button>

          <button className="active">
            Blood Requests
          </button>

          <button>Notifications</button>
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Blood Requests</h1>
            <p>Monitor and manage patient blood requirements.</p>
          </div>
          <div className="donor-avatar">🩸</div>
        </header>

        <section className="history-banner">
          <div>
            <h2>Blood Request Management</h2>
            <p>
              Review incoming requests and update their
              status to coordinate blood availability.
            </p>
          </div>
          <span>❤️</span>
        </section>

        <section className="dashboard-stats">
          <div className="stat-card">
            <span>🩸</span>
            <h3>{requests.length}</h3>
            <p>Total Requests</p>
          </div>

          <div className="stat-card">
            <span>⏳</span>
            <h3>
              {requests.filter(
                (item) => item.status === "Pending"
              ).length}
            </h3>
            <p>Pending Requests</p>
          </div>

          <div className="stat-card">
            <span>✅</span>
            <h3>
              {requests.filter(
                (item) => item.status === "Fulfilled"
              ).length}
            </h3>
            <p>Fulfilled Requests</p>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>All Blood Requests</h2>

          <div className="request-controls">
            <input
              type="text"
              placeholder="Search patient, hospital, blood group..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Fulfilled">Fulfilled</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}

          {filteredRequests.length === 0 ? (
            <div className="history-empty">
              <h3>No Blood Requests Found</h3>
              <p>
                Requests submitted by recipients will appear here.
              </p>
            </div>
          ) : (
            <div className="history-list">
              {filteredRequests.map((request) => (
                <div className="history-card request-card" key={request.id}>
                  <div className="history-icon">🩸</div>

                  <div className="history-details request-details">
                    <h3>{request.patient_name}</h3>

                    <p>
                      <strong>Blood Group:</strong> {request.blood_group}
                      {" · "}
                      <strong>Units:</strong> {request.units}
                    </p>

                    <p>
                      <strong>Hospital:</strong> {request.hospital_name}
                    </p>

                    <p>
                      <strong>Location:</strong> {request.location}
                    </p>

                    <p>
                      <strong>Contact:</strong> {request.contact_phone}
                    </p>

                    <p>
                      <strong>Required by:</strong> {request.required_by}
                    </p>

                    <p>
                      <strong>Urgency:</strong>{" "}
                      <span className={`urgency-${request.urgency.toLowerCase()}`}>
                        {request.urgency}
                      </span>
                    </p>

                    <label className="request-status-label">
                      Request Status
                    </label>

                    <select
                      className="request-status-select"
                      value={request.status}
                      disabled={savingId === request.id}
                      onChange={(e) =>
                        handleStatusChange(request.id, e.target.value)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Fulfilled">Fulfilled</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    className="delete-donation-button"
                    disabled={savingId === request.id}
                    onClick={() => handleDelete(request.id)}
                  >
                    {savingId === request.id ? "Please wait..." : "Delete"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default BloodRequests;
