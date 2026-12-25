
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function FindDonors() {
  const navigate = useNavigate();

  const [bloodGroup, setBloodGroup] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const verifyRecipient = async () => {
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
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    verifyRecipient();
  }, [navigate]);

  const handleSearch = async (event) => {
    event.preventDefault();

    if (!bloodGroup) {
      setMessage("Please select the required blood group.");
      return;
    }

    setSearching(true);
    setMessage("");
    setHasSearched(false);
    setDonors([]);

    const { data, error } = await supabase.rpc(
      "find_compatible_donors",
      {
        p_requested_blood_group: bloodGroup,
      }
    );

    if (error) {
      setMessage(error.message);
    } else {
      setDonors(data || []);
      setHasSearched(true);
    }

    setSearching(false);
  };

  const filteredDonors = useMemo(() => {
    const searchText = locationSearch.trim().toLowerCase();

    if (!searchText) return donors;

    return donors.filter((donor) =>
      (donor.donor_location || "")
        .toLowerCase()
        .includes(searchText)
    );
  }, [donors, locationSearch]);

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
      <div className="find-donors-loading">
        Loading donor search...
      </div>
    );
  }

  return (
    <div className="donor-dashboard find-donors-page">

      {/* Sidebar */}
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

          <button className="active">
            Find Donors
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
      <main className="dashboard-main find-donors-main">

        <header className="dashboard-header">
          <div>
            <h1>Find Compatible Donors</h1>
            <p>Search for available blood donors.</p>
          </div>

          <div className="donor-avatar">R</div>
        </header>

        {/* Banner */}
        <section className="history-banner">
          <div>
            <h2>Find the Right Blood Donor</h2>
            <p>
              Search available donors based on blood-group
              compatibility and location.
            </p>
          </div>

          <span>🩸</span>
        </section>

        {/* Search Form */}
        <section className="find-donor-search-card">

          <div className="find-donor-section-title">
            <h2>Search Donors</h2>
            <p>Enter the required blood group to begin.</p>
          </div>

          <form
            className="find-donor-form"
            onSubmit={handleSearch}
          >
            <div className="find-donor-field">
              <label>Required Blood Group</label>

              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                required
              >
                <option value="">Select Blood Group</option>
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

            <button
              type="submit"
              className="find-donor-search-button"
              disabled={searching}
            >
              {searching ? "Searching..." : "Find Compatible Donors"}
            </button>
          </form>

          {message && (
            <p className="form-message">{message}</p>
          )}

        </section>

        {/* Results */}
        {hasSearched && (
          <section className="find-donor-results">

            <div className="find-donor-results-heading">
              <div>
                <h2>Available Donors</h2>
                <p>
                  {filteredDonors.length} compatible donor(s) found
                </p>
              </div>

              {donors.length > 0 && (
                <input
                  type="text"
                  placeholder="Filter by location..."
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                />
              )}
            </div>

            {filteredDonors.length === 0 ? (
              <div className="history-empty">
                <div className="empty-icon">🔍</div>
                <h3>No Compatible Donors Found</h3>
                <p>
                  Try another location or check again later.
                </p>
              </div>
            ) : (
              <div className="find-donor-list">

                {filteredDonors.map((donor, index) => (
                  <div
                    className="find-donor-card"
                    key={`${donor.donor_name}-${donor.donor_blood_group}-${index}`}
                  >
                    <div className="find-donor-avatar">
                      {donor.donor_name?.charAt(0).toUpperCase() || "D"}
                    </div>

                    <div className="find-donor-details">
                      <h3>{donor.donor_name}</h3>

                      <p>
                        Blood Group:{" "}
                        <strong>{donor.donor_blood_group}</strong>
                      </p>

                      <p>
                        Location:{" "}
                        {donor.donor_location || "Not provided"}
                      </p>
                    </div>

                    <span className="find-donor-available">
                      Available
                    </span>
                  </div>
                ))}

              </div>
            )}

          </section>
        )}

        <div className="find-donor-note">
          <strong>Important:</strong> This is an initial donor-matching
          aid based on blood-group compatibility. Actual transfusions
          must be approved by a qualified blood bank after proper
          testing and crossmatching.
        </div>

      </main>
    </div>
  );
}

export default FindDonors;
