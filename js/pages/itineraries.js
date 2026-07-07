/**
 * TravelMate - Itineraries Page JS
 * Reads tripId from URL params, fetches itineraries, populates timeline via templates.
 */

Toast.init();

const tripId = new URLSearchParams(window.location.search).get('tripId');

if (!tripId) {
    window.location.href = 'trips.html';
}

document.getElementById('trip-id-label').textContent = tripId;

// ============================================
// Load Itineraries
// ============================================
async function loadItineraries() {
    const loadingEl = document.getElementById('itinerary-loading');
    const emptyEl = document.getElementById('itinerary-empty');
    const timelineEl = document.getElementById('itinerary-timeline');

    try {
        const itineraries = await API.Itineraries.getByTrip(tripId);
        itineraries.sort((a, b) => (a.dayNumber || 0) - (b.dayNumber || 0));

        loadingEl.classList.add('hidden');

        if (itineraries.length === 0) {
            emptyEl.classList.remove('hidden');
            return;
        }

        timelineEl.classList.remove('hidden');
        timelineEl.innerHTML = '';
        const template = document.getElementById('timeline-item-template');

        itineraries.forEach((item, i) => {
            const node = template.content.cloneNode(true);

            node.querySelector('.animate-in').style.animationDelay = (i * 0.08) + 's';
            node.querySelector('[data-field="day"]').textContent = 'Day ' + (item.dayNumber || '?');
            node.querySelector('[data-field="activity"]').textContent = item.activity || 'Unnamed Activity';

            const destEl = node.querySelector('[data-field="destination"]');
            if (item.destination) {
                destEl.textContent = (item.destination.placeName || '') + ' — ' + (item.destination.location || '');
            } else {
                destEl.style.display = 'none';
            }

            const costEl = node.querySelector('[data-field="cost"]');
            if (item.estimatedExpense) {
                costEl.textContent = 'Est. Cost: ₹' + parseFloat(item.estimatedExpense).toLocaleString();
            } else {
                costEl.style.display = 'none';
            }

            timelineEl.appendChild(node);
        });
    } catch (err) {
        loadingEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
        emptyEl.querySelector('h3').textContent = 'Failed to load itinerary';
        emptyEl.querySelector('p').textContent = err.message;
    }
}

// ============================================
// Add Itinerary Activity
// ============================================
function showAddItineraryModal() {
    const formHTML = document.getElementById('add-itinerary-form-template').innerHTML;
    Modal.show('Add Itinerary Activity', formHTML, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('add-itin-form').requestSubmit()">Add Activity</button>
    `);

    setTimeout(() => {
        document.getElementById('add-itin-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const payload = {
                    dayNumber: parseInt(document.getElementById('itin-day').value),
                    activity: document.getElementById('itin-activity').value,
                    estimatedExpense: parseFloat(document.getElementById('itin-cost').value) || 0,
                };
                const destId = document.getElementById('itin-dest-id').value;
                if (destId) {
                    payload.destination = { id: parseInt(destId) };
                }
                await API.Itineraries.add(tripId, payload);
                Modal.hide();
                Toast.show('Activity added to itinerary!', 'success');
                loadItineraries();
            } catch (err) {
                Toast.show(err.message || 'Failed to add activity', 'error');
            }
        });
    }, 50);
}

// ============================================
// Bindings & Init
// ============================================
document.getElementById('btn-add-activity').addEventListener('click', showAddItineraryModal);
document.getElementById('btn-add-first-activity').addEventListener('click', showAddItineraryModal);
loadItineraries();
