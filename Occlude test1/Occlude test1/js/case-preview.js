

import { apiFetch } from "./api.js";

// Complaint → procedure label mapping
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

document.addEventListener("DOMContentLoaded", async () => {

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const loadingMsg = document.getElementById("loading-msg");
    const errorMsg   = document.getElementById("error-msg");
    const content    = document.getElementById("content");

    if (!id) {

        loadingMsg.style.display = "none";

        errorMsg.textContent = "No case ID provided.";

        errorMsg.style.display = "block";

        return;
    }

    try {

        const response = await apiFetch(`/patients/${id}`);

        const data = response.data;

        if (!data) {

            loadingMsg.style.display = "none";

            errorMsg.textContent = "Case not found or may have been deleted.";

            errorMsg.style.display = "block";

            return;
        }

        // Complaint label
        const label =
            COMPLAINT_LABELS[data.complaint] ??
            data.complaint ??
            "General";

        // Preferred days
        const daysText = Array.isArray(data.preferredDays)
            ? data.preferredDays.join(", ")
            : (data.preferredDays ?? "Flexible");

        // Fill UI
        document.getElementById("case-procedure").textContent = label;

        document.getElementById("case-complaint").textContent =
            data.complaint || "Not specified";

        document.getElementById("case-age").textContent =
            data.age ? `${data.age} years` : "Not specified";

        document.getElementById("case-days").textContent =
            daysText;

        document.getElementById("case-details").textContent =
            data.description || "No additional details provided.";

        // Handle X-Ray / Photo
        if (data.xRayPhoto) {

            const imgEl = document.getElementById("case-xray");

            imgEl.src =
                `http://localhost:5000/uploads/${data.xRayPhoto}`;

            imgEl.style.display = "block";

            document.getElementById("no-xray-msg").style.display = "none";
        }

        // Show content
        loadingMsg.style.display = "none";

        content.style.display = "block";

    } catch (err) {

        console.error("Error fetching case details:", err);

        loadingMsg.style.display = "none";

        errorMsg.textContent =
            "Error loading case data. Please try again later.";

        errorMsg.style.display = "block";
    }

});