import { NonRetriableError } from "inngest";
import Ticket from "../../models/ticket.js";
import User from "../../models/user.js";
import analyzeTicket from "../../utils/ai.js";
import { sendMail } from "../../utils/mailer.js";
import { inngest } from "../client.js";

export const onTicketCreate = inngest.createFunction(
  {
    id: "on-ticket-create",
    retries: 2,
    triggers: [{ event: "ticket/created" }],
  },
  async ({ event, step }) => {
    try {
      const { ticketId } = event.data;

      const ticket = await step.run("fetch-ticket", async () => {
        const ticketRecord = await Ticket.findById(ticketId);
        if (!ticketRecord) {
          throw new NonRetriableError("Ticket not found");
        }

        return ticketRecord;
      });

      await step.run("mark-ticket-in-progress", async () => {
        await Ticket.findByIdAndUpdate(ticket._id, {
          status: "IN_PROGRESS",
        });
      });

      const aiResponse = await analyzeTicket(ticket);

      const relatedSkills = await step.run("save-ai-results", async () => {
        const nextValues = {
          status: "IN_PROGRESS",
        };

        if (aiResponse?.summary) {
          nextValues.summary = aiResponse.summary;
        }

        if (aiResponse?.helpfulNotes) {
          nextValues.helpfulNotes = aiResponse.helpfulNotes;
        }

        if (["low", "medium", "high"].includes(aiResponse?.priority)) {
          nextValues.priority = aiResponse.priority;
        }

        if (Array.isArray(aiResponse?.relatedSkills)) {
          nextValues.relatedSkills = aiResponse.relatedSkills;
        }

        await Ticket.findByIdAndUpdate(ticket._id, nextValues);
        return Array.isArray(aiResponse?.relatedSkills) ? aiResponse.relatedSkills : [];
      });

      const moderator = await step.run("assign-moderator", async () => {
        let user = null;

        if (relatedSkills.length) {
          user = await User.findOne({
            role: "moderator",
            skills: {
              $elemMatch: {
                $regex: relatedSkills.join("|"),
                $options: "i",
              },
            },
          });
        }

        if (!user) {
          user = await User.findOne({ role: "moderator" });
        }

        if (!user) {
          user = await User.findOne({ role: "admin" });
        }

        await Ticket.findByIdAndUpdate(ticket._id, {
          assignedTo: user?._id || null,
        });

        return user;
      });

      await step.run("send-email-notification", async () => {
        if (!moderator?.email) {
          return;
        }

        const finalTicket = await Ticket.findById(ticket._id);
        if (!finalTicket) {
          return;
        }

        try {
          await sendMail(
            moderator.email,
            "Ticket assigned",
            `A new ticket has been assigned to you: ${finalTicket.title}`,
          );
        } catch (mailError) {
          console.warn(`ticket assignment email skipped: ${mailError.message}`);
        }
      });

      return { success: true };
    } catch (error) {
      console.error("Error processing ticket:", error.message);
      return { success: false };
    }
  },
);
