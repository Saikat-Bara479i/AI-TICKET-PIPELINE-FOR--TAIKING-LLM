import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

export default function SignupPage() {
  const navigate = useNavigate();
  const { persistAuth } = useAuth();
  const [form, setForm] = useState({ email: "", password: "", skills: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await apiRequest("/user/signup", {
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
      navigate("/");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-layout">
      <div className="hero-panel">
        <p className="eyebrow">Fast onboarding</p>
        <h1>Start with one account and grow into a team workspace.</h1>
        <p>
          Create your account, log issues, and later promote moderators or admins from the team
          control panel.
        </p>
      </div>

      <div className="auth-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Create account</p>
            <h2>Get started</h2>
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
              placeholder="React, Node.js, MongoDB"
            />
          </label>

          {error ? <p className="error-banner">{error}</p> : null}

          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create account"}
          </button>
        </form>

        <p className="inline-hint">
          Already have access? <Link to="/login">Sign in</Link>
        </p>
        <p className="inline-hint">
          Need admin access for a new workspace? <Link to="/setup-admin">Set up the first admin</Link>
        </p>
      </div>
    </section>
  );
}
