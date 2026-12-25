
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function ManageDonors() {
  const navigate = useNavigate();

  const [donors, setDonors] = useState([]);
  const [search, setSearch] = useState("");
  const [bloodFilter, setBloodFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchDonors = async () => {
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

        // Verify that the logged-in user is an admin
        const { data: adminData, error: adminError } =
          await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        if (adminError) throw adminError;

        if (adminData.role !== "admin") {
          navigate("/donor-dashboard", { replace: true });
          return;
        }

        // Fetch all donor profiles
        const { data, error } = await supabase
          .from("profiles")
          .select(
            "id, full_name, email, phone, blood_group, location, is_available, created_at"
          )
          .eq("role", "donor")
          .order("created_at", { ascending: false });

        if (error) throw error;

        setDonors(data || []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDonors();
  }, [navigate]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    navigate("/", { replace: true });
  };

  // Search and filter donors
  const filteredDonors = useMemo(() => {
    return donors.filter((donor) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (donor.full_name || "").toLowerCase().includes(searchText) ||
        (donor.email || "").toLowerCase().includes(searchText) ||
        (donor.phone || "").includes(searchText);

      const matchesBlood =
        bloodFilter === "All" ||
        donor.blood_group === bloodFilter;

      return matchesSearch && matchesBlood;
    });
  }, [donors, search, bloodFilter]);

  const availableCount = donors.filter(
    (donor) => donor.is_available
  ).length;

  const unavailableCount = donors.length - availableCount;

  if (loading) {
    return (
      <div className="manage-donors-loading">
        Loading donor information...
      </div>
    );
  }

  return (
    <div className="donor-dashboard manage-donors-page">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          ✚ BloodConnect
        </div>

        <nav>
          <button onClick={() => navigate("/admin-dashboard")}>
            Dashboard
          </button>

          <button className="active">
            Manage Donors
          </button>

          <button onClick={() => navigate("/manage-donations")}>
            Donation Records
          </button>

          <button onClick={() => navigate("/blood-requests")}>
            Blood Requests
          </button>

          <button>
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
      <main className="dashboard-main manage-donors-main">

        <header className="dashboard-header">
          <div>
            <h1>Manage Donors</h1>
            <p>View and manage registered donor information.</p>
          </div>

          <div className="donor-avatar">A</div>
        </header>

        {/* Banner */}
        <section className="history-banner">
          <div>
            <h2>Registered Donors</h2>
            <p>
              Find donors, check their blood groups and
              view their availability.
            </p>
          </div>

          <span>👥</span>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">

          <div className="stat-card">
            <span>👥</span>
            <h3>{donors.length}</h3>
            <p>Total Donors</p>
          </div>

          <div className="stat-card">
            <span>✅</span>
            <h3>{availableCount}</h3>
            <p>Available Donors</p>
          </div>

          <div className="stat-card">
            <span>⏳</span>
            <h3>{unavailableCount}</h3>
            <p>Unavailable Donors</p>
          </div>

        </section>

        {/* Search and Filter */}
        <section className="manage-donor-section">

          <div className="manage-donor-heading">
            <div>
              <h2>Donor Directory</h2>
              <p>
                Showing {filteredDonors.length} of {donors.length} donors
              </p>
            </div>
          </div>

          <div className="manage-donor-controls">

            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={bloodFilter}
              onChange={(e) => setBloodFilter(e.target.value)}
            >
              <option value="All">All Blood Groups</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>

          </div>

          {message && (
            <p className="form-message">{message}</p>
          )}

          {/* Donor Cards */}
          {filteredDonors.length === 0 ? (
            <div className="history-empty">
              <div className="empty-icon">🔍</div>
              <h3>No Donors Found</h3>
              <p>
                Try changing your search or blood-group filter.
              </p>
            </div>
          ) : (
            <div className="manage-donor-list">

              {filteredDonors.map((donor) => (
                <div className="manage-donor-card" key={donor.id}>

                  <div className="manage-donor-avatar">
                    {donor.full_name?.charAt(0).toUpperCase() || "D"}
                  </div>

                  <div className="manage-donor-details">
                    <h3>{donor.full_name}</h3>

                    <p>
                      <strong>Email:</strong>{" "}
                      {donor.email || "Not added"}
                    </p>

                    <p>
                      <strong>Phone:</strong>{" "}
                      {donor.phone || "Not added"}
                    </p>

                    <p>
                      <strong>Blood Group:</strong>{" "}
                      <span className="manage-blood-group">
                        {donor.blood_group || "Not added"}
                      </span>
                    </p>

                    <p>
                      <strong>Location:</strong>{" "}
                      {donor.location || "Not added"}
                    </p>
                  </div>

                  <span
                    className={`manage-donor-status ${
                      donor.is_available ? "available" : "unavailable"
                    }`}
                  >
                    {donor.is_available ? "Available" : "Unavailable"}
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

export default ManageDonors;
