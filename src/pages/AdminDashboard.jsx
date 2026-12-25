
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [donors, setDonors] = useState([]);

  const [donationCount, setDonationCount] = useState(0);
  const [requestCount, setRequestCount] = useState(0);
  const [pendingRequestCount, setPendingRequestCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        // 1. Get logged-in user
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          navigate("/", { replace: true });
          return;
        }

        // 2. Verify admin role
        const { data: adminData, error: adminError } =
          await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        if (adminError) throw adminError;

        if (adminData.role !== "admin") {
          navigate("/donor-dashboard", { replace: true });
          return;
        }

        setAdmin(adminData);

        // 3. Fetch registered donors
        const { data: donorData, error: donorError } =
          await supabase
            .from("profiles")
            .select("*")
            .eq("role", "donor")
            .order("created_at", { ascending: false });

        if (donorError) throw donorError;

        setDonors(donorData || []);

        // 4. Fetch total donation count
        const {
          count: donations,
          error: donationError,
        } = await supabase
          .from("donations")
          .select("id", { count: "exact", head: true });

        if (donationError) throw donationError;

        setDonationCount(donations || 0);

        // 5. Fetch total blood request count
        const {
          count: requests,
          error: requestError,
        } = await supabase
          .from("blood_requests")
          .select("id", { count: "exact", head: true });

        if (requestError) throw requestError;

        setRequestCount(requests || 0);

        // 6. Fetch pending blood request count
        const {
          count: pendingRequests,
          error: pendingError,
        } = await supabase
          .from("blood_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "Pending");

        if (pendingError) throw pendingError;

        setPendingRequestCount(pendingRequests || 0);

      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [navigate]);

  // Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    navigate("/", { replace: true });
  };

  if (loading) {
    return (
      <div className="dashboard-main">
        Loading Admin Dashboard...
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="dashboard-main">
        <h2>Unable to load Admin Dashboard</h2>
        <p>{message || "Please sign in again."}</p>
        <button onClick={handleLogout}>
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div className="donor-dashboard">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          ✚ BloodConnect
        </div>

        <nav>
  <button
    type="button"
    className="active"
    onClick={() => navigate("/admin-dashboard")}
  >
    Dashboard
  </button>

          <button onClick={() => navigate("/manage-donors")}>
  Manage Donors
</button>

          <button onClick={() => navigate("/manage-donations")}>
            Donation Records
          </button>

          <button onClick={() => navigate("/blood-requests")}>
            Blood Requests
          </button>

          <button onClick={() => navigate("/notifications")}>
  Notifications
</button>
        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {admin.full_name}!</p>
          </div>

          <div className="donor-avatar">
            {admin.full_name?.charAt(0).toUpperCase() || "A"}
          </div>
        </header>

        {/* Welcome Banner */}
        <section className="history-banner">
          <div>
            <h2>Welcome to BloodConnect Administration</h2>
            <p>
              Manage donors, monitor donations and help
              connect people in need of blood.
            </p>
          </div>

          <span>❤️</span>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">

          <div className="stat-card">
            <span>👥</span>
            <h3>{donors.length}</h3>
            <p>Registered Donors</p>
          </div>

          <div className="stat-card">
            <span>🩸</span>
            <h3>{donationCount}</h3>
            <p>Donation Records</p>
          </div>

          <div className="stat-card">
            <span>📋</span>
            <h3>{requestCount}</h3>
            <p>Blood Requests</p>
          </div>

          <div className="stat-card">
            <span>⏳</span>
            <h3>{pendingRequestCount}</h3>
            <p>Pending Requests</p>
          </div>

        </section>

        {/* Donor List */}
        <section className="dashboard-section">

          <div className="history-title">
            <div>
              <h2>Registered Donors</h2>
              <p>Donors registered in BloodConnect.</p>
            </div>
          </div>

          {message && (
            <p className="form-message">
              {message}
            </p>
          )}

          {donors.length === 0 ? (
            <div className="history-empty">
              <div className="empty-icon">👥</div>

              <h3>No Donors Found</h3>

              <p>
                Registered donor accounts will appear here.
              </p>
            </div>
          ) : (
            <div className="admin-donor-list">

              {donors.map((donor) => (
                <div
                  className="admin-donor-card"
                  key={donor.id}
                >

                  <div className="admin-donor-avatar">
                    {donor.full_name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="admin-donor-info">
                    <h3>{donor.full_name}</h3>

                    <p>{donor.email}</p>

                    <p>
                      Blood Group:{" "}
                      <strong>
                        {donor.blood_group || "Not added"}
                      </strong>
                    </p>
                  </div>

                  <span
                    className={`history-status ${
                      donor.is_available
                        ? "completed"
                        : "cancelled"
                    }`}
                  >
                    {donor.is_available
                      ? "Available"
                      : "Unavailable"}
                  </span>

                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
