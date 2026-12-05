// Page contract: window.READY, window.render(t), window.DUR
import { textures } from './engine/toon.js';
const Q = new URLSearchParams(location.search);
const g = document.getElementById('c').getContext('2d');
await Promise.all(['700 80px Oleo', '80px Slab', '500 40px Jost', '600 40px Jost', '700 40px Jost'].map(f => document.fonts.load(f)));
textures();
const tl = await (await fetch(Q.get('tl') || 'timeline.json', { cache: 'no-store' })).json();
const film = await import('./film.js');
film.setup(tl);
window.DUR = film.DUR();
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.renderFilm(g, t, Q); };
window.READY = true;
