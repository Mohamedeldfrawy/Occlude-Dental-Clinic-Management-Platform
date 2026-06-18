// ============================================================
//  js/signup.js  –  Student Registration
//  Flow:
//    1. Validate passwords match
//    2. Create user via REST API
//    3. Redirect to dashboard.html
// ============================================================

import { apiFetch, setToken } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('studentForm');
    const msg  = document.getElementById('message');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // ── Collect field values by ID ────────────────────────
        const name            = document.getElementById('studentName').value.trim();
        const email           = document.getElementById('studentEmail').value.trim();
        const studentIdNumber = document.getElementById('signup-id-number').value.trim();
        const uni             = document.getElementById('signup-uni').value.trim();
        const level           = document.getElementById('signup-level').value.trim();
        const gov             = document.getElementById('signup-gov').value.trim();
        const phone           = document.getElementById('signup-phone').value.trim();
        const pass            = document.getElementById('password').value;
        const confirmPass     = document.getElementById('confirm_password').value;

        // ── Validate passwords match ──────────────────────────
        if (pass !== confirmPass) {
            if (msg) msg.innerText = '❌ Passwords do not match';
            return;
        }

        // ── Disable button while processing ──────────────────
        const btn = document.getElementById('signupBtn');
        if (btn) { btn.disabled = true; btn.textContent = 'Creating account…'; }

        try {
            const data = {
                   fullName: name,
                     email: email,
                       password: pass,
                       confirmPassword: confirmPass,
                       studentIdCard: studentIdNumber,
                       universityName: uni,
                       academicLevel: level,
                       governorate: gov,
                       phoneNumber: phone
            };
            
            const res = await apiFetch('/signUp', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            if (res && res.token) {
                setToken(res.token);
            }

            // Redirect to profile/dashboard
            window.location.href = 'dashboard.html';

        } catch (error) {
            console.error('Signup error:', error);
            if (msg) msg.innerText = '❌ Error: ' + error.message;
            if (btn) { btn.disabled = false; btn.textContent = 'Create Account'; }
        }
    });
});