import { useEffect, useMemo, useState } from "react";

const STATUS_OPTIONS = ["TODO", "IN_PROGRESS", "DONE"];
const PRIORITY_OPTIONS = ["low", "medium", "high"];

export default function TicketDetailsModal({
  assignableUsers,
  ticket,
  canEdit,
  isSaving,
  onClose,
  onSave,
}) {
  const [draft, setDraft] = useState({
    status: ticket?.status || "TODO",
    priority: ticket?.priority || "medium",
    helpfulNotes: ticket?.helpfulNotes || "",
    assignedTo: ticket?.assignedTo?._id || "",
  });

  useEffect(() => {
    setDraft({
      status: ticket?.status || "TODO",
      priority: ticket?.priority || "medium",
      helpfulNotes: ticket?.helpfulNotes || "",
      assignedTo: ticket?.assignedTo?._id || "",
    });
  }, [ticket]);

  const badgeClassName = useMemo(
    () => `ticket-badge ${String(ticket?.priority || "medium").toLowerCase()}`,
    [ticket],
  );

  if (!ticket) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSave(draft);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card wide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Ticket detail</p>
            <h3>{ticket.title}</h3>
          </div>
          <button type="button" className="ghost-button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="details-grid">
          <div className="detail-panel">
            <span className={badgeClassName}>{ticket.priority}</span>
            <p className="detail-copy">{ticket.description}</p>
            <div className="ticket-meta">
              <span>Status: {ticket.status}</span>
              <span>Created by: {ticket.createdBy?.email || "Unknown"}</span>
              <span>Assigned to: {ticket.assignedTo?.email || "Unassigned"}</span>
              <span>Deadline: {ticket.deadline ? new Date(ticket.deadline).toLocaleDateString() : "Not set"}</span>
            </div>
            <div className="skill-row">
              {(ticket.relatedSkills || []).map((skill) => (
                <span key={skill} className="skill-pill">
                  {skill}
                </span>
              ))}
            </div>
            {ticket.summary ? (
              <div className="note-block">
                <h4>AI Summary</h4>
                <p>{ticket.summary}</p>
              </div>
            ) : null}
          </div>

          <form className="stack-form detail-panel" onSubmit={handleSubmit}>
            <label>
              <span>Status</span>
              <select
                name="status"
                value={draft.status}
                onChange={handleChange}
                disabled={!canEdit}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Priority</span>
              <select
                name="priority"
                value={draft.priority}
                onChange={handleChange}
                disabled={!canEdit}
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Assigned to</span>
              <select
                name="assignedTo"
                value={draft.assignedTo}
                onChange={handleChange}
                disabled={!canEdit}
              >
                <option value="">Unassigned</option>
                {assignableUsers.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.email} ({member.role})
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Helpful notes</span>
              <textarea
                name="helpfulNotes"
                rows={8}
                value={draft.helpfulNotes}
                onChange={handleChange}
                placeholder="Add investigation notes, workaround details, or moderator context."
                disabled={!canEdit}
              />
            </label>

            <button type="submit" className="primary-button" disabled={!canEdit || isSaving}>
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
