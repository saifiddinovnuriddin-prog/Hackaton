// Simple hash for demo (not secure; use proper lib in prod)
function hashPassword(pw) {
    return btoa(pw);  // Base64 as placeholder
}

// Validate email
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Get/Set localStorage
function getLocal(key, defaultVal = []) {
    return JSON.parse(localStorage.getItem(key)) || defaultVal;
}

function setLocal(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
}

// Session management
function setSession(role, id) {
    setLocal('session', { role, id });
}

function getSession() {
    return getLocal('session', null);
}

function clearSession() {
    localStorage.removeItem('session');
    window.location.href = 'index.html';
}