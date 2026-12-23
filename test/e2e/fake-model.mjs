// A scripted OpenAI-compatible model for the browser test. The last user message
// decides what happens:
//   "answer <ms>"  reply after <ms>
//   "fail <ms>"    HTTP 400 after <ms>
//   "ask"          call ask_user_question, reply once it is answered
import http from "node:http";

const textOf = (content) =>
  typeof content === "string" ? content : (content ?? []).map((part) => part.text ?? "").join(" ");

function decide(messages) {
  const users = messages.filter((m) => m.role === "user").map((m) => textOf(m.content));
  const line = users.reverse().map((t) => /\b(answer|fail) (\d+)\b|\b(ask)\b(?= now)/.exec(t)).find(Boolean);
  if (!line) return { type: "answer", ms: 0 };
  if (line[3]) return { type: messages.at(-1).role === "tool" ? "answer" : "ask", ms: 0 };
  return { type: line[1], ms: Number(line[2]) };
}

export function startFakeModel() {
  const server = http.createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    if (!req.url.endsWith("/chat/completions")) { res.writeHead(404).end(); return; }
    const request = JSON.parse(body);
    // Requests without tools are DSH's own helpers (conversation titles).
    const step = request.tools?.length ? decide(request.messages) : { type: "answer", ms: 0 };
    await new Promise((resolve) => setTimeout(resolve, step.ms));
    if (step.type === "fail") {
      res.writeHead(400, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { message: "scripted failure", type: "invalid_request_error" } }));
      return;
    }
    res.writeHead(200, { "content-type": "text/event-stream" });
    const send = (delta, finish_reason = null) =>
      res.write(`data: ${JSON.stringify({ id: "x", object: "chat.completion.chunk", created: 1, model: request.model, choices: [{ index: 0, delta, finish_reason }] })}\n\n`);
    if (step.type === "ask") {
      const args = { questions: [{ id: "color", header: "Kleur", question: "Welke kleur?", options: [{ label: "Blauw", description: "Blauw" }, { label: "Groen", description: "Groen" }] }] };
      send({ role: "assistant", tool_calls: [{ index: 0, id: "call_" + Date.now(), type: "function", function: { name: "ask_user_question", arguments: JSON.stringify(args) } }] });
      send({}, "tool_calls");
    } else {
      send({ role: "assistant", content: "Klaar." });
      send({}, "stop");
    }
    res.end("data: [DONE]\n\n");
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ port: server.address().port, close: () => server.close() })));
}
