// node build.js  ->  dist/cinema.js  (single file for JavaScript Injector)
const fs = require('fs'), path = require('path');
const r = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const css = r('style.css') + String.fromCharCode(10) + r('extra.css') + String.fromCharCode(10) + r('plugins.css') + String.fromCharCode(10) + r('v3.css') + String.fromCharCode(10) + r('v4.css') + String.fromCharCode(10) + r('v5.css') + String.fromCharCode(10) + r('v6.css') + String.fromCharCode(10) + r('v7.css') + String.fromCharCode(10) + r('v8.css') + String.fromCharCode(10) + r('v9.css') + String.fromCharCode(10) + r('v10.css') + String.fromCharCode(10) + r('v11.css') + String.fromCharCode(10) + r('v12.css') + String.fromCharCode(10) + r('v13.css') + String.fromCharCode(10) + r('v14.css') + String.fromCharCode(10) + r('v15.css') + String.fromCharCode(10) + r('v16.css') + String.fromCharCode(10) + r('tv.css') + String.fromCharCode(10) + r('hidden.css') + String.fromCharCode(10) + r('login.css') + String.fromCharCode(10) + r('dash.css') + String.fromCharCode(10) + r('v17.css') + String.fromCharCode(10) + r('v18.css') + String.fromCharCode(10) + r('v19.css') + String.fromCharCode(10) + r('game.css') + String.fromCharCode(10) + r('wrapped.css') + String.fromCharCode(10) + r('onboard.css') + String.fromCharCode(10) + r('v20.css') + String.fromCharCode(10) + r('v21.css') + String.fromCharCode(10) + r('v22.css') + String.fromCharCode(10) + r('osd.css') + String.fromCharCode(10) + r('inset.css') + String.fromCharCode(10) + r('v23.css') + String.fromCharCode(10) + r('app.css');
const out = `/* Cinema UI - Netflix + Spotify style frontend for Jellyfin 12. Kill switch: add #nocinema to the URL or run cinemaUI.off() */
(function () {
'use strict';
if (window.__cinemaUI) return; window.__cinemaUI = 1;
try { if (/nocinema/.test(location.hash + location.search) || localStorage.getItem('cinema-off') === '1') { document.documentElement.classList.add('cx-off'); return; } } catch (e) {}
const CSS_TEXT = ${JSON.stringify(css)};
${r('early.js')}
${r('icons.js')}
${r('core.js')}
${r('hidden.js')}
${r('nav.js')}
${r('features.js')}
${r('editors.js')}
${r('pages.js')}
${r('settings.js')}
${r('discover.js')}
${r('services.js')}
${r('player.js')}
${r('discover2.js')}
${r('extras.js')}
${r('lbarch.js')}
${r('game.js')}
${r('actors.js')}
${r('games2.js')}
${r('wrapped.js')}
${r('onboard.js')}
${r('storage.js')}
${r('requests.js')}
${r('reco.js')}
${r('calhist.js')}
${r('dd.js')}
${r('osdskin.js')}
${r('homerows.js')}
${r('musicx.js')}
${r('music2.js')}
${r('plorder.js')}
${r('music.js')}
${r('qr.js')}
${r('connect.js')}
${r('party.js')}
${r('speakers.js')}
${r('appnative.js')}
${r('tv.js')}
${r('boot.js')}
})();
`;
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'cinema.js'), out);
console.log('built', out.length, 'bytes');
