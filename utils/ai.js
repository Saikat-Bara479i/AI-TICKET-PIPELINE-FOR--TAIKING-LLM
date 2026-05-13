import { createAgent, gemini } from "@inngest/agent-kit";

const analyzeTicket = async (ticket) => {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const supportAgent = createAgent({
    model: gemini({
      model: modelName,
      apiKey: process.env.GEMINI_API_KEY,
    }),
    name: "AI Ticket Support Agent",
    system: `
You are an expert AI assistant that processes technical support tickets.

Your job is to:
1. Summarize the issue.
2. Estimate its priority.
3. Provide helpful notes and resource links for human moderators.
4. List relevant technical skills required.

Respond with only valid raw JSON. Do not include markdown, code fences, comments, or extra text.
    `,
  });

  const response = await supportAgent.run(`Analyze the following support ticket and return only JSON:
{
  "summary": "Short summary of the ticket",
  "priority": "high",
  "helpfulNotes": "Here are useful tips...",
  "relatedSkills": ["React", "Node.js"]
}

Ticket information:
- Title: ${ticket.title}
- Description: ${ticket.description}`);

  const raw = response.output?.[0]?.content ?? "";

  try {
    const match = raw.match(/```json\s*([\s\S]*?)\s*```/i);
    const jsonString = match ? match[1] : raw.trim();
    return JSON.parse(jsonString);
  } catch (error) {
    console.error(`Error parsing AI JSON: ${error.message}`);
    return null;
  }
};

export default analyzeTicket;
