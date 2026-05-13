import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useNavigate, useParams } from "react-router-dom";
import SERVER_URL from "../lib/server-url.js";

const STATUS_OPTIONS = [
  { label: "Todo", value: "TODO" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Finish", value: "DONE" },
];

export default function TicketDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("TODO");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const response = await fetch(`${SERVER_URL}/tickets/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setTicket(data.ticket);
          setStatus(data.ticket.status || "TODO");
        } else {
          alert(data.message || data.error || "Failed to fetch ticket");
        }
      } catch (error) {
        console.error(error);
        alert("Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [id, token]);

  if (loading) {
    return <div className="text-center mt-10">Loading ticket details...</div>;
  }

  if (!ticket) {
    return <div className="text-center mt-10">Ticket not found</div>;
  }

  const handleStatusSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(`${SERVER_URL}/tickets/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();
      if (response.ok) {
        setTicket(data.ticket);
        setStatus(data.ticket.status || "TODO");
      } else {
        alert(data.message || data.error || "Failed to update status");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm("Delete this ticket?");
    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`${SERVER_URL}/tickets/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        navigate("/");
      } else {
        alert(data.message || data.error || "Failed to delete ticket");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Ticket Details</h2>

      <div className="card bg-base-100 shadow p-4 space-y-4 border">
        <h3 className="text-xl font-semibold">{ticket.title}</h3>
        <p>{ticket.description}</p>

        {ticket.status ? (
          <>
            <div className="divider">Metadata</div>
            <p>
              <strong>Status:</strong> {ticket.status}
            </p>
            {ticket.priority ? (
              <p>
                <strong>Priority:</strong> {ticket.priority}
              </p>
            ) : null}

            <p>
              <strong>Deadline:</strong>{" "}
              {ticket.deadline ? new Date(ticket.deadline).toLocaleDateString() : "Not set"}
            </p>

            {ticket.relatedSkills?.length > 0 ? (
              <p>
                <strong>Related Skills:</strong> {ticket.relatedSkills.join(", ")}
              </p>
            ) : null}

            {ticket.helpfulNotes ? (
              <div>
                <strong>Helpful Notes:</strong>
                <div className="prose max-w-none rounded mt-2">
                  <ReactMarkdown>{ticket.helpfulNotes}</ReactMarkdown>
                </div>
              </div>
            ) : null}

            {ticket.assignedTo ? (
              <p>
                <strong>Assigned To:</strong> {ticket.assignedTo?.email}
              </p>
            ) : null}

            {ticket.createdAt ? (
              <p className="text-sm text-gray-500 mt-2">
                Created At: {new Date(ticket.createdAt).toLocaleString()}
              </p>
            ) : null}

            {isAdmin ? (
              <>
                <div className="divider">Admin Controls</div>
                <div className="flex flex-col gap-3">
                  <select
                    className="select select-bordered w-full"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button className="btn btn-primary" onClick={handleStatusSave} disabled={isSaving}>
                      {isSaving ? "Saving..." : "Update Status"}
                    </button>
                    <button className="btn btn-error" onClick={handleDelete} disabled={isDeleting}>
                      {isDeleting ? "Deleting..." : "Delete Ticket"}
                    </button>
                  </div>
                </div>
              </>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
