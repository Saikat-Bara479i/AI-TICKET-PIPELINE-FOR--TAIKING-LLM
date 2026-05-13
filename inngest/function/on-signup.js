import { NonRetriableError } from "inngest";
import User from "../../models/user.js";
import { sendMail } from "../../utils/mailer.js";
import { inngest } from "../client.js";

export const onUserSignup = inngest.createFunction(
  {
    id: "on-user-signup",
    retries: 2,
    triggers: [{ event: "user/signup" }],
  },
  async ({ event, step }) => {
    try {
      const { userId, email } = event.data;

      const user = await step.run("get-user-record", async () => {
        let userObject = null;

        if (userId) {
          userObject = await User.findById(userId);
        }

        if (!userObject && email) {
          userObject = await User.findOne({ email: email.trim().toLowerCase() });
        }

        if (!userObject) {
          throw new NonRetriableError(
            `User not found in database for signup event: ${email ?? userId}`,
          );
        }

        return userObject;
      });

      await step.run("send-welcome-email", async () => {
        const subject = "welcome to our app";
        const message = `hi,\n\nthank you for signing up. we are glad to have you`;
        try {
          await sendMail(user.email, subject, message);
        } catch (mailError) {
          console.warn(`welcome email skipped: ${mailError.message}`);
        }
      });

      return { success: true };
    } catch (error) {
      console.error("on-user-signup error:", error.message);
      return { success: false };
    }
  },
);
