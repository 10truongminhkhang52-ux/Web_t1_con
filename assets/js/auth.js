// Demo authentication backed by json-server. Do not use this password flow in production.
const API_URL = "http://localhost:3000";

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "./login.html";
}

function requireLogin() {
  const user = getCurrentUser();
  if (!user) window.location.href = "./login.html";
  return user;
}

function showMessage(text, type = "error") {
  const box = document.getElementById("msg");
  if (!box) return;
  box.textContent = text;
  box.className = `msg ${type}`;
}

function setLoading(form, isLoading) {
  const button = form.querySelector('button[type="submit"]');
  button.disabled = isLoading;
  button.textContent = isLoading ? "Please wait…" : button.dataset.label;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.status === 204 ? null : response.json();
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.querySelector('button[type="submit"]').dataset.label = "Create account";
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const firstName = document.getElementById("first-name").value.trim();
    const lastName = document.getElementById("last-name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirm").value;

    if (password.length < 6) return showMessage("Password must contain at least 6 characters.");
    if (password !== confirm) return showMessage("Passwords do not match.");

    setLoading(registerForm, true);
    try {
      const matches = await request(`/users?email=${encodeURIComponent(email)}`);
      if (matches.length) {
        showMessage("An account already uses this email address.");
        return;
      }
      await request("/users", {
        method: "POST",
        body: JSON.stringify({ name: `${firstName} ${lastName}`.trim(), email, password }),
      });
      showMessage("Account created. Redirecting to sign in…", "success");
      window.setTimeout(() => { window.location.href = "./login.html"; }, 900);
    } catch (error) {
      showMessage("Could not create your account. Start json-server and try again.");
    } finally {
      setLoading(registerForm, false);
    }
  });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.querySelector('button[type="submit"]').dataset.label = "Sign in";
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    setLoading(loginForm, true);
    try {
      const matches = await request(`/users?email=${encodeURIComponent(email)}`);
      const user = matches.find((account) => account.password === password);
      if (!user) {
        showMessage("Email or password is incorrect.");
        return;
      }
      localStorage.setItem("currentUser", JSON.stringify({ id: user.id, name: user.name, email: user.email }));
      window.location.href = "./shop.html";
    } catch (error) {
      showMessage("Could not sign in. Start json-server and try again.");
    } finally {
      setLoading(loginForm, false);
    }
  });
}
