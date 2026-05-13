import { inngest } from "../inngest/client.js";
import Ticket from "../models/ticket.js";

const populateTicket = (query) =>
  query
    .populate("createdBy", "email role skills")
    .populate("assignedTo", "email role skills");

const canAccessTicket = (ticket, user) => {
  if (user.role === "admin") {
    return true;
  }

  if (ticket.createdBy?._id?.toString?.() === user._id) {
    return true;
  }

  if (ticket.assignedTo?._id?.toString?.() === user._id) {
    return true;
  }

  return false;
};

export const createTicket = async (req, res) => {
  const { title, description, deadline } = req.body;

  try {
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        error: "Title and description are required",
      });
    }

    const ticket = await Ticket.create({
      title: title.trim(),
      description: description.trim(),
      deadline: deadline || null,
      createdBy: req.user._id,
    });

    try {
      await inngest.send({
        name: "ticket/created",
        data: {
          ticketId: ticket._id.toString(),
        },
      });
    } catch (eventError) {
      console.error("ticket event publish failed:", eventError.message);
    }

    const createdTicket = await populateTicket(Ticket.findById(ticket._id));
    return res.status(201).json({
      message: "Ticket created and processing started",
      ticket: createdTicket,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Ticket creation failed",
      details: error.message,
    });
  }
};

export const getTickets = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "user") {
      filter = { createdBy: req.user._id };
    } else if (req.user.role === "moderator") {
      filter = {
        $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
      };
    }

    const tickets = await populateTicket(Ticket.find(filter).sort({ createdAt: -1 }));
    return res.json({ tickets });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to fetch tickets",
      details: error.message,
    });
  }
};

export const getTicketById = async (req, res) => {
  try {
    const ticket = await populateTicket(Ticket.findById(req.params.id));

    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    return res.json({ ticket });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to fetch ticket",
      details: error.message,
    });
  }
};

export const updateTicket = async (req, res) => {
  const { status, priority, assignedTo, helpfulNotes } = req.body;

  try {
    const ticket = await populateTicket(Ticket.findById(req.params.id));
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isAssignedModerator = ticket.assignedTo?._id?.toString() === req.user._id;

    if (!isAdmin && !isAssignedModerator) {
      return res.status(403).json({
        error: "Only the assigned moderator or an admin can update this ticket",
      });
    }

    if (status) {
      ticket.status = status;
    }

    if (priority && isAdmin) {
      ticket.priority = priority;
    }

    if (typeof helpfulNotes === "string") {
      ticket.helpfulNotes = helpfulNotes.trim();
    }

    if (assignedTo !== undefined && isAdmin) {
      ticket.assignedTo = assignedTo || null;
    }

    await ticket.save();

    const updatedTicket = await populateTicket(Ticket.findById(ticket._id));
    return res.json({
      message: "Ticket updated successfully",
      ticket: updatedTicket,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to update ticket",
      details: error.message,
    });
  }
};

export const deleteTicket = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin can delete tickets" });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    await Ticket.findByIdAndDelete(req.params.id);
    return res.json({ message: "Ticket deleted successfully" });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to delete ticket",
      details: error.message,
    });
  }
};

export const getTicketStats = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "user") {
      filter = { createdBy: req.user._id };
    } else if (req.user.role === "moderator") {
      filter = {
        $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
      };
    }

    const tickets = await Ticket.find(filter);
    const stats = tickets.reduce(
      (acc, ticket) => {
        acc.total += 1;
        acc.byStatus[ticket.status] = (acc.byStatus[ticket.status] || 0) + 1;
        acc.byPriority[ticket.priority] = (acc.byPriority[ticket.priority] || 0) + 1;
        return acc;
      },
      {
        total: 0,
        byStatus: {
          TODO: 0,
          IN_PROGRESS: 0,
          DONE: 0,
        },
        byPriority: {
          low: 0,
          medium: 0,
          high: 0,
        },
      },
    );

    return res.json(stats);
  } catch (error) {
    return res.status(500).json({
      error: "Failed to fetch ticket stats",
      details: error.message,
    });
  }
};
