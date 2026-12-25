```jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  const handleResetRequest = async (e) => {
    e.preventDefault();

    setMessage("");
    setIsError(false);

    if (!email.trim()) {
      setMessage("Please enter your registered email address.");
      setIsError(true);
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo:
            "https://blood-connect-beige-chi.vercel.app/reset-password",
        }
      );

      if (error) {
        throw error;
      }

      setMessage(
        "Password reset link sent! Please check your email."
      );
    } catch (error) {
      setMessage(
        error.message || "Something went wrong. Please try again."
      );
      setIsError(true);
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
            ACCOUNT RECOVERY
          </span>

          <h1>
            A fresh start
            <br />
            <span>is just</span>
            <br />
            one step away.
          </h1>

          <p>
            Don't worry. We'll help you securely recover
            access to your BloodConnect account.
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
              FORGOT PASSWORD
            </span>

            <h2>Reset your password</h2>

            <p>
              Enter your registered email address.
              We'll send you a password reset link.
            </p>
          </div>

          <form onSubmit={handleResetRequest}>
            <div className="input-group">
              <label htmlFor="reset-email">
                Email address
              </label>

              <input
                id="reset-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {message && (
              <p
                className="form-message"
                role="status"
                style={{
                  color: isError ? "#dc2626" : "#15803d",
                }}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <div className="signup-text">
            Remember your password?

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

export default ForgotPassword;
```