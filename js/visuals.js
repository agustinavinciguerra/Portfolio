// Let a mouse wheel browse horizontal lists; release it to the page at either end.
document.querySelectorAll('.category-bar, .blog-posts').forEach(track => {
    track.addEventListener('wheel', event => {
        if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        const max = track.scrollWidth - track.clientWidth;
        const delta = event.deltaY * (event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? track.clientWidth : 1);
        if (max <= 1 || (delta < 0 && track.scrollLeft <= 1) || (delta > 0 && track.scrollLeft >= max - 1)) return;
        event.preventDefault();
        // Direct scrolling follows high-resolution wheels and trackpads without queuing animations.
        track.scrollBy({ left: delta, behavior: 'instant' });
    }, { passive: false });
});
(() => {
    const tabs = [...document.querySelectorAll('[data-category]')];
    const panels = [...document.querySelectorAll('.category-content')];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = 'pc';
    let transition = 0;

    async function selectCategory(category, { focus = false, scroll = false } = {}) {
        const tab = tabs.find(item => item.dataset.category === category);
        if (!tab) return;
        const version = ++transition;
        tabs.forEach(item => {
            const selected = item === tab;
            item.classList.toggle('selected', selected);
            item.setAttribute('aria-selected', String(selected));
            item.tabIndex = selected ? 0 : -1;
        });
        if (focus) tab.focus({ preventScroll: true });
        const incoming = document.getElementById(tab.getAttribute('aria-controls'));
        const outgoing = panels.find(panel => !panel.hidden);
        panels.forEach(panel => panel.getAnimations().forEach(animation => animation.cancel()));
        if (current !== category && outgoing && outgoing !== incoming && !reduceMotion.matches) {
            await outgoing.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 140, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
        }
        if (version !== transition) return;
        panels.forEach(panel => {
            panel.hidden = panel !== incoming;
            panel.getAnimations().forEach(animation => animation.cancel());
            if (panel !== incoming) panel.querySelectorAll('video').forEach(video => video.pause());
        });
        const changed = current !== category;
        current = category;
        if (changed && !reduceMotion.matches) incoming.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' });
        if (scroll) document.getElementById('proyectos').scrollIntoView({ behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    }
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => selectCategory(tab.dataset.category));
        tab.addEventListener('keydown', event => {
            let next;
            if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
            if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
            if (event.key === 'Home') next = 0;
            if (event.key === 'End') next = tabs.length - 1;
            if (next !== undefined) { event.preventDefault(); selectCategory(tabs[next].dataset.category, { focus: true }); }
        });
    });
    const categories = { '#juegos': 'pc', '#moviles': 'mobile', '#animacion': 'animation', '#docencia': 'teaching' };
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        const category = categories[link?.getAttribute('href')];
        if (!category) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        selectCategory(category, { scroll: true });
    }, true);
    window.addEventListener('hashchange', () => { if (categories[location.hash]) selectCategory(categories[location.hash], { scroll: true }); });
    if (categories[location.hash]) selectCategory(categories[location.hash], { scroll: true });
})();
