/**
 * TravelMate - Admin Destinations Page JS
 * Admin-only CRUD for destinations using HTML templates.
 */

Toast.init();

// Admin guard
const user = API.getUser();
if (!user || user.role !== 'ADMIN') {
    Toast.show('Access denied. Admin only.', 'error');
    window.location.href = 'dashboard.html';
}

const GRADIENTS = [
    'linear-gradient(135deg, #00d4aa, #3b82f6)',
    'linear-gradient(135deg, #7c3aed, #ec4899)',
    'linear-gradient(135deg, #f97316, #eab308)',
    'linear-gradient(135deg, #3b82f6, #7c3aed)',
    'linear-gradient(135deg, #ec4899, #f97316)',
];
const PLACE_EMOJIS = ['🏔', '🏖', '🏛', '🌄', '🌆', '🏝', '⛩', '🗻'];

function populateAdminDestCard(card, dest) {
    const gradient = 'var(--brown)';
    const placeholder = 'No Image';

    const imageEl = card.querySelector('[data-field="image"]');
    imageEl.style.background = gradient;
    imageEl.style.color = 'var(--cream)';

    if (dest.imageUrl) {
        const img = document.createElement('img');
        img.src = dest.imageUrl;
        img.alt = dest.placeName;
        img.onerror = function () { this.style.display = 'none'; this.parentElement.textContent = placeholder; };
        imageEl.appendChild(img);
    } else {
        imageEl.insertAdjacentText('afterbegin', placeholder);
    }

    if (dest.price) {
        const priceEl = card.querySelector('[data-field="price"]');
        priceEl.textContent = '₹' + parseFloat(dest.price).toLocaleString();
        priceEl.classList.remove('hidden');
    }

    card.querySelector('[data-field="name"]').textContent = dest.placeName;
    card.querySelector('[data-field="location"]').textContent = dest.location;
    card.querySelector('[data-field="description"]').textContent = dest.description;

    // Wire up edit/delete
    card.querySelector('[data-action="edit"]').addEventListener('click', () => showEditDestModal(dest));
    card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteDest(dest.id));
}

// ============================================
// Load Destinations
// ============================================
async function loadAdminDestinations() {
    const loadingEl = document.getElementById('admin-dest-loading');
    const emptyEl = document.getElementById('admin-dest-empty');
    const gridEl = document.getElementById('admin-dest-grid');

    loadingEl.classList.remove('hidden');
    emptyEl.classList.add('hidden');
    gridEl.classList.add('hidden');
    gridEl.innerHTML = '';

    try {
        const destinations = await API.Destinations.getAll();
        loadingEl.classList.add('hidden');

        if (destinations.length === 0) {
            emptyEl.classList.remove('hidden');
            return;
        }

        gridEl.classList.remove('hidden');
        const template = document.getElementById('admin-dest-card-template');

        destinations.forEach((dest, i) => {
            const card = template.content.cloneNode(true);
            card.querySelector('.animate-in').style.animationDelay = (i * 0.06) + 's';
            populateAdminDestCard(card, dest);
            gridEl.appendChild(card);
        });
    } catch (err) {
        loadingEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
        emptyEl.querySelector('h3').textContent = 'Failed to load destinations';
        emptyEl.querySelector('p').textContent = err.message;
    }
}

// ============================================
// Create Destination
// ============================================
function showCreateDestModal() {
    const formHTML = document.getElementById('create-dest-form-template').innerHTML;
    Modal.show('Add Destination', formHTML, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('create-dest-form').requestSubmit()">Add Destination</button>
    `);

    setTimeout(() => {
        document.getElementById('create-dest-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await API.Destinations.create({
                    placeName: document.getElementById('dest-name').value,
                    location: document.getElementById('dest-location').value,
                    description: document.getElementById('dest-desc').value,
                    price: parseFloat(document.getElementById('dest-price').value) || null,
                    imageUrl: document.getElementById('dest-image').value || null,
                });
                Modal.hide();
                Toast.show('Destination added!', 'success');
                loadAdminDestinations();
            } catch (err) {
                Toast.show(err.message || 'Failed to add destination', 'error');
            }
        });
    }, 50);
}

// ============================================
// Edit Destination
// ============================================
function showEditDestModal(dest) {
    const formHTML = document.getElementById('edit-dest-form-template').innerHTML;
    Modal.show('Edit Destination', formHTML, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('edit-dest-form').requestSubmit()">Save Changes</button>
    `);

    setTimeout(() => {
        document.getElementById('edit-dest-id').value = dest.id;
        document.getElementById('edit-dest-name').value = dest.placeName;
        document.getElementById('edit-dest-location').value = dest.location;
        document.getElementById('edit-dest-desc').value = dest.description;
        document.getElementById('edit-dest-price').value = dest.price || '';
        document.getElementById('edit-dest-image').value = dest.imageUrl || '';

        document.getElementById('edit-dest-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await API.Destinations.update(dest.id, {
                    placeName: document.getElementById('edit-dest-name').value,
                    location: document.getElementById('edit-dest-location').value,
                    description: document.getElementById('edit-dest-desc').value,
                    price: parseFloat(document.getElementById('edit-dest-price').value) || null,
                    imageUrl: document.getElementById('edit-dest-image').value || null,
                });
                Modal.hide();
                Toast.show('Destination updated!', 'success');
                loadAdminDestinations();
            } catch (err) {
                Toast.show(err.message || 'Failed to update destination', 'error');
            }
        });
    }, 50);
}

// ============================================
// Delete Destination
// ============================================
function deleteDest(id) {
    Modal.show('Delete Destination', `
        <div class="text-center" style="padding: 16px 0;">
            <h3>Delete this destination?</h3>
            <p style="color: var(--text-secondary); margin-top: 8px;">This action cannot be undone.</p>
        </div>
    `, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-danger" id="btn-confirm-delete-dest">Delete</button>
    `);

    setTimeout(() => {
        document.getElementById('btn-confirm-delete-dest').addEventListener('click', async () => {
            try {
                await API.Destinations.delete(id);
                Modal.hide();
                Toast.show('Destination deleted', 'success');
                loadAdminDestinations();
            } catch (err) {
                Toast.show(err.message || 'Failed to delete destination', 'error');
            }
        });
    }, 50);
}

// ============================================
// Bindings & Init
// ============================================
document.getElementById('btn-add-destination').addEventListener('click', showCreateDestModal);
const btnFirst = document.getElementById('btn-add-first-dest');
if (btnFirst) btnFirst.addEventListener('click', showCreateDestModal);

loadAdminDestinations();
