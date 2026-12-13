const loginForm = document.getElementById("login-form");
const loggedInView = document.getElementById("logged-in");
const loggedInEmail = document.getElementById("logged-in-email");
const message = document.getElementById("message");
const loginButton = document.getElementById("login-button");

init();

async function init() {
  const session = await chrome.runtime.sendMessage({ type: "GET_SESSION" });
  if (session) showLoggedIn(session.email);
}

function showLoggedIn(email) {
  loginForm.style.display = "none";
  loggedInView.style.display = "block";
  loggedInEmail.textContent = email;
}

function showLoggedOut() {
  loginForm.style.display = "block";
  loggedInView.style.display = "none";
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  loginButton.disabled = true;
  loginButton.textContent = "Logging in…";

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const result = await chrome.runtime.sendMessage({ type: "LOGIN", email, password });

  loginButton.disabled = false;
  loginButton.textContent = "Log in";

  if (result.error) {
    message.textContent = result.error;
    return;
  }
  showLoggedIn(result.email);
});

document.getElementById("logout-button").addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "LOGOUT" });
  showLoggedOut();
});
