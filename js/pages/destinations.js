/**
 * TravelMate - Destinations Page JS (public view)
 * Fetches destinations and populates card grid via templates.
 */

Toast.init();

const GRADIENTS = [
    'linear-gradient(135deg, #00d4aa, #3b82f6)',
    'linear-gradient(135deg, #7c3aed, #ec4899)',
    'linear-gradient(135deg, #f97316, #eab308)',
    'linear-gradient(135deg, #3b82f6, #7c3aed)',
    'linear-gradient(135deg, #ec4899, #f97316)',
];
const PLACE_EMOJIS = ['No Image'];

/**
 * Populate a destination card node from template
 */
function populateDestCard(card, dest) {
    const gradient = 'var(--brown)';
    const placeholder = 'No Image';

    const imageEl = card.querySelector('[data-field="image"]');
    imageEl.style.background = gradient;
    imageEl.style.color = 'var(--cream)';

    if (dest.imageUrl) {
        const img = document.createElement('img');
        img.src = dest.imageUrl;
        img.alt = dest.placeName;
        img.onerror = function () {
            this.style.display = 'none';
            this.parentElement.textContent = placeholder;
        };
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
}

(async function loadDestinations() {
    const loadingEl = document.getElementById('destinations-loading');
    const emptyEl = document.getElementById('destinations-empty');
    const gridEl = document.getElementById('destinations-grid');

    try {
        const destinations = await API.Destinations.getAll();
        loadingEl.classList.add('hidden');

        if (destinations.length === 0) {
            emptyEl.classList.remove('hidden');
            return;
        }

        gridEl.classList.remove('hidden');
        const template = document.getElementById('dest-card-template');

        destinations.forEach((dest, i) => {
            const card = template.content.cloneNode(true);
            card.querySelector('.animate-in').style.animationDelay = (i * 0.06) + 's';
            populateDestCard(card, dest);
            gridEl.appendChild(card);
        });
    } catch (err) {
        loadingEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
        emptyEl.querySelector('h3').textContent = 'Failed to load destinations';
        emptyEl.querySelector('p').textContent = err.message;
    }
})();
