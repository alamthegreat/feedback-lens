const MOCK_FEEDBACK = [
  { id: 1, source: "Discord", content: "Workers AI binding docs are confusing, took me 2 hours to figure out the syntax", timestamp: "2026-03-28" },
  { id: 2, source: "GitHub", content: "D1 database migrations need better error messages when schema conflicts occur", timestamp: "2026-03-27" },
  { id: 3, source: "Support Ticket", content: "Wrangler deploy fails silently when account ID is missing from wrangler.jsonc", timestamp: "2026-03-27" },
  { id: 4, source: "Twitter/X", content: "Cloudflare Workers is genuinely the fastest way to ship a backend, love it", timestamp: "2026-03-26" },
  { id: 5, source: "Discord", content: "KV storage eventual consistency is causing issues in my real-time app", timestamp: "2026-03-26" },
  { id: 6, source: "GitHub", content: "Please add bulk insert support to D1, inserting rows one by one is painfully slow", timestamp: "2026-03-25" },
  { id: 7, source: "Support Ticket", content: "R2 presigned URLs expire too quickly with no easy way to extend them", timestamp: "2026-03-25" },
  { id: 8, source: "Twitter/X", content: "Just migrated my entire backend to Workers + D1. Zero cold starts, incredible DX", timestamp: "2026-03-24" },
  { id: 9, source: "Discord", content: "The Workers dashboard needs a proper log streaming view, current one is hard to read", timestamp: "2026-03-24" },
  { id: 10, source: "GitHub", content: "AI Search semantic search is a game changer for our support ticket clustering", timestamp: "2026-03-23" },
  { id: 11, source: "Support Ticket", content: "Onboarding flow does not make it clear which plan supports D1 — hit a paywall unexpectedly", timestamp: "2026-03-23" },
  { id: 12, source: "Twitter/X", content: "Workers Workflows saved us from building our own retry logic, brilliant product", timestamp: "2026-03-22" },
];

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>FeedbackLens - Cloudflare PM Dashboard</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif; background: #0a0a0a; color: #e5e5e5; min-height: 100vh; }
  header { background: #f6821f; padding: 20px 32px; display: flex; align-items: center; gap: 12px; }
  header h1 { font-size: 1.4rem; font-weight: 700; color: #fff; }
  header span { font-size: 0.85rem; color: rgba(255,255,255,0.8); margin-left: auto; }
  .container { max-width: 1100px; margin: 0 auto; padding: 32px 24px; }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
  .stat-card { background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 10px; padding: 20px; }
  .stat-label { font-size: 0.75rem; color: #888; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
  .stat-value { font-size: 2rem; font-weight: 700; color: #f6821f; }
  .stat-sub { font-size: 0.8rem; color: #666; margin-top: 4px; }
  .section-title { font-size: 1rem; font-weight: 600; color: #aaa; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.05em; }
  .filters { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
  .filter-btn { padding: 6px 14px; border-radius: 20px; border: 1px solid #333; background: #1a1a1a; color: #aaa; cursor: pointer; font-size: 0.8rem; }
  .filter-btn.active { background: #f6821f; border-color: #f6821f; color: #fff; }
  .feedback-list { display: flex; flex-direction: column; gap: 12px; }
  .feedback-card { background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 10px; padding: 16px 20px; display: flex; gap: 16px; align-items: flex-start; }
  .source-badge { padding: 4px 10px; border-radius: 6px; font-size: 0.7rem; font-weight: 600; white-space: nowrap; text-transform: uppercase; }
  .badge-Discord { background: #5865f220; color: #5865f2; }
  .badge-GitHub { background: #ffffff15; color: #ccc; }
  .badge-Support { background: #f6821f20; color: #f6821f; }
  .badge-Twitter { background: #1d9bf020; color: #1d9bf0; }
  .feedback-body { flex: 1; }
  .feedback-content { font-size: 0.9rem; color: #ddd; line-height: 1.5; margin-bottom: 8px; }
  .feedback-meta { font-size: 0.75rem; color: #555; }
  .sentiment { padding: 3px 10px; border-radius: 20px; font-size: 0.7rem; font-weight: 600; margin-left: auto; white-space: nowrap; align-self: center; }
  .sentiment-positive { background: #22c55e20; color: #22c55e; }
  .sentiment-negative { background: #ef444420; color: #ef4444; }
  .sentiment-neutral { background: #eab30820; color: #eab308; }
  .ai-summary { background: #1a1a1a; border: 1px solid #2a2a2a; border-left: 3px solid #f6821f; border-radius: 10px; padding: 20px; margin-bottom: 32px; }
  .ai-label { font-size: 0.7rem; color: #f6821f; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700; margin-bottom: 8px; }
  .ai-text { font-size: 0.9rem; color: #bbb; line-height: 1.6; font-style: italic; }
  @media (max-width: 600px) { .stats { grid-template-columns: repeat(2, 1fr); } }
</style>
</head>
<body>
<header>
  <h1>FeedbackLens</h1>
  <span>Cloudflare PM Feedback Dashboard</span>
</header>
<div class="container">
  <div class="ai-summary">
    <div class="ai-label">Workers AI - Live Summary</div>
    <div class="ai-text" id="ai-text">Analysing feedback with Llama 3...</div>
  </div>
  <div class="stats" id="stats"></div>
  <div class="section-title">Feedback Feed</div>
  <div class="filters" id="filters"></div>
  <div class="feedback-list" id="feedback-list"></div>
</div>
<script>
var allFeedback = [];
var activeFilter = "All";

function getBadgeClass(source) {
  if (source === "Discord") return "badge-Discord";
  if (source === "GitHub") return "badge-GitHub";
  if (source === "Twitter/X") return "badge-Twitter";
  return "badge-Support";
}

function renderStats(stats) {
  var html = "";
  html += "<div class='stat-card'><div class='stat-label'>Total Feedback</div><div class='stat-value'>" + stats.total + "</div><div class='stat-sub'>across all sources</div></div>";
  html += "<div class='stat-card'><div class='stat-label'>Positive</div><div class='stat-value'>" + stats.positive + "</div><div class='stat-sub'>sentiment</div></div>";
  html += "<div class='stat-card'><div class='stat-label'>Negative</div><div class='stat-value'>" + stats.negative + "</div><div class='stat-sub'>need attention</div></div>";
  html += "<div class='stat-card'><div class='stat-label'>Sources</div><div class='stat-value'>" + stats.sources + "</div><div class='stat-sub'>channels tracked</div></div>";
  document.getElementById("stats").innerHTML = html;
}

function renderFilters() {
  var sources = ["All"];
  for (var i = 0; i < allFeedback.length; i++) {
    if (sources.indexOf(allFeedback[i].source) === -1) {
      sources.push(allFeedback[i].source);
    }
  }
  var html = "";
  for (var j = 0; j < sources.length; j++) {
    var cls = sources[j] === activeFilter ? "filter-btn active" : "filter-btn";
    html += "<button class='" + cls + "' data-source='" + sources[j] + "'>" + sources[j] + "</button>";
  }
  document.getElementById("filters").innerHTML = html;
  var btns = document.querySelectorAll(".filter-btn");
  for (var k = 0; k < btns.length; k++) {
    btns[k].addEventListener("click", function() {
      activeFilter = this.getAttribute("data-source");
      renderFilters();
      renderFeedback();
    });
  }
}

function renderFeedback() {
  var filtered = [];
  for (var i = 0; i < allFeedback.length; i++) {
    if (activeFilter === "All" || allFeedback[i].source === activeFilter) {
      filtered.push(allFeedback[i]);
    }
  }
  var html = "";
  for (var j = 0; j < filtered.length; j++) {
    var f = filtered[j];
    html += "<div class='feedback-card'>";
    html += "<span class='source-badge " + getBadgeClass(f.source) + "'>" + f.source + "</span>";
    html += "<div class='feedback-body'><div class='feedback-content'>" + f.content + "</div>";
    html += "<div class='feedback-meta'>" + f.timestamp + "</div></div>";
    html += "<span class='sentiment sentiment-" + f.sentiment + "'>" + f.sentiment + "</span>";
    html += "</div>";
  }
  document.getElementById("feedback-list").innerHTML = html;
}

fetch("/api/feedback").then(function(r) { return r.json(); }).then(function(data) {
  allFeedback = data.feedback;
  renderStats(data.stats);
  renderFilters();
  renderFeedback();
});

fetch("/api/summary").then(function(r) { return r.json(); }).then(function(data) {
  document.getElementById("ai-text").textContent = data.summary;
  document.getElementById("ai-text").style.fontStyle = "normal";
});
</script>
</body>
</html>`;

function analyseSentiment(content) {
  const lower = content.toLowerCase();
  const positive = ['love', 'incredible', 'brilliant', 'great', 'amazing', 'saved', 'fantastic', 'zero', 'game changer'];
  const negative = ['confusing', 'fails', 'issue', 'slow', 'hard', 'missing', 'error', 'problem', 'paywall', 'too quickly'];
  if (positive.some(w => lower.includes(w))) return 'positive';
  if (negative.some(w => lower.includes(w))) return 'negative';
  return 'neutral';
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/') {
      return new Response(HTML, { headers: { 'Content-Type': 'text/html' } });
    }

    if (url.pathname === '/api/feedback') {
      const feedback = MOCK_FEEDBACK.map(f => ({ ...f, sentiment: analyseSentiment(f.content) }));
      const stats = {
        total: feedback.length,
        positive: feedback.filter(f => f.sentiment === 'positive').length,
        negative: feedback.filter(f => f.sentiment === 'negative').length,
        sources: new Set(feedback.map(f => f.source)).size,
      };
      return Response.json({ feedback, stats });
    }

    if (url.pathname === '/api/summary') {
      let summary = "Feedback analysis complete. Key themes: documentation clarity issues with Workers AI bindings, D1 performance requests (bulk inserts, better error messages), and strong positive sentiment around Workers performance and Workflows. Immediate attention needed on onboarding flow — users hitting unexpected paywalls when trying D1.";

      if (env.AI) {
        try {
          const feedbackText = MOCK_FEEDBACK.map(f => '- [' + f.source + '] ' + f.content).join('\n');
          const response = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
            messages: [
              { role: 'system', content: 'You are a product manager assistant. Summarise the following customer feedback in 2-3 sentences. Identify the top themes, sentiment, and any urgent issues.' },
              { role: 'user', content: feedbackText }
            ]
          });
          summary = response.response || summary;
        } catch (e) {
          // fallback to static summary
        }
      }

      return Response.json({ summary });
    }

    return new Response('Not found', { status: 404 });
  },
};
