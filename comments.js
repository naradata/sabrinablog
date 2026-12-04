// Comments at the bottom of a post, stored in a free Supabase database.
// Until SUPABASE_URL and SUPABASE_KEY are filled in, no comment box shows.
// To delete a comment: Supabase dashboard > Table Editor > comments.
const SUPABASE_URL = "https://gtsfehcxfuxofwiszecp.supabase.co";  // e.g. "https://abcdefgh.supabase.co"
const SUPABASE_KEY = "sb_publishable_Ct8dsX2ZPjikt66i_PNK9w_TpSI-EUy";  // the project's publishable (anon) key; it is meant to be public

function supabaseHeaders() {
  const headers = { apikey: SUPABASE_KEY };
  // older "anon" keys also go in the Authorization header
  if (SUPABASE_KEY.startsWith("eyJ")) headers.Authorization = "Bearer " + SUPABASE_KEY;
  return headers;
}

// Supabase gives times like "2026-12-04T05:48:00+00:00"; show them in the reader's time.
function formatCommentDate(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return formatDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}`);
}

async function loadComments(postId, list) {
  const url = `${SUPABASE_URL}/rest/v1/comments?select=name,body,created_at` +
    `&post_id=eq.${encodeURIComponent(postId)}&order=created_at.asc`;
  list.textContent = "";
  let comments;
  try {
    const response = await fetch(url, { headers: supabaseHeaders() });
    if (!response.ok) throw new Error(response.status);
    comments = await response.json();
  } catch {
    list.textContent = "Comments couldn't load right now.";
    return;
  }
  if (!comments.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No comments yet.";
    list.appendChild(empty);
    return;
  }
  for (const comment of comments) {
    const item = document.createElement("div");
    item.className = "comment";
    const meta = document.createElement("p");
    meta.className = "comment-meta";
    const name = document.createElement("b");
    name.textContent = comment.name;
    const date = document.createElement("span");
    date.className = "comment-date";
    date.textContent = formatCommentDate(comment.created_at);
    meta.append(name, " ", date);
    const body = document.createElement("p");
    body.className = "comment-body";
    body.textContent = comment.body;
    item.append(meta, body);
    list.appendChild(item);
  }
}

function setUpComments(postId, section) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  section.hidden = false;
  const list = section.querySelector(".comment-list");
  const form = section.querySelector("form");
  const status = section.querySelector(".comment-status");
  loadComments(postId, list);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    // a hidden field people never see; bots that fill it in are ignored
    if (form.website.value) return;
    const name = form.commenter.value.trim() || "anonymous";
    const body = form.body.value.trim();
    if (!body) return;
    const button = form.querySelector("button");
    button.disabled = true;
    status.textContent = "posting...";
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/comments`, {
        method: "POST",
        headers: { ...supabaseHeaders(), "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ post_id: postId, name, body }),
      });
      if (!response.ok) throw new Error(response.status);
      form.body.value = "";
      status.textContent = "";
      await loadComments(postId, list);
    } catch {
      status.textContent = "That didn't go through. Try again in a bit.";
    }
    button.disabled = false;
  });
}
