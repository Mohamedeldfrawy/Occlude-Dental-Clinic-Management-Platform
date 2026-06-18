

import { apiFetch, authGuard, logout } from "./api.js";

// DOM Elements
const txtFullName = document.getElementById("set-fullname");
const txtPhone = document.getElementById("set-phone");
const txtGov = document.getElementById("set-gov");
const txtUni = document.getElementById("set-uni");
const selLevel = document.getElementById("set-level");
const txtReq = document.getElementById("set-req");
const txtPwd = document.getElementById("set-pwd");

const btnSaveAll = document.getElementById("btnSaveAll");
const btnSaveTarget = document.getElementById("btnSaveTarget");
const btnSavePwd = document.getElementById("btnSavePwd");
const logoutBtn = document.getElementById("logoutBtn");
const toast = document.getElementById("toast");

// ── Auth Guard ────────────────────────────────────────────────
const token = authGuard();

if (token) {
    loadSettings();
}

// ── Logout ────────────────────────────────────────────────────
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        logout();
    });
}

// ── Load Settings ─────────────────────────────────────────────
async function loadSettings() {
    try {

        const data = await apiFetch("/profile");

        if (data) {

            if (txtFullName)
                txtFullName.value = data.fullName || "";

            if (txtPhone)
                txtPhone.value = data.phoneNumber || "";

            if (txtGov)
                txtGov.value = data.governorate || "";

            if (txtUni)
                txtUni.value = data.universityName || "";

            if (selLevel)
                selLevel.value = data.academicLevel || "";

            if (txtReq)
                txtReq.value = data.casesReq ?? 20;
        }

    } catch (error) {

        console.error("Error loading profile settings:", error);
        showToast("Error loading profile data");

    }
}

// ── Update Profile ────────────────────────────────────────────
async function updateProfile() {

    setButtonsState(true);

    try {

        const updateData = {

            fullName: txtFullName.value.trim(),

            phoneNumber: txtPhone.value.trim(),

            governorate: txtGov.value.trim(),

            universityName: txtUni.value.trim(),

            academicLevel: selLevel.value,

            casesReq: parseInt(txtReq.value) || 20
        };

        await apiFetch('/updateProfile', {

            method: "PUT",

            body: JSON.stringify(updateData)

        });

        showToast("Settings Updated Successfully");

    } catch (error) {

        console.error("Error updating profile:", error);

        showToast("Error updating settings");

    } finally {

        setButtonsState(false);

    }
}

// ── Update Password ───────────────────────────────────────────
async function updateSecurity() {

    const newPwd = txtPwd.value.trim();

    if (!newPwd) {

        showToast("Please enter a new password");
        return;
    }

    if (newPwd.length < 6) {

        showToast("Password must be at least 6 characters");
        return;
    }

    btnSavePwd.disabled = true;
    btnSavePwd.textContent = "Updating...";

    try {

        await apiFetch("/auth/change-password", {

            method: "PUT",

            body: JSON.stringify({
                password: newPwd
            })

        });

        showToast("Password Updated Successfully");

        txtPwd.value = "";

    } catch (error) {

        console.error("Error updating password:", error);

        showToast(error.message || "Failed to update password");

    } finally {

        btnSavePwd.disabled = false;
        btnSavePwd.textContent = "Update Password";

    }
}

// ── Event Listeners ───────────────────────────────────────────
if (btnSaveAll) {
    btnSaveAll.addEventListener("click", updateProfile);
}

if (btnSaveTarget) {
    btnSaveTarget.addEventListener("click", updateProfile);
}

if (btnSavePwd) {
    btnSavePwd.addEventListener("click", updateSecurity);
}

// ── Toast ─────────────────────────────────────────────────────
function showToast(message) {

    if (!toast) return;

    toast.textContent = message;

    toast.className = "toast show";

    setTimeout(() => {

        toast.className = "toast";

    }, 3000);
}

// ── Buttons State ─────────────────────────────────────────────
function setButtonsState(disabled) {

    if (btnSaveAll) {

        btnSaveAll.disabled = disabled;

        btnSaveAll.textContent = disabled
            ? "Saving..."
            : "Save All Profile Changes";
    }

    if (btnSaveTarget) {

        btnSaveTarget.disabled = disabled;

        btnSaveTarget.textContent = disabled
            ? "Saving..."
            : "Save Requirement";
    }
}

// ── Mobile Sidebar ────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {

    const sidebar = document.querySelector(".sidebar");

    const menuBtn = document.querySelector(".mobile-menu-btn");

    if (menuBtn && sidebar) {

        menuBtn.addEventListener("click", function (e) {

            e.stopPropagation();

            sidebar.classList.toggle("active");

        });
    }

    document.addEventListener("click", function (event) {

        if (sidebar && sidebar.classList.contains("active")) {

            const isClickInsideSidebar =
                sidebar.contains(event.target);

            const isClickOnMenuBtn =
                menuBtn.contains(event.target);

            if (!isClickInsideSidebar && !isClickOnMenuBtn) {

                sidebar.classList.remove("active");
            }
        }
    });
});