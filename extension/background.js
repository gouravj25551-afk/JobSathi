// Service worker: holds the logged-in session and talks to the JobSathi
// API. Runs in the extension's own context, so host_permissions in
// manifest.json lets it fetch our API cross-origin without needing CORS
// headers on the server.
const API_BASE = "http://localhost:3000";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message).then(sendResponse);
  return true; // keep the message channel open for the async response
});

async function handleMessage(message) {
  switch (message.type) {
    case "LOGIN":
      return login(message.email, message.password);
    case "LOGOUT":
      await chrome.storage.local.remove("session");
      return { success: true };
    case "GET_SESSION":
      return getSession();
    case "LOOKUP_APPLICATION":
      return lookupApplication(message.payload);
    case "FETCH_RESUME_PDF":
      return fetchResumePdf(message.applicationId);
    default:
      return { error: `Unknown message type: ${message.type}` };
  }
}

async function getSession() {
  const { session } = await chrome.storage.local.get(["session"]);
  return session ?? null;
}

async function login(email, password) {
  let res;
  try {
    res = await fetch(`${API_BASE}/api/extension/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return { error: `Couldn't reach JobSathi at ${API_BASE}. Is the app running?` };
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data.error || "Login failed." };

  await chrome.storage.local.set({
    session: { accessToken: data.accessToken, email },
  });
  return { success: true, email };
}

async function lookupApplication(payload) {
  const session = await getSession();
  if (!session) return { error: "Please log in from the JobSathi extension icon first." };

  const params = new URLSearchParams(payload);
  const res = await fetch(`${API_BASE}/api/extension/lookup?${params}`, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data.error || "Couldn't look up this job." };
  return data;
}

async function fetchResumePdf(applicationId) {
  const session = await getSession();
  if (!session) return { error: "Please log in from the JobSathi extension icon first." };

  const res = await fetch(
    `${API_BASE}/api/extension/resume-pdf?applicationId=${encodeURIComponent(applicationId)}`,
    { headers: { Authorization: `Bearer ${session.accessToken}` } }
  );
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: data.error || "Couldn't fetch your tailored resume." };
  }

  const buffer = await res.arrayBuffer();
  return { base64: arrayBufferToBase64(buffer) };
}

function arrayBufferToBase64(buffer) {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}
