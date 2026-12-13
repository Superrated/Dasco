// shared stack-probe snippet: returns DRIVER string with __PIN__ placeholder
module.exports = `
(() => {
  let a = 20261213 >>> 0;
  window.__count = 0; window.__cap = false; window.__stk = []; window.__capN = 0;
  Math.random = () => {
    window.__count++;
    if (window.__cap && window.__stk.length < 40) {
      const st = new Error().stack || '';
      const lines = st.split('\\n');
      const nm = ((lines[2] || '').trim().split(' ')[1] || '?').split('(')[0];
      if (!/renderTambs|ksSteel|Object.ks| tamb16| drift/.test(lines[2] || '')) window.__stk.push(lines.slice(1, 7).map(x => x.trim()).join(' | '));
    }
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.__reseed = n => { a = n >>> 0; window.__count = 0; };
})()`;
