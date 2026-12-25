
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function RecipientNotifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchNotifications = async () => {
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

        const { data: profile, error: profileError } =
          await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        if (profile.role !== "recipient") {
          navigate("/donor-dashboard", { replace: true });
          return;
        }

        const { data, error } = await supabase
          .from("notifications")
          .select("*")
          .eq("recipient_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        setNotifications(data || []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [navigate]);

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  const markAsRead = async (id) => {
    setMessage("");

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, is_read: true } : item
      )
    );
  };

  const markAllAsRead = async () => {
    setMessage("");

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("recipient_id", (await supabase.auth.getUser()).data.user.id)
      .eq("is_read", false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setNotifications((current) =>
      current.map((item) => ({ ...item, is_read: true }))
    );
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
    return (
      <div className="recipient-notification-loading">
        Loading notifications...
      </div>
    );
  }

  return (
    <div className="donor-dashboard recipient-notifications-page">

      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          ✚ BloodConnect
        </div>

        <nav>
          <button onClick={() => navigate("/recipient-dashboard")}>
            Dashboard
          </button>

          <button onClick={() => navigate("/recipient-requests")}>
            My Blood Requests
          </button>

          <button onClick={() => navigate("/find-donors")}>
            Find Donors
          </button>

          <button className="active">
            My Notifications
          </button>
        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <main className="dashboard-main recipient-notifications-main">

        <header className="dashboard-header">
          <div>
            <h1>My Notifications</h1>
            <p>Updates about your blood requests.</p>
          </div>

          <div className="donor-avatar">R</div>
        </header>

        <section className="history-banner">
          <div>
            <h2>Stay Updated</h2>
            <p>
              We will notify you when the admin updates
              the status of your blood request.
            </p>
          </div>

          <span>🔔</span>
        </section>

        <section className="dashboard-stats">
          <div className="stat-card">
            <span>🔔</span>
            <h3>{notifications.length}</h3>
            <p>Total Notifications</p>
          </div>

          <div className="stat-card">
            <span>📩</span>
            <h3>{unreadCount}</h3>
            <p>Unread Notifications</p>
          </div>

          <div className="stat-card">
            <span>✅</span>
            <h3>{notifications.length - unreadCount}</h3>
            <p>Read Notifications</p>
          </div>
        </section>

        <section className="recipient-notification-section">

          <div className="recipient-notification-heading">
            <div>
              <h2>Recent Updates</h2>
              <p>Notifications related to your requests.</p>
            </div>

            {unreadCount > 0 && (
              <button
                className="recipient-mark-all-button"
                onClick={markAllAsRead}
              >
                Mark All as Read
              </button>
            )}
          </div>

          {message && (
            <p className="form-message">{message}</p>
          )}

          {notifications.length === 0 ? (
            <div className="history-empty">
              <div className="empty-icon">🔔</div>
              <h3>No Notifications Yet</h3>
              <p>
                You will see an update here when your request status changes.
              </p>
              <button
                className="recipient-view-requests-button"
                onClick={() => navigate("/recipient-requests")}
              >
                View My Requests
              </button>
            </div>
          ) : (
            <div className="recipient-notification-list">

              {notifications.map((item) => (
                <div
                  className={`recipient-notification-card ${
                    item.is_read ? "read" : "unread"
                  }`}
                  key={item.id}
                >
                  <div className="recipient-notification-icon">
                    🩸
                  </div>

                  <div className="recipient-notification-content">
                    <div className="recipient-notification-title">
                      <h3>{item.title}</h3>

                      {!item.is_read && (
                        <span>New</span>
                      )}
                    </div>

                    <p>{item.message}</p>

                    <small>
                      {new Date(item.created_at).toLocaleString()}
                    </small>

                    <div className="recipient-notification-actions">
                      {!item.is_read && (
                        <button onClick={() => markAsRead(item.id)}>
                          Mark as Read
                        </button>
                      )}

                      <button
                        onClick={() => navigate("/recipient-requests")}
                      >
                        View My Requests
                      </button>
                    </div>
                  </div>
                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default RecipientNotifications;
