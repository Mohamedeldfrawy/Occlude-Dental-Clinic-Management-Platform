// ============================================================
//  js/my_cases.js  –  My Requested Cases Page
// ============================================================

import { apiFetch, authGuard, logout } from "./api.js";

// ── Module-level state ────────────────────────────────────────
let currentUser      = null;
let caseToCompleteId = null;   // set when the Done button is clicked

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

// ── Auth Guard ────────────────────────────────────────────────
const token = authGuard();
if (token) {
    initPage();
}

async function initPage() {
    try {
        currentUser = await apiFetch("/profile");
        // Personalise the page heading
        const welcomeEl = document.getElementById("welcomeUser");
        if (welcomeEl && currentUser && currentUser.fullName) {
            welcomeEl.textContent = `${currentUser.fullName}'s Cases 📋`;
        }
    } catch (e) {
        console.warn("Could not fetch user profile", e);
    }
    await loadMyCases();
}

// ── Logout ────────────────────────────────────────────────────
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        logout();
    });
}

// ── Load & Render Cases ───────────────────────────────────────
async function loadMyCases() {
    const tbody = document.getElementById("myCasesTableBody");
    tbody.innerHTML = `<tr><td colspan="5" class="table-empty">Loading your cases…</td></tr>`;

    try {
        const snapshot = await apiFetch("/cases/mine");
        
        tbody.innerHTML = "";

        if (!snapshot || snapshot.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="table-empty">
                You have no requested cases yet.
                <a href="search.html">Browse available cases →</a>
            </td></tr>`;
            updateStats(0, 0);
            return;
        }

        let countRequested = 0;
        let countDone      = 0;

        snapshot.forEach((p) => {
            const procedure = COMPLAINT_LABELS[p.complaint] ?? p.complaint ?? "General";
            const isDone    = p.status === "completed";

            if (isDone) countDone++;
            else        countRequested++;

            // ── Status badge ──────────────────────────────────
            const badgeHTML = isDone
                ? `<span class="badge badge-done">Done</span>`
                : `<span class="badge badge-requested">In Progress</span>`;

            // ── Row HTML ──────────────────────────────────────────
            const row = document.createElement("tr");
            row.style.cursor     = "pointer";
            row.style.transition = "background 0.2s";

            row.innerHTML = `
                <td><strong>${escapeHTML(p.name ?? "Anonymous")}</strong></td>
                <td>${escapeHTML(procedure)}</td>
                <td>${Array.isArray(p.preferredDays) && p.preferredDays.length ? p.preferredDays.join(", ") : "Not specified"}</td>
                <td>${badgeHTML}</td>
                <td>
                    <button class="btn-contact" 
                            data-phone="${escapeHTML(p.phone || 'N/A')}" 
                            data-email="${escapeHTML(p.email || 'N/A')}"
                            title="View Contact Info">
                        💬 Contact
                    </button>
                    ${!isDone
                        ? `<button class="btn-mark-done" data-id="${p.id || p._id}">✔ Done</button>`
                        : ""}
                </td>`;

            // Row click → navigate to patient details page (unless a button is clicked)
            row.addEventListener("click", (e) => {
                if (!e.target.closest('button') && !e.target.closest('a')) {
                    window.location.href = `patient_details.html?id=${p.id || p._id}`;
                }
            });

            tbody.appendChild(row);
        });

        updateStats(countRequested, countDone);

    } catch (err) {
        console.error("Error loading cases:", err);
        tbody.innerHTML = `<tr><td colspan="5" class="table-empty" style="color:red;">
            Failed to load cases. Please refresh.
        </td></tr>`;
    }
}

// ── Update the 3 stat pills ───────────────────────────────────
function updateStats(requested, done) {
    const total = requested + done;
    const r = document.getElementById("statRequested");
    const d = document.getElementById("statDone");
    const t = document.getElementById("statTotal");
    if (r) r.textContent = requested;
    if (d) d.textContent = done;
    if (t) t.textContent = total;
}

// ── Event Delegation – Global ─────────────────────────
document.addEventListener('click', async (e) => {
    // 1. Handle Contact Button
    const contactBtn = e.target.closest('.btn-contact');
    if (contactBtn) {
        e.preventDefault();
        const phone = contactBtn.getAttribute('data-phone') || 'N/A';
        const email = contactBtn.getAttribute('data-email') || 'N/A';
        
        Swal.fire({
            title: 'Patient Contact Info',
            html: `
                <div style="text-align: left; font-size: 16px; line-height: 1.8; margin-top: 15px; background: #f4f7f6; padding: 15px; border-radius: 8px;">
                    <p style="margin: 0;"><strong>Phone:</strong> <a href="tel:${phone}" style="color: #00BFA5; text-decoration: none; font-weight: bold;">${phone}</a></p>
                    <p style="margin: 10px 0 0 0;"><strong>Email:</strong> <a href="mailto:${email}" style="color: #00BFA5; text-decoration: none; font-weight: bold;">${email}</a></p>
                </div>
            `,
            icon: 'info',
            confirmButtonText: 'Close',
            confirmButtonColor: '#002366'
        });
        return;
    }

    // 2. Handle "Mark as Done" Button
    const doneBtn = e.target.closest('.btn-mark-done');
    if (doneBtn) {
        e.preventDefault();
        const caseId = doneBtn.getAttribute("data-id");
        if (!caseId) return;

        const result = await Swal.fire({
            title: 'Mark as Completed?',
            text: "Are you sure you have finished the treatment for this patient?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#00BFA5',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, Done!',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            doneBtn.disabled = true;
            doneBtn.textContent = "Saving…";
            
            try {
                await apiFetch(`/patients/${caseId}/complete`, {
                    method: "PATCH"
                });

                Swal.fire({
                    title: 'Success!',
                    text: 'Case marked as completed.',
                    icon: 'success',
                    confirmButtonColor: '#002366'
                }).then(() => {
                    // Refresh the table and stats smoothly
                    loadMyCases();
                });

            } catch (err) {
                console.error("Error marking case as done:", err);
                Swal.fire('Error', 'Failed to update case status.', 'error');
                doneBtn.disabled = false;
                doneBtn.textContent = "✔ Done";
            }
        }
    }
});

// ── Toast ─────────────────────────────────────────────────────
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => { toast.classList.remove("show"); }, 3000);
}

// ── XSS helper ────────────────────────────────────────────────
function escapeHTML(str) {
    return String(str)
        .replace(/&/g,  "&amp;")
        .replace(/</g,  "&lt;")
        .replace(/>/g,  "&gt;")
        .replace(/"/g,  "&quot;");
}

// ── Patient details navigation ────────────────────────────────
// Exposed as a global so it can be called from inline handlers if ever needed.
// Primary usage: row.addEventListener('click', ...) inside loadMyCases().
window.viewPatientDetails = function (patientId) {
    window.location.href = `patient_details.html?id=${patientId}`;
};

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