import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

export default function TeamPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingEmail, setSavingEmail] = useState("");

  const loadUsers = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await apiRequest("/user/users", { token });
      setUsers(response);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [token]);

  const handleRoleChange = (email, role) => {
    setUsers((current) =>
      current.map((user) => (user.email === email ? { ...user, role } : user)),
    );
  };

  const handleSkillsChange = (email, skills) => {
    setUsers((current) =>
      current.map((user) => (user.email === email ? { ...user, skills: skills.split(",") } : user)),
    );
  };

  const saveUser = async (user) => {
    setSavingEmail(user.email);
    setError("");

    try {
      await apiRequest("/user/update", {
        method: "PUT",
        token,
        body: {
          email: user.email,
          role: user.role,
          skills: user.skills.map((skill) => skill.trim()).filter(Boolean),
        },
      });
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingEmail("");
    }
  };

  return (
    <div className="page-stack">
      <section className="headline-card">
        <div>
          <p className="eyebrow">Admin tools</p>
          <h2>Manage roles and routing skills.</h2>
          <p className="muted-copy">
            Promote moderators, keep skill tags clean, and improve auto-assignment quality.
          </p>
        </div>
      </section>

      {error ? <p className="error-banner">{error}</p> : null}

      <section className="team-grid">
        {isLoading ? (
          <div className="screen-message slim">Loading team members...</div>
        ) : (
          users.map((user) => (
            <article key={user._id} className="team-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Member</p>
                  <h3>{user.email}</h3>
                </div>
                <span className="ticket-badge neutral">{user.role}</span>
              </div>

              <label>
                <span>Role</span>
                <select value={user.role} onChange={(event) => handleRoleChange(user.email, event.target.value)}>
                  <option value="user">user</option>
                  <option value="moderator">moderator</option>
                  <option value="admin">admin</option>
                </select>
              </label>

              <label>
                <span>Skills</span>
                <input
                  value={(user.skills || []).join(", ")}
                  onChange={(event) => handleSkillsChange(user.email, event.target.value)}
                />
              </label>

              <button
                type="button"
                className="primary-button"
                disabled={savingEmail === user.email}
                onClick={() => saveUser(user)}
              >
                {savingEmail === user.email ? "Saving..." : "Save member"}
              </button>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
