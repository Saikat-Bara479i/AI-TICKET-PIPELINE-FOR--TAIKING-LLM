import express from "express";
import {
  createTicket,
  deleteTicket,
  getTicketById,
  getTickets,
  getTicketStats,
  updateTicket,
} from "../controller/ticket.js";
import { authMiddleware } from "../middlewares/auth.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/stats", getTicketStats);
router.get("/", getTickets);
router.get("/:id", getTicketById);
router.post("/", createTicket);
router.put("/:id", updateTicket);
router.delete("/:id", deleteTicket);

export default router;
