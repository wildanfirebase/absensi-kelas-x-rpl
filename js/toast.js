/**
 * Toast Notification System
 * Panggil: showToast('Pesan', 'success'|'error'|'warning'|'info')
 */
function showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close">&times;</button>
    `;
    container.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close');
    const remove = () => {
        toast.classList.add('closing');
        setTimeout(() => toast.remove(), 300);
    };
    closeBtn.addEventListener('click', remove);
    setTimeout(remove, 3000);
}