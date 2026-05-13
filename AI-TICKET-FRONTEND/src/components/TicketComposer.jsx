import { useEffect, useState } from "react";

const initialState = {
  title: "",
  description: "",
  deadline: "",
};

export default function TicketComposer({ isOpen, isSaving, onClose, onSubmit }) {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (!isOpen) {
      setForm(initialState);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit(form);
    setForm(initialState);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">New request</p>
            <h3>Create a support ticket</h3>
          </div>
          <button type="button" className="ghost-button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="stack-form" onSubmit={handleSubmit}>
          <label>
            <span>Title</span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Database connection timeout on staging"
              required
            />
          </label>

          <label>
            <span>Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the issue, impact, and any steps already tried."
              rows={6}
              required
            />
          </label>

          <label>
            <span>Deadline</span>
            <input name="deadline" type="date" value={form.deadline} onChange={handleChange} />
          </label>

          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving ? "Creating..." : "Create ticket"}
          </button>
        </form>
      </div>
    </div>
  );
}
