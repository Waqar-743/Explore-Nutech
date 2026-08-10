/**
 * Welcome screen logic
 */

export function initWelcome(onStart) {
    const overlay = document.getElementById('welcome-overlay');
    const btn = document.getElementById('start-btn');

    btn.addEventListener('click', () => {
        overlay.classList.add('hidden');
        overlay.setAttribute('aria-hidden', 'true');
        setTimeout(() => {
            overlay.style.display = 'none';
            onStart();
        }, 700);
    });
}
