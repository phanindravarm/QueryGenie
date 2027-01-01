import { register } from "@arizeai/phoenix-otel";

import {
    trace,
    context,
    SpanStatusCode,
    type Span
} from "@opentelemetry/api";

export const provider = register({
    projectName: "employee-database-agent",
    url: "http://localhost:6006/v1/traces",
});

const tracer = trace.getTracer("pi-agent");

export function attachTelemetry(
    session: {
        subscribe: (
            callback: (event: any) => void
        ) => unknown;
    },
    prompt: string
) {
    // Create root agent span
    const rootSpan = tracer.startSpan("employee_database_agent");

    rootSpan.setAttributes({
        "openinference.span.kind": "AGENT",
        "input.value": prompt,
    });

    // Correctly create root context
    const rootContext = trace.setSpan(
        context.active(),
        rootSpan
    );

    let llmSpan: Span | undefined;
    let thinking = "";
    let response = "";

    const toolSpans = new Map<string, Span>();

    session.subscribe((event) => {
        switch (event.type) {

            case "message_start": {
                if (event.message.role !== "assistant") break;

                thinking = "";
                response = "";

                llmSpan = tracer.startSpan(
                    "llm_generation",
                    {
                        attributes: {
                            "openinference.span.kind": "LLM",
                        },
                    },
                    rootContext
                );

                break;
            }

            case "message_update": {
                const update = event.assistantMessageEvent;

                if (update?.type === "thinking_delta") {
                    thinking += update.delta;
                }

                if (update?.type === "text_delta") {
                    response += update.delta;
                }

                break;
            }

            case "message_end": {
                if (event.message.role !== "assistant") break;

                llmSpan?.setAttributes({
                    "output.value": JSON.stringify(event.message.content),
                    "llm.model_name": event.message.model ?? "unknown",
                    "agent.thinking": thinking,
                    "llm.token_count.prompt":
                        event.message.usage?.input ?? 0,
                    "llm.token_count.completion":
                        event.message.usage?.output ?? 0,
                });

                llmSpan?.end();
                llmSpan = undefined;

                break;
            }

            case "tool_execution_start": {
                const span = tracer.startSpan(
                    event.toolName,
                    {
                        attributes: {
                            "openinference.span.kind": "TOOL",
                            "tool.name": event.toolName,
                            "input.value": JSON.stringify(event.args),
                        },
                    },
                    rootContext
                );

                toolSpans.set(event.toolCallId, span);

                break;
            }

            case "tool_execution_end": {
                const span = toolSpans.get(event.toolCallId);

                span?.setAttribute(
                    "output.value",
                    JSON.stringify(event.result)
                );

                if (event.isError) {
                    span?.setStatus({
                        code: SpanStatusCode.ERROR,
                    });
                }

                span?.end();
                toolSpans.delete(event.toolCallId);

                break;
            }
        }
    });

    return {
        finish(error?: unknown) {

            llmSpan?.end();

            for (const span of toolSpans.values()) {
                span.end();
            }

            toolSpans.clear();

            rootSpan.setAttribute(
                "output.value",
                response
            );

            if (error) {
                rootSpan.setStatus({
                    code: SpanStatusCode.ERROR,
                    message: String(error),
                });
            }

            rootSpan.end();
        },
    };
}
