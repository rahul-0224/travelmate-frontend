/**
 * TravelMate - Sidebar Controller
 * Populates user profile, highlights active nav, handles mobile toggle,
 * and controls admin-only nav visibility.
 * Include on every authenticated page.
 */

/** Toggle mobile sidebar */
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar-overlay').classList.toggle('active');
}

/** Show the user account modal */
function showUserMenu() {
    const user = API.getUser();
    Modal.show('Account', `
        <div class="text-center" style="padding: 16px 0;">
            <div class="user-avatar" style="width:64px;height:64px;font-size:1.5rem;margin:0 auto 16px;">
                ${user?.fullName?.charAt(0).toUpperCase() || '?'}
            </div>
            <h3 style="margin-bottom:4px;">${user?.fullName || 'User'}</h3>
            <p style="color:var(--text-secondary);font-size:0.9rem;">${user?.username || ''}</p>
            <span class="badge badge-teal" style="margin-top:8px;display:inline-block;">${user?.role || ''}</span>
        </div>
    `, `
        <button class="btn btn-danger btn-full" onclick="API.Auth.logout(); window.location.href='index.html';">
            Sign Out
        </button>
    `);
}

/** Initialize sidebar on page load */
(function initSidebar() {
    const user = API.getUser();
    if (!user) return;

    // Populate user profile
    const avatarEl = document.getElementById('user-avatar');
    const nameEl = document.getElementById('user-name');
    const roleEl = document.getElementById('user-role');
    if (avatarEl) avatarEl.textContent = user.fullName?.charAt(0).toUpperCase() || '?';
    if (nameEl) nameEl.textContent = user.fullName || 'User';
    if (roleEl) roleEl.textContent = user.role || '';

    // Show admin nav items
    if (user.role === 'ADMIN') {
        const adminNav = document.getElementById('admin-nav-section');
        if (adminNav) adminNav.style.display = 'block';
    }

    // Highlight active nav item based on current page
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    document.querySelectorAll('.nav-item').forEach(item => {
        const href = item.getAttribute('href');
        if (href === currentPage) {
            item.classList.add('active');
        }
    });
})();
