
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!email || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) throw error;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError) throw profileError;

      setMessage("Login successful! Welcome to BloodConnect.");

      const dashboardRoutes = {
        admin: "/admin-dashboard",
        donor: "/donor-dashboard",
        recipient: "/recipient-dashboard",
      };

      const destination = dashboardRoutes[profile.role];

      if (!destination) {
        throw new Error("Your account has an invalid role. Please contact the administrator.");
      }

      setTimeout(() => {
        navigate(destination);
      }, 800);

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
            <span className="live-dot"></span>
            HEALTHCARE CONNECTIVITY PLATFORM
          </span>

          <h1>
            Every drop
            <br />
            <span>can make</span>
            <br />
            a difference.
          </h1>

          <p>
            Connecting blood donors, hospitals and recipients
            through one simple and reliable platform.
          </p>

          <div className="brand-tags">
            <span>Donor Community</span>
            <span>Hospital Network</span>
            <span>Blood Availability</span>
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
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Enter your details to access your account.</p>
          </div>

          <form onSubmit={handleLogin}>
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
              <div className="label-row">
                <label>Password</label>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => navigate("/forgot-password")}
                >
                  Forgot password?
                </button>
              </div>

              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="show-button"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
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
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="separator">
            <span>OR CONTINUE WITH</span>
          </div>

          <button
            type="button"
            className="google-button"
            onClick={() =>
              alert("Google authentication will be connected next.")
            }
          >
            <span className="google-icon">G</span>
            Continue with Google
          </button>

          <div className="signup-text">
            New to BloodConnect?
            <button
              type="button"
              onClick={() => navigate("/register")}
            >
              Create an account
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

export default Login;
