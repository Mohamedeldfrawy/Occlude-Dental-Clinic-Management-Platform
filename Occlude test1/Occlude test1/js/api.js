// ============================================================
//  js/api.js – Central REST API Utility
// ============================================================

export const API_BASE = "http://localhost:5000/api";

export function getToken() {
    return localStorage.getItem("token");
}

export function setToken(token) {
    localStorage.setItem("token", token);
}

export function removeToken() {
    localStorage.removeItem("token");
}

export function logout() {
    removeToken();
    window.location.href = "login.html";
}

export function authGuard() {
    const token = getToken();
    if (!token) {
        window.location.href = "login.html";
        return null;
    }
    document.body.style.visibility = "visible";
    return token;
}

// export async function apiFetch(path, options = {}) {
//     const url = `${API_BASE}${path}`;
//     const headers = {
//         "Content-Type": "application/json",
//         ...(options.headers || {})
//     };

export async function apiFetch(path, options = {}) {

    const url = `${API_BASE}${path}`;

    const headers = {
        ...(options.headers || {})
    };

    if (!(options.body instanceof FormData)) {

        headers["Content-Type"] = "application/json";

    }
    const token = getToken();
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (!response.ok) {
        let errMessage = "An error occurred";
        try {
            const errData = await response.json();
            errMessage = errData.message || errMessage;
        } catch (e) {
            errMessage = response.statusText;
        }
        throw new Error(errMessage);
    }

    // Attempt to parse JSON, if no content return null
    try {
        const text = await response.text();
        return text ? JSON.parse(text) : null;
    } catch (e) {
        return null;
    }
}
