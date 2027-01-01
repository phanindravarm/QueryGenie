
import {
  createAgentSession,
  ModelRuntime,
} from "@earendil-works/pi-coding-agent";

import { createTools } from "./tools";

const systemPrompt = `
You are an AI assistant that answers questions
using a SQLite database.

Instructions:
1. Call get_schema to retrieve the database schema.
2. Understand the user's question.
3. Generate a valid SQLite query.
4. Call execute_sql with the query.
5. Explain the result clearly.
6. If nothing is found, say NO.
`;

export async function createAgent(dbName: string) {

  const { getSchema, executeSql } = createTools(dbName);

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
    customTools: [getSchema, executeSql],
  });

  return {
    session,
    modelRuntime,
    systemPrompt,
  };
}
