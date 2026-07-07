/**
 * TravelMate - Routes Page JS
 * Fetches routes, populates via templates, and handles optimizer.
 */

Toast.init();

const TRANSPORT_ICONS = {
    'bus': 'Bus', 'train': 'Train', 'flight': 'Flight', 'car': 'Car',
    'bike': 'Bike', 'walk': 'Walk', 'boat': 'Boat', 'taxi': 'Taxi',
};
const ROUTE_COLORS = [
    'rgba(0,212,170,0.12)', 'rgba(124,58,237,0.12)',
    'rgba(249,115,22,0.12)', 'rgba(59,130,246,0.12)',
];

function createRouteCard(route, color) {
    const template = document.getElementById('route-card-template');
    const card = template.content.cloneNode(true);
    const mode = (route.transportMode || 'car').toLowerCase();
    const icon = TRANSPORT_ICONS[mode] || 'Car';

    const iconEl = card.querySelector('[data-field="icon"]');
    iconEl.style.background = color || ROUTE_COLORS[(route.id || 0) % ROUTE_COLORS.length];
    iconEl.style.fontSize = '0.9rem';
    iconEl.style.padding = '4px 8px';
    iconEl.style.fontWeight = '700';
    iconEl.style.border = '2px solid var(--brown)';
    iconEl.style.borderRadius = 'var(--radius-sm)';
    iconEl.textContent = icon;

    card.querySelector('[data-field="path"]').textContent = (route.source || '?') + ' to ' + (route.destination || '?');
    card.querySelector('[data-field="distance"]').textContent = (route.distance || '?') + ' km';
    card.querySelector('[data-field="time"]').textContent = (route.estimatedTravelTime || '?') + ' hrs';
    card.querySelector('[data-field="mode"]').textContent = route.transportMode || 'N/A';

    const deleteBtn = card.querySelector('[data-action="delete"]');
    if (deleteBtn) {
        if (route.id) {
            deleteBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (confirm('Are you sure you want to delete this route?')) {
                    try {
                        await API.Routes.delete(route.id);
                        Toast.show('Route deleted successfully', 'success');
                        const cardElement = deleteBtn.closest('.route-result-card');
                        if (cardElement) {
                            cardElement.remove();
                        }
                        loadRoutes();
                    } catch (err) {
                        Toast.show(err.message || 'Failed to delete route', 'error');
                    }
                }
            });
        } else {
            deleteBtn.remove();
        }
    }

    return card;
}

// ============================================
// Load All Routes
// ============================================
async function loadRoutes() {
    const loadingEl = document.getElementById('routes-loading');
    const emptyEl = document.getElementById('routes-empty');
    const listEl = document.getElementById('routes-list');

    try {
        const routes = await API.Routes.getAll();
        loadingEl.classList.add('hidden');

        if (routes.length === 0) {
            emptyEl.classList.remove('hidden');
            return;
        }

        listEl.classList.remove('hidden');
        listEl.innerHTML = '';

        routes.forEach(route => {
            listEl.appendChild(createRouteCard(route));
        });
    } catch (err) {
        loadingEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
        emptyEl.querySelector('h3').textContent = 'Failed to load routes';
        emptyEl.querySelector('p').textContent = err.message;
    }
}

// ============================================
// Route Optimizer
// ============================================
async function optimizeRoute() {
    const source = document.getElementById('opt-source').value.trim();
    const dest = document.getElementById('opt-dest').value.trim();
    const criteria = document.getElementById('opt-criteria').value;

    if (!source || !dest) {
        Toast.show('Please enter source and destination', 'warning');
        return;
    }

    const resultsDiv = document.getElementById('optimize-results');
    resultsDiv.innerHTML = '<div class="spinner"></div>';

    try {
        const results = await API.Routes.optimize(source, dest, criteria);

        if (!results || results.length === 0) {
            resultsDiv.innerHTML = `
                <div class="empty-state" style="padding: 24px 0;">
                    <h3>No routes found</h3>
                    <p>Try different source/destination or add new routes.</p>
                </div>
            `;
            return;
        }

        resultsDiv.innerHTML = '';
        const heading = document.createElement('h3');
        heading.style.cssText = 'color: var(--accent-teal); font-size: 0.9rem; margin-bottom: 12px;';
        heading.textContent = 'Optimized Results (' + criteria + ')';
        resultsDiv.appendChild(heading);

        const container = document.createElement('div');
        container.style.cssText = 'display: flex; flex-direction: column; gap: 12px;';

        results.forEach(route => {
            container.appendChild(createRouteCard(route, 'rgba(0,212,170,0.12)'));
        });

        resultsDiv.appendChild(container);
    } catch (err) {
        resultsDiv.innerHTML = '<p style="color: var(--accent-red);">Error: ' + err.message + '</p>';
    }
}

// ============================================
// Add Route
// ============================================
function showAddRouteModal() {
    const formHTML = document.getElementById('add-route-form-template').innerHTML;
    Modal.show('Add Route', formHTML, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('add-route-form').requestSubmit()">Add Route</button>
    `);

    setTimeout(() => {
        document.getElementById('add-route-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await API.Routes.create({
                    source: document.getElementById('route-source').value,
                    destination: document.getElementById('route-dest').value,
                    distance: parseFloat(document.getElementById('route-distance').value) || null,
                    estimatedTravelTime: parseFloat(document.getElementById('route-time').value) || null,
                    transportMode: document.getElementById('route-mode').value,
                });
                Modal.hide();
                Toast.show('Route added!', 'success');
                loadRoutes();
            } catch (err) {
                Toast.show(err.message || 'Failed to add route', 'error');
            }
        });
    }, 50);
}

// ============================================
// Bindings & Init
// ============================================
document.getElementById('btn-add-route').addEventListener('click', showAddRouteModal);
document.getElementById('btn-optimize').addEventListener('click', optimizeRoute);

loadRoutes();
