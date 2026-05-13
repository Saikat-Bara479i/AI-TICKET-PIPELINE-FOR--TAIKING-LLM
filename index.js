import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import { serve } from "inngest/express";
import { onTicketCreate } from "./inngest/function/on-ticket-create.js";
import { onUserSignup } from "./inngest/function/on-signup.js";
import { inngest } from "./inngest/client.js";
import ticketRoutes from "./routes/ticket.js";
import userRoutes from "./routes/user.js";

dotenv.config();

const PORT = process.env.PORT || 3000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/inngest", serve({ client: inngest, functions: [onUserSignup, onTicketCreate] }));
app.use("/api/user", userRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/ticket", ticketRoutes);
app.use("/api/tickets", ticketRoutes);

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Error connecting to MongoDB", err);
    process.exit(1);
  }
};

startServer();
