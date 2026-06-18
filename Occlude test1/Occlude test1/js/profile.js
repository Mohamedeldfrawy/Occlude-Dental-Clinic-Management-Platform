// ============================================================
//  js/profile.js  –  My Profile Page
// ============================================================

import { apiFetch, authGuard, logout } from "./api.js";

// ── Auth Guard ────────────────────────────────────────────────
const token = authGuard();
if (token) {
    loadProfile();
}

// ── Logout ────────────────────────────────────────────────────
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        logout();
    });
}

// ── Fetch & Render ────────────────────────────────────────────
async function loadProfile() {
    try {
        const d = await apiFetch("/profile");

        const fullName = d.fullName ?? "Student";
        const email    = d.email    ?? "—";
        const done     = d.casesDone  ?? 0;
         const req      = d.casesReq   ?? 20;
        // const req = 20;

        // ── Header ────────────────────────────────────────────
        setText("prof-name",     fullName);
        setText("prof-email",    email);
        setText("welcomeMessage", fullName);
        setAvatar(fullName);

        // ── Card 1: Personal Info ─────────────────────────────
        setText("prof-fullname", fullName);
        setText("prof-contact",  email);
        setText("prof-done",     done);
        setText("prof-req",      req);
        setHTML("prof-verified", verifiedBadge(d.verified));

        // ── Card 2: Academic Status ───────────────────────────
        setText("uni-name",      d.university   ?? "—");
        setText("faculty",       d.faculty      ?? "—");
        setText("student-level", d.level        ?? "—");

        // ── Card 3: Clinical Progress ─────────────────────────
        const pct = req > 0 ? Math.min(Math.round((done / req) * 100), 100) : 0;

        setText("total-patients",  done);
        setText("prog-req-echo",   req);
        setText("prog-label",      `${pct}%`);
        setText("specialty-focus", d.specialty  ?? "General Dentistry");

        // Animate the progress bar after a brief paint delay
        requestAnimationFrame(() => {
            const bar = document.getElementById("prog-bar");
            if (bar) bar.style.width = `${pct}%`;
        });

        // ── Card 4: Contact & Location ────────────────────────
        setText("prof-phone", d.phone       ?? "—");
        setText("prof-gov",   d.governorate ?? "—");
        setText("prof-city",  d.city        ?? "—");

    } catch (err) {
        console.error("Error loading profile:", err);
        setText("prof-name", "Could not load profile — please refresh.");
    }
}

// ── Helpers ───────────────────────────────────────────────────

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value);
}

function setHTML(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

/** Derive up to 2 uppercase initials from a full name and inject into #prof-avatar. */
function setAvatar(name) {
    const avatar = document.getElementById("prof-avatar");
    if (!avatar) return;
    const initials = name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("");
    avatar.textContent = initials || "?";
}

/** Return a coloured verified/pending badge HTML string. */
function verifiedBadge(verified) {
    return verified
        ? `<span style="background:#d1fae5;color:#065f46;border:1px solid #a7f3d0;
                        padding:3px 12px;border-radius:20px;font-size:0.78rem;font-weight:700;">
               ✔ Verified
           </span>`
        : `<span style="background:#fef3c7;color:#92400e;border:1px solid #fde68a;
                        padding:3px 12px;border-radius:20px;font-size:0.78rem;font-weight:700;">
               Pending Verification
           </span>`;
}

document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.querySelector('.sidebar');
    const menuBtn = document.querySelector('.mobile-menu-btn');

    if (menuBtn && sidebar) {
        // Handle opening/closing cleanly via JS
        menuBtn.addEventListener('click', function(e) {
            e.stopPropagation(); // Prevent the document click listener from firing immediately
            sidebar.classList.toggle('active');
        });
    }

    // Handle clicking outside
    document.addEventListener('click', function(event) {
        if (sidebar && sidebar.classList.contains('active')) {
            const isClickInsideSidebar = sidebar.contains(event.target);
            const isClickOnMenuBtn = menuBtn.contains(event.target);
            
            if (!isClickInsideSidebar && !isClickOnMenuBtn) {
                sidebar.classList.remove('active');
            }
        }
    });
});
