import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CheckAuth({ children, protectedRoute }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (protectedRoute) {
      if (!token) {
        navigate("/login", { replace: true });
      } else {
        setLoading(false);
      }
      return;
    }

    if (token) {
      navigate("/", { replace: true });
    } else {
      setLoading(false);
    }
  }, [navigate, protectedRoute]);

  if (loading) {
    return <div className="p-6 text-center">loading...</div>;
  }

  return children;
}
