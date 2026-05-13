import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SERVER_URL from "../lib/server-url.js";

export default function SetupAdminPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", skills: "" });
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch(`${SERVER_URL}/auth/admin-status`);
        const data = await response.json();

        if (data.hasAdmin) {
          navigate("/login", { replace: true });
          return;
        }
      } catch (error) {
        console.error("Failed to check admin status", error);
      } finally {
        setChecking(false);
      }
    };

    checkStatus();
  }, [navigate]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${SERVER_URL}/auth/bootstrap-admin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          skills: form.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/");
      } else {
        alert(data.message || data.error || "Admin setup failed");
      }
    } catch (error) {
      alert("Something went wrong");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return <div className="min-h-screen grid place-items-center">Checking workspace setup...</div>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="card w-full max-w-sm shadow-xl bg-base-100">
        <form onSubmit={handleSubmit} className="card-body">
          <h2 className="card-title justify-center">Create First Admin</h2>

          <input
            type="email"
            name="email"
            placeholder="Email"
            className="input input-bordered"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            className="input input-bordered"
            value={form.password}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="skills"
            placeholder="Skills: React, Node.js, MongoDB"
            className="input input-bordered"
            value={form.skills}
            onChange={handleChange}
          />

          <div className="form-control mt-4">
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? "Creating admin..." : "Create Admin"}
            </button>
          </div>

          <p className="text-sm text-center">
            Already have access? <Link to="/login">Go to login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
