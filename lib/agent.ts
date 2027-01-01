
import {
  createAgentSession,
  ModelRuntime,
} from "@earendil-works/pi-coding-agent";

const systemPrompt = `
You are an AI assistant that generates SQLite queries.

Instructions:
1. Look at the provided database schema.
2. Understand the user's question.
3. Generate a valid SQLite SELECT query that answers the question.
4. Return ONLY the SQL query wrapped in a code block like: \`\`\`sql\nYOUR QUERY\n\`\`\`
5. After the code block, briefly explain what the query does.
6. If the question cannot be answered with the given schema, explain why.
`;

export async function createAgent(schema: string) {

  const modelRuntime = await ModelRuntime.create();

  const model = modelRuntime.getModel(
    "google",
    "gemini-3.8-flash"
  );

  if (!model) {
    throw new Error("Model not found!");
  }

  const { session } = await createAgentSession({
    model,
    thinkingLevel: "medium",
    modelRuntime,
  });

  const promptWithSchema = `
${systemPrompt}

Database Schema:
${schema}
`;

  return {
    session,
    modelRuntime,
    systemPrompt: promptWithSchema,
  };
}
