'use strict';
// Searches the food database off the main thread, so typing in the food field never stutters.
importScripts('fooddata.js');
onmessage = e => { const { key, q, n } = e.data; let res = []; try { res = searchIngredients(q).slice(0, n); } catch (_) {} postMessage({ key, res }); };
