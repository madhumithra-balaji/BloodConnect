
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function Notifications() {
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

        if (profile.role !== "admin") {
          navigate("/donor-dashboard", { replace: true });
          return;
        }

        const { data, error } = await supabase
          .from("notifications")
          .select("*")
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
    (notification) => !notification.is_read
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
      current.map((notification) =>
        notification.id === id
          ? { ...notification, is_read: true }
          : notification
      )
    );
  };

  const markAllAsRead = async () => {
    setMessage("");

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        is_read: true,
      }))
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
      <div className="notification-loading">
        Loading notifications...
      </div>
    );
  }

  return (
    <div className="donor-dashboard notifications-page">

      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          ✚ BloodConnect
        </div>

        <nav>
          <button onClick={() => navigate("/admin-dashboard")}>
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

          <button className="active">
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

      <main className="dashboard-main notifications-main">

        <header className="dashboard-header">
          <div>
            <h1>Notifications</h1>
            <p>Stay updated with new blood requests.</p>
          </div>

          <div className="donor-avatar">A</div>
        </header>

        <section className="history-banner">
          <div>
            <h2>Notification Centre</h2>
            <p>
              View important updates and new blood requests
              submitted through BloodConnect.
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

        <section className="notification-section">

          <div className="notification-heading">
            <div>
              <h2>Recent Updates</h2>
              <p>Your latest BloodConnect notifications.</p>
            </div>

            {unreadCount > 0 && (
              <button
                className="mark-all-read-button"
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
                New blood request notifications will appear here.
              </p>
            </div>
          ) : (
            <div className="notification-list">

              {notifications.map((notification) => (
                <div
                  className={`notification-card ${
                    notification.is_read ? "read" : "unread"
                  }`}
                  key={notification.id}
                >
                  <div className="notification-icon">
                    🩸
                  </div>

                  <div className="notification-content">
                    <div className="notification-title-row">
                      <h3>{notification.title}</h3>

                      {!notification.is_read && (
                        <span className="unread-indicator">
                          New
                        </span>
                      )}
                    </div>

                    <p>{notification.message}</p>

                    <span className="notification-date">
                      {new Date(notification.created_at).toLocaleString()}
                    </span>

                    <div className="notification-actions">
                      {!notification.is_read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark as Read
                        </button>
                      )}

                      <button
                        onClick={() => navigate("/blood-requests")}
                      >
                        View Blood Requests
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

export default Notifications;
