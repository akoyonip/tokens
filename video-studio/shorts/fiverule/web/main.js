// Page contract: window.READY, window.render(t), window.DUR
const Q = new URLSearchParams(location.search);
const g = document.getElementById('c').getContext('2d');
await Promise.all(['500 10px Pix', '700 10px Pix'].map(f => document.fonts.load(f)));
const tl = await (await fetch(Q.get('tl') || 'timeline.json', { cache: 'no-store' })).json();
const film = await import('./film.js');
film.setup(tl);
window.DUR = film.DUR();
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.renderFilm(g, t, Q); };
window.READY = true;
