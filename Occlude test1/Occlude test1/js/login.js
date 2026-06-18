// ============================================================
//  js/login.js  –  REST Authentication: Sign In
// ============================================================

import { apiFetch, setToken } from "./api.js";

// ── DOM references ──
const form = document.getElementById("loginForm");
const emailEl = document.getElementById("email");
const passEl = document.getElementById("password");
const msgEl = document.getElementById("loginMessage");
const btn = document.getElementById("loginBtn");
const forgotPassBtn = document.getElementById("forgotPassBtn");

// ── Form submit ──
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Clear previous message
    msgEl.textContent = "";
    msgEl.style.color = "";

    // Loading state
    btn.disabled = true;
    btn.textContent = "Signing you in";

    try {
        const res = await apiFetch("/signIn", {
            method: "POST",
            body: JSON.stringify({
                email: emailEl.value.trim(),
                password: passEl.value
            })
        });

        if (res && res.token) {
            setToken(res.token);
        }

        // ✅ Success → redirect
        window.location.href = "dashboard.html";

    } catch (err) {
        // ❌ Show Arabic error, re-enable button
        msgEl.textContent = err.message || "Unexpected error , Please try again";
        msgEl.style.color = "#c0392b";

        btn.disabled = false;
        btn.textContent = "Login";
    }
});

// ── Forgot Password ──
forgotPassBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    if (emailEl.value.trim() === "") {
        msgEl.textContent = "Please enter your email first to receive the reset link.";
        msgEl.style.color = "#c0392b";
        return;
    }

    // Loading state
    msgEl.textContent = "Sending reset link...";
    msgEl.style.color = ""; // or keep a neutral color

    try {
        await apiFetch("/auth/forgot-password", {
            method: "POST",
            body: JSON.stringify({
                email: emailEl.value.trim()
            })
        });
        msgEl.textContent = "Password reset link sent to your email.";
        msgEl.style.color = "#27ae60"; // Green for success
    } catch (err) {
        msgEl.style.color = "#c0392b"; // Red for error
        msgEl.textContent = err.message || "Failed to send reset link. Please try again.";
    }
});
