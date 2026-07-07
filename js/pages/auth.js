/**
 * TravelMate - Auth Page JS
 * Handles login and register form submissions.
 * The forms are fully defined in index.html / register.html.
 */

// Redirect already-logged-in users to dashboard
if (API.isLoggedIn()) {
    window.location.href = 'dashboard.html';
}

// Initialize toast
Toast.init();

// ============================================
// Login Form Handler
// ============================================
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('login-btn');
        btn.textContent = 'Signing in...';
        btn.disabled = true;
        try {
            const username = document.getElementById('login-username').value;
            const password = document.getElementById('login-password').value;
            await API.Auth.login(username, password);
            Toast.show('Welcome back! 🎉', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 500);
        } catch (err) {
            Toast.show(err.message || 'Login failed. Check your credentials.', 'error');
        } finally {
            btn.textContent = 'Sign In →';
            btn.disabled = false;
        }
    });
}

// ============================================
// Register Form Handler
// ============================================
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('register-btn');
        btn.textContent = 'Creating account...';
        btn.disabled = true;
        try {
            const userData = {
                fullName: document.getElementById('reg-fullname').value,
                username: document.getElementById('reg-username').value,
                email: document.getElementById('reg-email').value,
                password: document.getElementById('reg-password').value,
                phone: document.getElementById('reg-phone').value || null,
                role: document.getElementById('reg-role').value,
            };
            await API.Auth.register(userData);
            Toast.show('Account created! Please sign in.', 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 500);
        } catch (err) {
            Toast.show(err.message || 'Registration failed.', 'error');
        } finally {
            btn.textContent = 'Create Account →';
            btn.disabled = false;
        }
    });
}
