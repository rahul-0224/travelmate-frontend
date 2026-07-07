/**
 * TravelMate - Modal System
 */
const Modal = {
    show(title, bodyHtml, footerHtml = '') {
        const overlay = document.getElementById('modal-overlay');
        overlay.querySelector('.modal-header h2').textContent = title;
        overlay.querySelector('.modal-body').innerHTML = bodyHtml;
        overlay.querySelector('.modal-footer').innerHTML = footerHtml;
        overlay.classList.add('active');
    },
    hide() {
        document.getElementById('modal-overlay').classList.remove('active');
    },
};
