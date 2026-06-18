// ============================================================
//  js/search.js  –  Route Guard + Patient Cards + Filtering
// ============================================================

// Initialize EmailJS with the public key (emailjs is a browser global from CDN)
emailjs.init("bOuoC-bSyhdKntUBP");

import { apiFetch, authGuard, logout } from "./api.js";

// ── Route Guard ──────────────────────────────────────────────
let currentUser = null;

const token = authGuard();
if (token) {
    initPage();
}

async function initPage() {
    try {
        currentUser = await apiFetch("/profile");
        const welcomeEl = document.getElementById("welcomeUser");
        if (welcomeEl && currentUser && currentUser.fullName) {
            welcomeEl.textContent = `Welcome, ${currentUser.fullName} 👋`;
        }
    } catch (e) {
        console.warn("Could not fetch user profile", e);
    }
    loadPatients();
}

// ── Logout ───────────────────────────────────────────────────
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        logout();
    });
}

// ── State ────────────────────────────────────────────────────
let allPatients = [];   // full list from REST API

// ── Complaint → procedure label mapping ──────────────────────
// Matches the option values in patient.html
const COMPLAINT_LABELS = {
    cold_sensitivity: "Endo (Nerve)",
    night_pain:       "Endo (Nerve)",
    food_impaction:   "Operative",
    bleeding:         "Scaling & Polishing",
    calculus:         "Scaling & Polishing",
    extraction:       "Surgery (Extraction)",
    wisdom:           "Surgery (Extraction)",
    swelling:         "Surgery (Abscess)"
};

// Complaint → filter category (matches <select id="caseType"> values)
const COMPLAINT_CATEGORY = {
    cold_sensitivity: "endo",
    night_pain:       "endo",
    food_impaction:   "operative",
    bleeding:         "perio",
    calculus:         "perio",
    extraction:       "surgery",
    wisdom:           "surgery",
    swelling:         "surgery"
};

// ── Fetch patients from REST API ────────────────────────────
async function loadPatients() {
    const grid = document.getElementById("casesContainer");
    grid.innerHTML = `<p style="color:#718096;grid-column:1/-1;padding:20px;">Loading cases…</p>`;

    try {
        // Only show patients that are still available (not yet requested/approved)
        // allPatients = await apiFetch("/patients?status=available") || [];
        const response = await apiFetch("/patients?status=available");
                allPatients = response.data || [];

        if (allPatients.length === 0) {
            grid.innerHTML = `<p style="color:#718096;grid-column:1/-1;padding:20px;">No available patients at the moment.</p>`;
            const stat = document.getElementById("statAvailable");
            if (stat) stat.textContent = "0";
            return;
        }

        renderCards(allPatients);

        // Update the Available Cases stat card
        const stat = document.getElementById("statAvailable");
        if (stat) stat.textContent = allPatients.length;
    } catch (err) {
        console.error("Error fetching patients:", err);
        grid.innerHTML = `<p style="color:red;grid-column:1/-1;padding:20px;">Failed to load patients. Please refresh.</p>`;
    }
}


// ── Render patient cards ─────────────────────────────────────
function renderCards(patients) {
    const grid = document.getElementById("casesContainer");
    grid.innerHTML = "";

    if (patients.length === 0) {
        grid.innerHTML = `<p style="color:#718096;grid-column:1/-1;padding:20px;">No patients match your filters.</p>`;
        return;
    }

    patients.forEach((patient) => {
        const label   = COMPLAINT_LABELS[patient.complaint] ?? patient.complaint ?? "General";
        const daysText = Array.isArray(patient.preferredDays)
            ? patient.preferredDays.join(", ")
            : (patient.preferredDays ?? "Flexible");

        const cardHTML = `
        <div class="case-card"
             data-complaint="${patient.complaint ?? ""}"
             data-days="${(patient.preferredDays ?? []).join(",").toLowerCase()}">

            <span class="case-tag">${escapeHTML(label)}</span>

            <h4>${escapeHTML(patient.name ?? "Patient Case")}</h4>

            <div class="case-info"><strong>Details:</strong> ${escapeHTML(patient.description || "No details provided")}</div>
            <div class="case-info"><strong>Available:</strong> ${escapeHTML(daysText)}</div>
            <div style="display: flex; gap: 10px; margin-top: 15px;">
                <button class="view-btn" data-id="${patient._id}" style="flex: 1; margin-top: 0;">Request Case</button>
                <button class="view-details-btn" data-id="${patient._id}" style="flex: 1; background-color: #00BFA5; color: white; border: none; padding: 10px; border-radius: 6px; cursor: pointer; font-size: 0.88rem; font-weight: 600; font-family: inherit;">View Details</button>
            </div>
        </div>`;

        grid.insertAdjacentHTML("beforeend", cardHTML);
    });
}

// ── Event Delegation – Buttons ──────────────────────
// Attached once to the grid; fires for every button regardless of re-renders.
document.getElementById("casesContainer").addEventListener("click", (e) => {
    const reqBtn = e.target.closest(".view-btn");
    if (reqBtn) handleRequest(reqBtn);

    const detailsBtn = e.target.closest(".view-details-btn");
    if (detailsBtn) {
        window.location.href = `case-preview.html?id=${detailsBtn.dataset.id}`;
    }
});

// ── Filter logic ─────────────────────────────────────────────
function applyFilters() {
    const caseTypeVal   = document.getElementById("caseType").value.toLowerCase();
    const availVal      = document.getElementById("availability").value.toLowerCase();

    const filtered = allPatients.filter((p) => {
        // Case-type filter
        const category = COMPLAINT_CATEGORY[p.complaint] ?? "";
        if (caseTypeVal && category !== caseTypeVal) return false;

        // Availability filter
        if (availVal) {
            const days = (Array.isArray(p.preferredDays) ? p.preferredDays.join(",") : "").toLowerCase();
            if (!days.includes(availVal)) return false;
        }

        return true;
    });

    renderCards(filtered);
}

document.getElementById("caseType").addEventListener("change",    applyFilters);
document.getElementById("availability").addEventListener("change", applyFilters);

// ── Request Case handler ─────────────────────────────────────
async function handleRequest(btn) {
    const patientId = btn.dataset.id;

    // Optimistically disable the button while the request is in-flight
    btn.textContent = "Requesting…";
    btn.disabled    = true;

    try {
        await apiFetch(`/patients/${patientId}/request`, {
            method: "PUT"
        });

        // Remove the card from the DOM so it no longer appears
        const card = btn.closest(".case-card");
        if (card) card.remove();

        // Confirm to the user
        showToast("✅ Case requested successfully! Check your Dashboard.");

        // Send email notification to the patient
        try {
            const patientData = allPatients.find(p => p._id === patientId) || {};
            const studentName = currentUser?.fullName || "A dental student";

            const templateParams = {
                patient_email: patientData.email  ?? "",
                patient_name:  patientData.name   ?? "Patient",
                patient_phone: patientData.phone  ?? "N/A",
                student_name:  studentName
            };

            await emailjs.send("service_puxogir", "template_uxy40vu", templateParams);
            console.log("📧 Email sent successfully to patient!");
        } catch (emailErr) {
            console.warn("⚠️ EmailJS failed (case still requested):", emailErr);
        }

    } catch (err) {
        console.error("Error requesting case:", err);
        // Restore the button so the student can retry
        btn.textContent = "Request Case";
        btn.disabled    = false;
        alert("Something went wrong. Please try again.");
    }
}

// ── XSS helper ───────────────────────────────────────────────
function escapeHTML(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// ── Toast notification ───────────────────────────────────────
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => { toast.classList.remove("show"); }, 3000);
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