import { NextResponse } from "next/server";
import { createAgent } from "@/lib/agent";

export async function POST(request: Request) {
  let agent: Awaited<ReturnType<typeof createAgent>> | undefined;

  try {
    const { message, schema } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    if (!schema || typeof schema !== "string") {
      return NextResponse.json(
        { error: "Schema is required" },
        { status: 400 }
      );
    }

    agent = await createAgent(schema);

    let answer = "";

    agent.session.subscribe((event: any) => {
      if (event.type === "message_update") {
        const update = event.assistantMessageEvent;

        if (update?.type === "text_delta") {
          answer += update.delta;
        }
      }
    });

    await agent.session.prompt(`
      ${agent.systemPrompt}

      User question: ${message}
    `);

    return NextResponse.json({
      success: true,
      reply: answer,
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Agent failed to respond" },
      { status: 500 }
    );

  } finally {
    if (agent) {
      agent.session.dispose();
    }
  }
}
