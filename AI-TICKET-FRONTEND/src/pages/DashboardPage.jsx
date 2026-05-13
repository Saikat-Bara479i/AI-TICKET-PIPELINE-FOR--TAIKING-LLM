import { useEffect, useMemo, useState } from "react";
import TicketComposer from "../components/TicketComposer.jsx";
import TicketDetailsModal from "../components/TicketDetailsModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

function formatStatus(status) {
  return status.replaceAll("_", " ");
}

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [assignableUsers, setAssignableUsers] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filters, setFilters] = useState({ search: "", status: "ALL", priority: "ALL" });
  const [isLoading, setIsLoading] = useState(true);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setIsLoading(true);
    setError("");

    try {
      const requests = [
        apiRequest("/ticket/stats", { token }),
        apiRequest("/ticket", { token }),
      ];

      if (user?.role === "admin") {
        requests.push(apiRequest("/user/users", { token }));
      }

      const [ticketStats, ticketList, teamMembers = []] = await Promise.all(requests);
      setStats(ticketStats);
      setTickets(ticketList);
      setAssignableUsers(
        teamMembers.filter((member) => member.role === "admin" || member.role === "moderator"),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [token, user?.role]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        !filters.search ||
        ticket.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        ticket.description.toLowerCase().includes(filters.search.toLowerCase());
      const matchesStatus = filters.status === "ALL" || ticket.status === filters.status;
      const matchesPriority = filters.priority === "ALL" || ticket.priority === filters.priority;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [filters, tickets]);

  const canEditTicket =
    user?.role === "admin" ||
    (user?.role === "moderator" && selectedTicket?.assignedTo?._id === user?._id);

  const handleCreateTicket = async (payload) => {
    setIsCreating(true);

    try {
      await apiRequest("/ticket", {
        method: "POST",
        token,
        body: payload,
      });
      setIsComposerOpen(false);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSaveTicket = async (payload) => {
    if (!selectedTicket) {
      return;
    }

    setIsSaving(true);

    try {
      const updatedTicket = await apiRequest(`/ticket/${selectedTicket._id}`, {
        method: "PUT",
        token,
        body: payload,
      });
      setSelectedTicket(updatedTicket);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="headline-card">
        <div>
          <p className="eyebrow">Operations overview</p>
          <h2>Keep requests moving with better visibility.</h2>
          <p className="muted-copy">
            Create tickets, follow AI triage, and track what is blocked, active, or complete.
          </p>
        </div>
        <button type="button" className="primary-button" onClick={() => setIsComposerOpen(true)}>
          New ticket
        </button>
      </section>

      {error ? <p className="error-banner">{error}</p> : null}

      <section className="stats-grid">
        <article className="stat-card">
          <span>Total</span>
          <strong>{stats?.total ?? 0}</strong>
        </article>
        <article className="stat-card">
          <span>Todo</span>
          <strong>{stats?.byStatus?.TODO ?? 0}</strong>
        </article>
        <article className="stat-card">
          <span>In progress</span>
          <strong>{stats?.byStatus?.IN_PROGRESS ?? 0}</strong>
        </article>
        <article className="stat-card">
          <span>Done</span>
          <strong>{stats?.byStatus?.DONE ?? 0}</strong>
        </article>
      </section>

      <section className="control-bar">
        <input
          placeholder="Search tickets"
          value={filters.search}
          onChange={(event) =>
            setFilters((current) => ({ ...current, search: event.target.value }))
          }
        />
        <select
          value={filters.status}
          onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
        >
          <option value="ALL">All statuses</option>
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">IN PROGRESS</option>
          <option value="DONE">DONE</option>
        </select>
        <select
          value={filters.priority}
          onChange={(event) =>
            setFilters((current) => ({ ...current, priority: event.target.value }))
          }
        >
          <option value="ALL">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </section>

      <section className="ticket-table-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Work queue</p>
            <h3>{user?.role === "admin" ? "All tickets" : "Your tickets"}</h3>
          </div>
        </div>

        {isLoading ? (
          <div className="screen-message slim">Loading tickets...</div>
        ) : filteredTickets.length ? (
          <div className="ticket-list">
            {filteredTickets.map((ticket) => (
              <button
                type="button"
                key={ticket._id}
                className="ticket-row"
                onClick={() => setSelectedTicket(ticket)}
              >
                <div>
                  <h4>{ticket.title}</h4>
                  <p>{ticket.description}</p>
                </div>
                <div className="ticket-row-meta">
                  <span className={`ticket-badge ${ticket.priority}`}>{ticket.priority}</span>
                  <span>{formatStatus(ticket.status)}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="screen-message slim">No tickets match the current filters.</div>
        )}
      </section>

      <TicketComposer
        isOpen={isComposerOpen}
        isSaving={isCreating}
        onClose={() => setIsComposerOpen(false)}
        onSubmit={handleCreateTicket}
      />

      <TicketDetailsModal
        assignableUsers={assignableUsers}
        ticket={selectedTicket}
        canEdit={canEditTicket}
        isSaving={isSaving}
        onClose={() => setSelectedTicket(null)}
        onSave={handleSaveTicket}
      />
    </div>
  );
}
