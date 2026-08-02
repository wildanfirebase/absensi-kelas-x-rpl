/**
 * Loading System
 * Panggil: Loading.show('idElemen'), Loading.hide('idElemen')
 */
window.Loading = {
    show(elementId) {
        const el = document.getElementById(elementId);
        if (el) {
            el.style.display = 'block';
            el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:2rem;"><div class="spinner"></div></div>`;
        }
    },
    hide(elementId) {
        const el = document.getElementById(elementId);
        if (el) el.style.display = 'none';
    }
};