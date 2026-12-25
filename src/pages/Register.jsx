
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleRegister = async (e) => {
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

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
  emailRedirectTo: `${window.location.origin}/`,
  data: {
    full_name: name.trim(),
  },
},
      });

      if (error) throw error;

      if (data.session) {
        setMessage("Registration successful! You can now access BloodConnect.");
      } else {
        setMessage(
          "Registration successful! Please check your email to confirm your account before signing in."
        );
      }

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
            HEALTHCARE CONNECTIVITY PLATFORM
          </span>

          <h1>
            Be the reason
            <br />
            <span>someone</span>
            <br />
            smiles today.
          </h1>

          <p>
            Join our community and help connect blood donors,
            hospitals and people in need.
          </p>

          <div className="brand-tags">
            <span>Join Our Community</span>
            <span>Save Lives</span>
          </div>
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
            <span className="welcome-label">JOIN BLOODCONNECT</span>
            <h2>Create your account</h2>
            <p>Enter your details to get started.</p>
          </div>

          <form onSubmit={handleRegister}>

            <div className="input-group">
              <label>Full name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Email address</label>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="input-group">
              <label>Confirm password</label>
              <input
                type="password"
                placeholder="Re-enter your password"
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
              {loading ? "Creating account..." : "Create Account"}
            </button>

          </form>

          <div className="signup-text">
            Already have an account?

            <button
              type="button"
              onClick={() => navigate("/")}
            >
              Sign In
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

export default Register;
