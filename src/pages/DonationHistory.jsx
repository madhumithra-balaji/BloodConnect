
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function DonationHistory() {
  const navigate = useNavigate();

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const { data: { user }, error: userError } =
          await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          navigate("/", { replace: true });
          return;
        }

        const { data, error } = await supabase
          .from("donations")
          .select("*")
          .eq("donor_id", user.id)
          .order("donation_date", { ascending: false });

        if (error) throw error;

        setDonations(data || []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, [navigate]);

  const filteredDonations = donations.filter((donation) => {
    const matchesSearch = donation.hospital_name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      donation.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const completedCount = donations.filter(
    (item) => item.status === "Completed"
  ).length;

  const pendingCount = donations.filter(
    (item) => item.status === "Pending"
  ).length;

  const cancelledCount = donations.filter(
    (item) => item.status === "Cancelled"
  ).length;

  if (loading) {
    return (
      <div className="history-loading">
        Loading your donation history...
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
          <button onClick={() => navigate("/donor-dashboard")}>
            Dashboard
          </button>

          <button onClick={() => navigate("/donor-dashboard")}>
            My Profile
          </button>

          <button className="active">
            Donation History
          </button>

          <button onClick={() => navigate("/donor-dashboard")}>
            Availability
          </button>

          <button>
            Notifications
          </button>
        </nav>

        <button
          className="logout-button"
          onClick={async () => {
            await supabase.auth.signOut();
            navigate("/", { replace: true });
          }}
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Donation History</h1>
            <p>Track your contributions and every life you help save.</p>
          </div>

          <div className="donor-avatar">🩸</div>
        </header>

        {/* Welcome Banner */}
        <section className="history-banner">
          <div>
            <h2>Your kindness makes a difference!</h2>
            <p>
              Every blood donation is a valuable contribution
              towards saving lives.
            </p>
          </div>
          <span>❤️</span>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">
          <div className="stat-card">
            <span>🩸</span>
            <h3>{donations.length}</h3>
            <p>Total Donations</p>
          </div>

          <div className="stat-card">
            <span>✅</span>
            <h3>{completedCount}</h3>
            <p>Completed</p>
          </div>

          <div className="stat-card">
            <span>⏳</span>
            <h3>{pendingCount}</h3>
            <p>Pending</p>
          </div>
        </section>

        {/* History Section */}
        <section className="dashboard-section history-section">

          <div className="history-title">
            <div>
              <h2>My Donations</h2>
              <p>All your recorded blood donation activities.</p>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="history-controls">
            <input
              type="text"
              placeholder="Search hospital or donation centre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {message && (
            <p className="form-message">{message}</p>
          )}

          {/* Donation Records */}
          {filteredDonations.length === 0 ? (
            <div className="history-empty">
              <div className="empty-icon">🩸</div>

              <h3>
                {donations.length === 0
                  ? "No Donation Records Yet"
                  : "No Matching Donations"}
              </h3>

              <p>
                {donations.length === 0
                  ? "Your donation records will appear here once they are added by the BloodConnect admin."
                  : "Try changing your search or status filter."}
              </p>

              <button
                className="availability-button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="history-list">
              {filteredDonations.map((donation) => (
                <div className="history-card" key={donation.id}>

                  <div className="history-icon">🩸</div>

                  <div className="history-details">
                    <h3>{donation.hospital_name}</h3>

                    <p>
                      📅 {new Date(
                        donation.donation_date + "T00:00:00"
                      ).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>

                    <p>
                      Blood Group:{" "}
                      <strong>
                        {donation.blood_group || "Not specified"}
                      </strong>
                    </p>
                  </div>

                  <span
                    className={`history-status ${donation.status.toLowerCase()}`}
                  >
                    {donation.status}
                  </span>

                </div>
              ))}
            </div>
          )}

        </section>

        {/* Extra Summary */}
        <section className="history-footer">
          <div>
            <h3>Thank you for being a lifesaver!</h3>
            <p>Your generosity gives hope to those in need.</p>
          </div>
          <span>💗</span>
        </section>

      </main>
    </div>
  );
}

export default DonationHistory;
