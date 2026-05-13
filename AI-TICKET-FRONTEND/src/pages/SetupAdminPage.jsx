import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

export default function SetupAdminPage() {
  const navigate = useNavigate();
  const { persistAuth } = useAuth();
  const [form, setForm] = useState({ email: "", password: "", skills: "" });
  const [hasAdmin, setHasAdmin] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    apiRequest("/user/admin-status")
      .then((response) => {
        setHasAdmin(response.hasAdmin);
        if (response.hasAdmin) {
          navigate("/login", { replace: true });
        }
      })
      .catch((requestError) => {
        setError(requestError.message);
        setHasAdmin(false);
      });
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await apiRequest("/user/bootstrap-admin", {
        method: "POST",
        body: {
          email: form.email,
          password: form.password,
          skills: form.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
        },
      });
      persistAuth(response.token, response.user);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (hasAdmin === null && !error) {
    return <div className="screen-message">Checking workspace setup...</div>;
  }

  return (
    <section className="auth-layout">
      <div className="hero-panel">
        <p className="eyebrow">Initial setup</p>
        <h1>Create the first admin for this workspace.</h1>
        <p>
          This page only works while no admin exists. After that, admins can promote users from
          Team Control.
        </p>
      </div>

      <div className="auth-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Workspace bootstrap</p>
            <h2>Set up admin access</h2>
          </div>
        </div>

        <form className="stack-form" onSubmit={handleSubmit}>
          <label>
            <span>Email</span>
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </label>

          <label>
            <span>Password</span>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            <span>Skills</span>
            <input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="Node.js, React, MongoDB"
            />
          </label>

          {error ? <p className="error-banner">{error}</p> : null}

          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? "Creating admin..." : "Create first admin"}
          </button>
        </form>

        <p className="inline-hint">
          Already have an admin? <Link to="/login">Go to sign in</Link>
        </p>
      </div>
    </section>
  );
}
