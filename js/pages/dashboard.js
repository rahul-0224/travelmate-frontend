/**
 * TravelMate - Dashboard Page JS
 * Fetches data and populates the stats and recent trips already in HTML.
 */

Toast.init();

(async function loadDashboard() {
    // Set welcome name
    const user = API.getUser();
    const welcomeEl = document.getElementById('welcome-name');
    if (welcomeEl && user) welcomeEl.textContent = user.fullName || 'Traveler';

    try {
        const [trips, destinations] = await Promise.all([
            API.Trips.getAll().catch(() => []),
            API.Destinations.getAll().catch(() => []),
        ]);

        const totalBudget = trips.reduce((sum, t) => sum + (parseFloat(t.budget) || 0), 0);
        const activeTrips = trips.filter(t => {
            const now = new Date().toISOString().split('T')[0];
            return t.startDate <= now && t.endDate >= now;
        }).length;

        // Populate stat cards
        document.getElementById('stat-total-trips').textContent = trips.length;
        document.getElementById('stat-active-trips').textContent = activeTrips;
        document.getElementById('stat-total-budget').textContent = '₹' + totalBudget.toLocaleString();
        document.getElementById('stat-destinations').textContent = destinations.length;

        // Hide loading
        document.getElementById('recent-trips-loading').classList.add('hidden');

        if (trips.length === 0) {
            // Show empty state
            document.getElementById('recent-trips-empty').classList.remove('hidden');
        } else {
            // Populate recent trip cards via template
            const grid = document.getElementById('recent-trips-grid');
            const template = document.getElementById('trip-card-template');
            grid.classList.remove('hidden');

            trips.slice(0, 3).forEach(trip => {
                const card = template.content.cloneNode(true);
                const budget = parseFloat(trip.budget) || 0;
                const spent = parseFloat(trip.totalExpense) || 0;
                const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;

                const catEl = card.querySelector('[data-field="category"]');
                catEl.textContent = trip.category || 'Leisure';
                catEl.classList.add((trip.category || 'leisure').toLowerCase());

                card.querySelector('[data-field="title"]').textContent = trip.title;
                card.querySelector('[data-field="dates"]').textContent = formatDate(trip.startDate) + ' — ' + formatDate(trip.endDate);
                card.querySelector('[data-field="budget"]').textContent = '₹' + budget.toLocaleString();

                const spentEl = card.querySelector('[data-field="spent"]');
                spentEl.textContent = '₹' + spent.toLocaleString();
                spentEl.style.color = pct > 90 ? 'var(--accent-red)' : 'var(--accent-coral)';

                const barFill = card.querySelector('[data-field="bar-fill"]');
                barFill.style.width = pct + '%';
                if (pct > 90) barFill.classList.add('danger');
                else if (pct > 70) barFill.classList.add('warning');

                card.querySelector('[data-field="bar-pct"]').textContent = pct.toFixed(0) + '% used';
                card.querySelector('[data-field="bar-left"]').textContent = '₹' + (budget - spent).toLocaleString() + ' left';

                grid.appendChild(card);
            });
        }
    } catch (err) {
        document.getElementById('recent-trips-loading').classList.add('hidden');
        document.getElementById('recent-trips-empty').classList.remove('hidden');
        document.querySelector('#recent-trips-empty h3').textContent = 'Failed to load dashboard';
        document.querySelector('#recent-trips-empty p').textContent = err.message;
    }
})();
