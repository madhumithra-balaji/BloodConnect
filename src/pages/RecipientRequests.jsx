
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function RecipientRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        navigate("/");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .single();

      if (profileError) throw profileError;

      if (profile.role !== "recipient") {
        navigate(
          profile.role === "admin"
            ? "/admin-dashboard"
            : "/donor-dashboard"
        );
        return;
      }

      const { data, error } = await supabase
        .from("blood_requests")
        .select("*")
        .eq("requester_id", authData.user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setRequests(data || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const filteredRequests =
    filter === "All"
      ? requests
      : requests.filter((request) => request.status === filter);

  const pending = requests.filter(
    (request) => request.status === "Pending"
  ).length;

  const approved = requests.filter(
    (request) => request.status === "Approved"
  ).length;

  const fulfilled = requests.filter(
    (request) => request.status === "Fulfilled"
  ).length;

  if (loading) {
    return <div className="history-loading">Loading your requests...</div>;
  }

  return (
    <div className="recipient-dashboard">

      <aside className="recipient-sidebar">
        <div>
          <h2>✚ BloodConnect</h2>
          <p>Recipient Portal</p>
        </div>

        <nav>
          <button onClick={() => navigate("/recipient-dashboard")}>
            ♥ Request Blood
          </button>

          <button className="active">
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
            <h1>My Blood Requests</h1>
            <p>Track the status of your submitted blood requirements.</p>
          </div>

          <button
            className="recipient-new-button"
            onClick={() => navigate("/recipient-dashboard")}
          >
            + New Request
          </button>
        </header>

        <section className="recipient-banner">
          <div>
            <span className="recipient-eyebrow">REQUEST TRACKER</span>
            <h2>Your Requests, All in One Place</h2>
            <p>
              Check the latest status of your blood requests.
              The status will update when the administration team reviews them.
            </p>
          </div>

          <div className="recipient-banner-icon">♥</div>
        </section>

        <section className="recipient-stats">

          <div className="recipient-stat-card">
            <span>Total Requests</span>
            <h2>{requests.length}</h2>
          </div>

          <div className="recipient-stat-card">
            <span>Pending</span>
            <h2>{pending}</h2>
          </div>

          <div className="recipient-stat-card">
            <span>Approved</span>
            <h2>{approved}</h2>
          </div>

          <div className="recipient-stat-card">
            <span>Fulfilled</span>
            <h2>{fulfilled}</h2>
          </div>

        </section>

        <section className="recipient-requests-section">

          <div className="recipient-requests-heading">
            <div>
              <h2>Request History</h2>
              <p>View your submitted requests and their current status.</p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Requests</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Fulfilled">Fulfilled</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {message && (
            <div className="recipient-message">{message}</div>
          )}

          {filteredRequests.length === 0 ? (
            <div className="recipient-empty">
              <div>♥</div>
              <h3>No requests found</h3>
              <p>
                {requests.length === 0
                  ? "You have not submitted any blood requests yet."
                  : "There are no requests with this status."}
              </p>

              <button
                onClick={() => navigate("/recipient-dashboard")}
              >
                Submit a Blood Request
              </button>
            </div>
          ) : (
            <div className="recipient-request-list">
              {filteredRequests.map((request) => (
                <article className="recipient-request-card" key={request.id}>

                  <div className="recipient-request-top">
                    <div className="recipient-blood-group">
                      {request.blood_group}
                    </div>

                    <span
                      className={`recipient-status status-${request.status.toLowerCase()}`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <h3>{request.patient_name}</h3>

                  <div className="recipient-request-details">
                    <p>
                      <strong>Hospital:</strong> {request.hospital_name}
                    </p>
                    <p>
                      <strong>Units:</strong> {request.units}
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
                  </div>

                  <div className="recipient-request-date">
                    Submitted on:{" "}
                    {new Date(request.created_at).toLocaleDateString("en-IN")}
                  </div>

                </article>
              ))}
            </div>
          )}

        </section>

        <footer className="recipient-footer">
          BloodConnect © 2026 | Care. Connect. Save Lives.
        </footer>

      </main>
    </div>
  );
}

export default RecipientRequests;
