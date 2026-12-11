export const $ = id => document.getElementById(id);
export const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[(Math.random() * a.length) | 0];
