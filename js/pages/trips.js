/**
 * TravelMate - Trips Page JS
 * Fetches trips, clones HTML templates, and handles CRUD via modals.
 */

Toast.init();

// ============================================
// Load Trips
// ============================================
async function loadTrips() {
    const loadingEl = document.getElementById('trips-loading');
    const emptyEl = document.getElementById('trips-empty');
    const gridEl = document.getElementById('trips-grid');

    loadingEl.classList.remove('hidden');
    emptyEl.classList.add('hidden');
    gridEl.classList.add('hidden');
    gridEl.innerHTML = '';

    try {
        const trips = await API.Trips.getAll();
        loadingEl.classList.add('hidden');

        if (trips.length === 0) {
            emptyEl.classList.remove('hidden');
            return;
        }

        gridEl.classList.remove('hidden');
        const template = document.getElementById('trip-card-template');

        trips.forEach((trip, i) => {
            const card = template.content.cloneNode(true);
            const budget = parseFloat(trip.budget) || 0;
            const spent = parseFloat(trip.totalExpense) || 0;
            const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;

            // Set animation delay
            card.querySelector('.animate-in').style.animationDelay = (i * 0.05) + 's';

            // Category badge
            const catEl = card.querySelector('[data-field="category"]');
            catEl.textContent = trip.category || 'Leisure';
            catEl.classList.add((trip.category || 'leisure').toLowerCase());

            // Text fields
            card.querySelector('[data-field="title"]').textContent = trip.title;
            const travelerEl = card.querySelector('[data-field="traveler"]');
            if (trip.traveler) {
                travelerEl.textContent = '👤 ' + (trip.traveler.fullName || trip.traveler.username);
            } else {
                travelerEl.textContent = '';
            }
            card.querySelector('[data-field="dates"]').textContent = formatDate(trip.startDate) + ' — ' + formatDate(trip.endDate);
            card.querySelector('[data-field="budget"]').textContent = '₹' + budget.toLocaleString();

            const spentEl = card.querySelector('[data-field="spent"]');
            spentEl.textContent = '₹' + spent.toLocaleString();
            spentEl.style.color = pct > 90 ? 'var(--accent-red)' : 'var(--accent-coral)';

            // Budget bar
            const barFill = card.querySelector('[data-field="bar-fill"]');
            barFill.style.width = pct + '%';
            if (pct > 90) barFill.classList.add('danger');
            else if (pct > 70) barFill.classList.add('warning');

            card.querySelector('[data-field="bar-pct"]').textContent = pct.toFixed(0) + '% used';
            card.querySelector('[data-field="bar-left"]').textContent = '₹' + (budget - spent).toLocaleString() + ' left';

            // Action links
            card.querySelector('[data-field="link-itinerary"]').href = 'itineraries.html?tripId=' + trip.id;
            card.querySelector('[data-field="link-expenses"]').href = 'expenses.html?tripId=' + trip.id;

            // Edit button
            card.querySelector('[data-action="edit"]').addEventListener('click', () => showEditTripModal(trip));

            // Delete button
            card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteTrip(trip.id));

            gridEl.appendChild(card);
        });
    } catch (err) {
        loadingEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
        emptyEl.querySelector('h3').textContent = 'Failed to load trips';
        emptyEl.querySelector('p').textContent = err.message;
    }
}

// ============================================
// Create Trip
// ============================================
function showCreateTripModal() {
    const formHTML = document.getElementById('create-trip-form-template').innerHTML;
    Modal.show('Create New Trip', formHTML, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('create-trip-form').requestSubmit()">Create Trip</button>
    `);

    // Attach submit handler after modal renders
    setTimeout(() => {
        document.getElementById('create-trip-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await API.Trips.create({
                    title: document.getElementById('trip-title').value,
                    category: document.getElementById('trip-category').value,
                    startDate: document.getElementById('trip-start').value,
                    endDate: document.getElementById('trip-end').value,
                    budget: parseFloat(document.getElementById('trip-budget').value),
                });
                Modal.hide();
                Toast.show('Trip created! 🎉', 'success');
                loadTrips();
            } catch (err) {
                Toast.show(err.message || 'Failed to create trip', 'error');
            }
        });
    }, 50);
}

// ============================================
// Edit Trip
// ============================================
function showEditTripModal(trip) {
    const formHTML = document.getElementById('edit-trip-form-template').innerHTML;
    Modal.show('Edit Trip', formHTML, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('edit-trip-form').requestSubmit()">Save Changes</button>
    `);

    // Populate form fields after modal renders
    setTimeout(() => {
        document.getElementById('edit-trip-id').value = trip.id;
        document.getElementById('edit-trip-title').value = trip.title;
        document.getElementById('edit-trip-category').value = trip.category || 'Leisure';
        document.getElementById('edit-trip-start').value = trip.startDate;
        document.getElementById('edit-trip-end').value = trip.endDate;
        document.getElementById('edit-trip-budget').value = parseFloat(trip.budget) || 0;

        document.getElementById('edit-trip-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await API.Trips.update(trip.id, {
                    title: document.getElementById('edit-trip-title').value,
                    category: document.getElementById('edit-trip-category').value,
                    startDate: document.getElementById('edit-trip-start').value,
                    endDate: document.getElementById('edit-trip-end').value,
                    budget: parseFloat(document.getElementById('edit-trip-budget').value),
                });
                Modal.hide();
                Toast.show('Trip updated!', 'success');
                loadTrips();
            } catch (err) {
                Toast.show(err.message || 'Failed to update trip', 'error');
            }
        });
    }, 50);
}

// ============================================
// Delete Trip
// ============================================
function deleteTrip(id) {
    Modal.show('Delete Trip', `
        <div class="text-center" style="padding: 16px 0;">
            <h3>Are you sure?</h3>
            <p style="color: var(--text-secondary); margin-top: 8px;">This will permanently delete the trip and all its data.</p>
        </div>
    `, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-danger" id="btn-confirm-delete">Delete Trip</button>
    `);

    setTimeout(() => {
        document.getElementById('btn-confirm-delete').addEventListener('click', async () => {
            try {
                await API.Trips.delete(id);
                Modal.hide();
                Toast.show('Trip deleted', 'success');
                loadTrips();
            } catch (err) {
                Toast.show(err.message || 'Failed to delete trip', 'error');
            }
        });
    }, 50);
}

// ============================================
// Button Bindings & Init
// ============================================
document.getElementById('btn-new-trip').addEventListener('click', showCreateTripModal);
document.getElementById('btn-create-first-trip').addEventListener('click', showCreateTripModal);

// Load on page ready
loadTrips();
