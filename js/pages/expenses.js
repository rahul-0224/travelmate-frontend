/**
 * TravelMate - Expenses Page JS
 * Reads tripId from URL params, fetches expenses, populates table via templates.
 */

Toast.init();

const tripId = new URLSearchParams(window.location.search).get('tripId');

if (!tripId) {
    window.location.href = 'trips.html';
}

// Set trip ID label
document.getElementById('trip-id-label').textContent = tripId;

// ============================================
// Load Expenses
// ============================================
async function loadExpenses() {
    const loadingEl = document.getElementById('expenses-loading');
    const cardEl = document.getElementById('expenses-card');
    const emptyEl = document.getElementById('expenses-empty');
    const tableWrapper = document.getElementById('expenses-table-wrapper');
    const tbody = document.getElementById('expenses-tbody');
    const categoryBreakdown = document.getElementById('category-breakdown');
    const categoryBadges = document.getElementById('category-badges');

    try {
        const expenses = await API.Expenses.getByTrip(tripId);

        const total = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
        const byCategory = {};
        expenses.forEach(e => {
            const cat = e.category || 'Other';
            byCategory[cat] = (byCategory[cat] || 0) + (parseFloat(e.amount) || 0);
        });

        // Populate stats
        document.getElementById('stat-total-spent').textContent = '₹' + total.toLocaleString();
        document.getElementById('stat-expense-count').textContent = expenses.length;
        document.getElementById('stat-category-count').textContent = Object.keys(byCategory).length;

        // Category breakdown badges
        if (Object.keys(byCategory).length > 0) {
            categoryBreakdown.classList.remove('hidden');
            categoryBadges.innerHTML = '';
            Object.entries(byCategory).forEach(([cat, amt]) => {
                const badge = document.createElement('div');
                badge.className = 'badge badge-purple';
                badge.style.cssText = 'padding:8px 16px;font-size:0.85rem;';
                badge.textContent = cat + ': ₹' + amt.toLocaleString();
                categoryBadges.appendChild(badge);
            });
        }

        // Hide loading, show card
        loadingEl.classList.add('hidden');
        cardEl.classList.remove('hidden');

        if (expenses.length === 0) {
            emptyEl.classList.remove('hidden');
        } else {
            tableWrapper.classList.remove('hidden');
            tbody.innerHTML = '';
            const rowTemplate = document.getElementById('expense-row-template');

            expenses.forEach(exp => {
                const row = rowTemplate.content.cloneNode(true);
                row.querySelector('[data-field="date"]').textContent = formatDate(exp.date);
                row.querySelector('[data-field="category"]').textContent = exp.category;
                row.querySelector('[data-field="amount"]').textContent = '₹' + parseFloat(exp.amount).toLocaleString();
                tbody.appendChild(row);
            });
        }
    } catch (err) {
        loadingEl.classList.add('hidden');
        cardEl.classList.remove('hidden');
        emptyEl.classList.remove('hidden');
        emptyEl.querySelector('h3').textContent = 'Failed to load expenses';
        emptyEl.querySelector('p').textContent = err.message;
    }
}

// ============================================
// Add Expense
// ============================================
function showAddExpenseModal() {
    const formHTML = document.getElementById('add-expense-form-template').innerHTML;
    Modal.show('Add Expense', formHTML, `
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-primary" onclick="document.getElementById('add-expense-form').requestSubmit()">Add Expense</button>
    `);

    setTimeout(() => {
        // Set default date to today
        document.getElementById('exp-date').value = new Date().toISOString().split('T')[0];

        document.getElementById('add-expense-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await API.Expenses.add(tripId, {
                    category: document.getElementById('exp-category').value,
                    amount: parseFloat(document.getElementById('exp-amount').value),
                    date: document.getElementById('exp-date').value,
                });
                Modal.hide();
                Toast.show('Expense added!', 'success');
                loadExpenses();
            } catch (err) {
                Toast.show(err.message || 'Failed to add expense', 'error');
            }
        });
    }, 50);
}

// ============================================
// Bindings & Init
// ============================================
document.getElementById('btn-add-expense').addEventListener('click', showAddExpenseModal);
loadExpenses();
