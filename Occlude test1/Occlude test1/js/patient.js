

// ============================================================
//  js/patient.js  –  Patient Registration (with image upload)
// ============================================================

import { apiFetch } from "./api.js";

// ── DOM refs ──────────────────────────────────────────────────
const patientForm = document.getElementById("patientForm");

const submitBtn =
    patientForm.querySelector("button[type='submit']");

// ── Form submission ───────────────────────────────────────────
patientForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    // Collect checked preferred days
    const selectedDays = [
        ...document.querySelectorAll("input[name='day']:checked")
    ].map((cb) => cb.value);

    // Get uploaded image
    const image =
        document.getElementById("patientImage").files[0];

    // Create FormData
    const formData = new FormData();

    // Append fields
    formData.append(
        "name",
        document.getElementById("patientName").value.trim()
    );

    formData.append(
        "phone",
        document.getElementById("patientPhone").value.trim()
    );

    formData.append(
        "email",
        document.getElementById("patientEmail").value.trim()
    );

    formData.append(
        "age",
        document.getElementById("patientAge").value.trim()
    );

    formData.append(
        "gender",
        document.getElementById("patientGender").value
    );

    formData.append(
        "governorate",
        document.getElementById("patientGov").value.trim()
    );

    formData.append(
        "city",
        document.getElementById("patientCity").value.trim()
    );

    formData.append(
        "complaint",
        document.getElementById("complaint").value
    );

    formData.append(
        "description",
        document.getElementById("description").value.trim()
    );

    formData.append(
        "status",
        "available"
    );

    // Preferred days
    selectedDays.forEach((day) => {

        formData.append("preferredDays", day);

    });

    // Append image if exists
    if (image) {

        formData.append("image", image);

    }

    // Basic validation
    if (
        !document.getElementById("patientName").value.trim() ||

        !document.getElementById("patientPhone").value.trim() ||

        !document.getElementById("patientEmail").value.trim() ||

        !document.getElementById("complaint").value
    ) {

        alert(
            "Please fill in your name, phone, email, and complaint before submitting."
        );

        return;
    }

    // Disable button while saving
    submitBtn.disabled = true;

    submitBtn.textContent = "Submitting…";

    try {

        await apiFetch("/patients", {

            method: "POST",

            body: formData

        });

        Swal.fire({

            title: "Success!",

            text:
                "Patient registered successfully! A dental student will contact you soon.",

            icon: "success",

            confirmButtonText: "OK",

            confirmButtonColor: "#00BFA5"

        }).then(() => {

            patientForm.reset();

            submitBtn.disabled = false;

            submitBtn.textContent = "Find a Dentist";

        });

    } catch (err) {

        console.error("API error:", err);

        alert(
            "❌ Something went wrong. Please check your connection and try again."
        );

        submitBtn.disabled = false;

        submitBtn.textContent = "Find a Dentist";
    }

});