/**
 * TravelMate API Service Layer
 * Centralized fetch wrapper with JWT token injection
 */
const API = (() => {
    const BASE_URL ='https://travelmate-backend-4ad8.onrender.com/api';

    function getToken() { return localStorage.getItem('tm_token'); }
    function setToken(token) { localStorage.setItem('tm_token', token); }
    function removeToken() { localStorage.removeItem('tm_token'); localStorage.removeItem('tm_user'); }
    function getUser() { try { return JSON.parse(localStorage.getItem('tm_user')); } catch { return null; } }
    function setUser(user) { localStorage.setItem('tm_user', JSON.stringify(user)); }
    function isLoggedIn() { return !!getToken(); }

    async function request(endpoint, options = {}) {
        const url = `${BASE_URL}${endpoint}`;
        const headers = { 'Content-Type': 'application/json', ...options.headers };
        const token = getToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;

        try {
            const response = await fetch(url, { ...options, headers });

            if (response.status === 401) {
                removeToken();
                if (!window.location.pathname.includes('index.html')) {
                    window.location.href = 'index.html';
                    Toast.show('Session expired. Please log in again.', 'warning');
                }
                throw new Error('Unauthorized');
            }

            if (response.status === 204 || response.headers.get('content-length') === '0') return null;

            const contentType = response.headers.get('content-type');
            let data;
            if (contentType && contentType.includes('application/json')) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {
                const errorMessage = typeof data === 'object' ? (data.message || data.error || JSON.stringify(data)) : data;
                throw new Error(errorMessage || `Request failed with status ${response.status}`);
            }
            return data;
        } catch (error) {
            if (error.message === 'Unauthorized') throw error;
            console.error(`API Error [${options.method || 'GET'} ${endpoint}]:`, error);
            throw error;
        }
    }

    const Auth = {
        async login(username, password) {
            const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
            if (data && data.accessToken) {
                setToken(data.accessToken);
                try {
                    const payload = JSON.parse(atob(data.accessToken.split('.')[1]));
                    setUser({ username: payload.sub, role: payload.role || 'TRAVELER', fullName: payload.fullName || payload.sub });
                } catch { setUser({ username, role: 'TRAVELER', fullName: username }); }
            }
            return data;
        },
        async register(userData) { return request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }); },
        logout() { removeToken(); window.location.href = 'index.html'; },
    };

    const Trips = {
        async getAll() { return request('/trips'); },
        async create(trip) { return request('/trips', { method: 'POST', body: JSON.stringify(trip) }); },
        async update(id, trip) { return request(`/trips/${id}`, { method: 'PUT', body: JSON.stringify(trip) }); },
        async delete(id) { return request(`/trips/${id}`, { method: 'DELETE' }); },
    };

    const Destinations = {
        async getAll() { return request('/destinations'); },
        async getById(id) { return request(`/destinations/${id}`); },
        async create(dest) { return request('/destinations', { method: 'POST', body: JSON.stringify(dest) }); },
        async update(id, dest) { return request(`/destinations/${id}`, { method: 'PUT', body: JSON.stringify(dest) }); },
        async delete(id) { return request(`/destinations/${id}`, { method: 'DELETE' }); },
    };

    const Expenses = {
        async getByTrip(tripId) { return request(`/trips/${tripId}/expenses`); },
        async add(tripId, expense) { return request(`/trips/${tripId}/expenses`, { method: 'POST', body: JSON.stringify(expense) }); },
    };

    const Itineraries = {
        async getByTrip(tripId) { return request(`/trips/${tripId}/itineraries`); },
        async add(tripId, itinerary) { return request(`/trips/${tripId}/itineraries`, { method: 'POST', body: JSON.stringify(itinerary) }); },
    };

    const Routes = {
        async getAll() { return request('/routes'); },
        async create(route) { return request('/routes', { method: 'POST', body: JSON.stringify(route) }); },
        async delete(id) { return request(`/routes/${id}`, { method: 'DELETE' }); },
        async optimize(source, destination, criteria) {
            const params = new URLSearchParams({ source, destination, criteria });
            return request(`/routes/optimize?${params.toString()}`);
        },
    };

    return { Auth, Trips, Destinations, Expenses, Itineraries, Routes, getUser, setUser, isLoggedIn, getToken };
})();
