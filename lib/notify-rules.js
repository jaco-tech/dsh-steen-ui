// The one place that decides how important an event is and what each level does.
// Fixed rules on facts from DSH, never the model's judgement and never message
// text. No browser or Node APIs, so a server-side channel can import this file.
// lib/client.js carries the block between the markers verbatim (hand-written
// client, no build step); test/notify-rules.test.mjs fails when they differ.

// <notify-rules>
var LONG_JOB_MS = 60000;

// browser: "unless-viewing" = unless the user is looking at that conversation;
//          "when-away" = only when no assistant tab has the user's attention.
// chat is not built; it is here so a later channel uses the same levels.
var LEVELS = {
  important: { title: true, browser: "unless-viewing", chat: "long-unread" },
  normal: { title: true, browser: "when-away", chat: "never" },
  quiet: { title: false, browser: "never", chat: "never" },
};

// event: { kind: "waiting" }
//      | { kind: "finished", failed, scheduled, durationMs }
// durationMs is undefined when nobody saw the job run (it ended before the page
// was opened); such a job counts as long, so an unread result is not hidden.
function classify(event) {
  if (event.kind === "waiting") return "important";
  if (event.kind !== "finished") return "quiet";
  var long = event.durationMs === undefined || event.durationMs >= LONG_JOB_MS;
  if (event.failed) return long || event.scheduled ? "important" : "quiet";
  return long ? "normal" : "quiet";
}

// attention: { conversation: looking at this conversation, assistant: looking at any }
function wantsBrowser(level, attention) {
  var rule = LEVELS[level].browser;
  if (rule === "unless-viewing") return !attention.conversation;
  if (rule === "when-away") return !attention.assistant;
  return false;
}
// </notify-rules>

export { LONG_JOB_MS, LEVELS, classify, wantsBrowser };
