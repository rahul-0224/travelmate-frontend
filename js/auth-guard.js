/**
 * TravelMate - Auth Guard
 * Redirects to login if user is not authenticated.
 * Include this script on every authenticated page.
 */
(function () {
    if (!API.isLoggedIn()) {
        window.location.href = 'index.html';
    }
})();
