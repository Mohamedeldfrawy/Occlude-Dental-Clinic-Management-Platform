// ============================================================
//  js/patient_details.js
// ============================================================

import { apiFetch, authGuard, logout } from "./api.js";

// ── Complaint → readable procedure label ──────────────────────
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

// ── Extract patient ID from URL ───────────────────────────────
const urlParams = new URLSearchParams(window.location.search);
const patientId = urlParams.get("id");

// If no ID in URL redirect immediately — no point waiting for auth
if (!patientId) {
    window.location.href = "my_cases.html";
}

// ── Auth Guard ────────────────────────────────────────────────
const token = authGuard();
if (token) {
    loadPatientDetails(patientId);
}

// ── Logout ────────────────────────────────────────────────────
document.getElementById("logoutBtn").addEventListener("click", () => {
    logout();
});

// ── Fetch & Render Patient Details ────────────────────────────
async function loadPatientDetails(id) {
    try {
        // const p = await apiFetch(`/patients/${id}`);
        const response = await apiFetch(`/patients/${id}`);
         const p = response.data;

        if (!p) {
            showError("Patient record not found. It may have been removed.");
            clearShimmers();
            return;
        }

        // ── Procedure label ───────────────────────────────────
        const procedure = COMPLAINT_LABELS[p.complaint] ?? p.complaint ?? "General";

        // ── Preferred Days ────────────────────────────────────
        const daysText = Array.isArray(p.preferredDays) && p.preferredDays.length
            ? p.preferredDays.join(", ")
            : "Not specified";

        // ── Status badge HTML ─────────────────────────────────
        // const statusMap = {
        //     available:  { cls: "badge-available",  label: "Available" },
        //     requested:  { cls: "badge-requested",  label: "Requested" },
        //     done:       { cls: "badge-done",        label: "Done" }
        // };

        const statusMap = {
    available: {
        cls: "badge-available",
        label: "Available"
    },

    accepted: {
        cls: "badge-requested",
        label: "Accepted"
    },

    completed: {
        cls: "badge-done",
        label: "Completed"
    }
};
        const { cls, label } = statusMap[p.status] ?? { cls: "badge-available", label: p.status ?? "Unknown" };
        const badgeHTML = `<span class="status-badge ${cls}">${label}</span>`;

        // ── Populate page header ──────────────────────────────
        const name = p.name ?? "Anonymous Patient";
        setText("patientNameHeading", name);
        setText("patientIdSubtitle",  `Case ID: ${id.slice(0, 8).toUpperCase()}`);
        setText("patientIdBadge",     `ID: #${id.slice(0, 6).toUpperCase()}`);

        // ── Populate detail cards ─────────────────────────────
        setText("detailName",        name);
        setHTML("detailPhone",       p.phone
            ? `<a href="tel:${escapeHTML(p.phone)}" style="color:var(--secondary);text-decoration:none;">${escapeHTML(p.phone)}</a>`
            : "Not provided");
        setText("detailProcedure",   procedure);
        setText("detailDays",        daysText);
        setHTML("detailStatus",      badgeHTML);
        setHTML("detailEmail",       p.email
            ? `<a href="mailto:${escapeHTML(p.email)}" style="color:var(--secondary);text-decoration:none;">${escapeHTML(p.email)}</a>`
            : "Not provided");
        setText("detailDescription", p.description || "No additional details were provided by the patient.");

        // ── Populate Timeline ─────────────────────────────────
        if (p.lastVisit) {
            setText("display-last-visit", p.lastVisit);
            document.getElementById("input-last-visit").value = p.lastVisit;
        }
        if (p.nextVisit) {
            setText("display-next-visit", p.nextVisit);
            document.getElementById("input-next-visit").value = p.nextVisit;
        }

    } catch (err) {
        console.error("Error fetching patient details:", err);
        showError("Failed to load patient details. Please go back and try again.");
        clearShimmers();
    }
}

// ── Save Timeline Dates ───────────────────────────────────────
const btnUpdateTimeline = document.getElementById("update-timeline-btn");
if (btnUpdateTimeline) {
    btnUpdateTimeline.addEventListener("click", async () => {
        const lastVisit = document.getElementById("input-last-visit").value;
        const nextVisit = document.getElementById("input-next-visit").value;

        if (!lastVisit && !nextVisit) {
            Swal.fire({ icon: 'warning', title: 'Empty Dates', text: 'Please select at least one date to save.' });
            return;
        }

        btnUpdateTimeline.textContent = "Saving...";
        btnUpdateTimeline.disabled = true;

        try {
            const updates = {};
            if (lastVisit) updates.lastVisit = lastVisit;
            if (nextVisit) updates.nextVisit = nextVisit;

            await apiFetch(`/patients/${patientId}/timeline`
                , {
                method: "PATCH",
                body: JSON.stringify(updates)
            });

            // Update UI
            if (lastVisit) setText("display-last-visit", lastVisit);
            if (nextVisit) setText("display-next-visit", nextVisit);

            // Clear inputs
            document.getElementById("input-last-visit").value = "";
            document.getElementById("input-next-visit").value = "";

            Swal.fire({
                title: 'Success!',
                text: 'Timeline dates have been updated successfully.',
                icon: 'success',
                confirmButtonColor: '#00BFA5'
            });

        } catch (err) {
            console.error("Error saving timeline dates:", err);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to update timeline. Please try again.' });
        } finally {
            btnUpdateTimeline.textContent = "Save Dates";
            btnUpdateTimeline.disabled = false;
        }
    });
}

// ── Helpers ───────────────────────────────────────────────────

/** Set plain text content of an element by ID. */
function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

/** Set innerHTML of an element by ID (for badges / links). */
function setHTML(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

/** Remove loading shimmers from all card-value elements. */
function clearShimmers() {
    document.querySelectorAll(".loading-shimmer").forEach((s) => s.remove());
}

/** Show the error banner with a message. */
function showError(message) {
    const banner = document.getElementById("errorBanner");
    if (banner) {
        banner.textContent = `⚠️ ${message}`;
        banner.style.display = "block";
    }
}

/** XSS-safe string escape. */
function escapeHTML(str) {
    return String(str)
        .replace(/&/g,  "&amp;")
        .replace(/</g,  "&lt;")
        .replace(/>/g,  "&gt;")
        .replace(/"/g,  "&quot;");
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