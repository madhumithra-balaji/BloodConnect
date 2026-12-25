
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useNavigate } from "react-router-dom";

function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;

      setMessage("Password updated successfully! You can now sign in.");

      setPassword("");
      setConfirmPassword("");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="brand-panel">
        <div className="brand-logo">
          <div className="brand-icon">✚</div>
          <span>BloodConnect</span>
        </div>

        <div className="brand-content">
          <span className="eyebrow">
            SECURE ACCOUNT RECOVERY
          </span>

          <h1>
            Protect your
            <br />
            <span>account</span>
            <br />
            with care.
          </h1>

          <p>
            Choose a new password to regain access
            to your BloodConnect account.
          </p>
        </div>

        <div className="brand-footer">
          <span>CARE. CONNECT. SAVE LIVES.</span>
          <span>BloodConnect © 2026</span>
        </div>

        <div className="decorative-circle circle-one"></div>
        <div className="decorative-circle circle-two"></div>
      </section>

      <section className="form-panel">
        <div className="form-wrapper">

          <div className="mobile-brand">
            ✚ BloodConnect
          </div>

          <div className="form-heading">
            <span className="welcome-label">
              CREATE NEW PASSWORD
            </span>

            <h2>Set a new password</h2>

            <p>
              Enter your new password below.
            </p>
          </div>

          <form onSubmit={handleUpdatePassword}>

            <div className="input-group">
              <label>New password</label>

              <input
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="input-group">
              <label>Confirm new password</label>

              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Password"}
            </button>

          </form>

          <div className="signup-text">
            <button
              type="button"
              onClick={() => navigate("/")}
            >
              Back to Sign In
            </button>
          </div>

          <div className="security-note">
            <span>♧</span>
            Your account security matters to us.
          </div>

        </div>
      </section>
    </main>
  );
}

export default ResetPassword;
