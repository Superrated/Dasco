/* JUNO LANE stage 2b — upgrade Dasco hook sounds from TAL-U-NO-LX reference presets (Wim, 2026-12-20: "start with
   upgrading existing patches with tal u no lx patches").

     node tools/juno/tal.mjs <presets folder> --out=/tmp/tal-mapped.json
     node tools/juno/upgrade.mjs /tmp/tal-mapped.json [levels.json]

   Each Dasco sound below gets ONE reference preset picked by role (tools/juno/upgrades.json records the pairs). The
   upgrade takes the reference's whole Juno voice (oscillator mix, PWM, filter, envelope, LFO, HPF, chorus mode) and
   keeps Dasco's own: velocity response, glide, plate send, and the level (out, matched by render to the old sound).
   Written as `<id>T`: not dealt, judged in TODAY against the old sound. The reference presets themselves stay out of
   the repo (the user's files); only these derived values ship.
   SOUND BANKS stage 1 (2026-12-20): the 11 candidates are sound entries now (cand:1 in src/js/44f-entries.js), with the
   v1.323-v1.763 polish passes baked in exactly as they played when rated (those passes ran over every HOOK2 patch,
   these too). This script no longer writes the app: it writes tools/juno/upgrade-out.json, the RAW values (no polish),
   for review. A new import or a winner goes into its entry by hand (lane stage 6). */
import fs from 'node:fs';

export const PICKS = {
  junopoly: ['Hex Girlfriend Chorus Synth', 'lush chorus pad-lead: PWM pulse from the LFO, sub, chorus II'],
  junopluck: ['Together Pluck', 'pluck: resonant saw, short filter decay, chorus I'],
  polystab: ['Be Apart Stabs', 'stab: pulse, the filter envelope wide open on the hit, HPF'],
  frenchfilter: ['Around the World Lead', 'pumping filter lead: resonant pulse, deep envelope, amp gate'],
  fatsoft: ['Tailwhip Lead', 'warm held lead: saw, resonant filter half closed, HPF, chorus I'],
  warmbrass: ['Jewelry Brass', 'brass: saw + sub, slow attack, filter swell, vibrato, chorus II'],
  softhorns: ['Love Paranoia Brass', 'section swell: resonant saw, amp gate, filter attack, chorus II'],
  silkpoly: ['Last Christmas Strings II', 'string-machine poly: saw + fixed pulse, held, chorus I'],
  velvetstab: ['Last Christmas Strings I', 'string stab: saw + pulse, bright, short decay, chorus II'],
  nupluck: ['Verdis Quo Arp', 'dry resonant pluck: saw + a little sub, no chorus'],
  italosq: ['Last Christmas Melody', 'square lead: pulse + sub, resonant, held, chorus I']
};

if (process.argv[1] && process.argv[1].endsWith('upgrade.mjs')) {
  const M = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const H = JSON.parse(fs.readFileSync('tools/hook-params/hook2.json', 'utf8')).HOOK2;
  const LV = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : {};
  const out = {}, rec = {};
  for (const [id, [ref, why]] of Object.entries(PICKS)) {
    const T = M[ref], O = H[id];
    if (!T || !O) throw new Error('missing ' + (T ? id : ref));
    const P = JSON.parse(JSON.stringify(T.patch));
    /* the 11 stage 2b picks stay as rated in TODAY: the stage 1+ params (dco, triangle LFO, negative envelope) are left
       off them, so a re-run writes the same patches. New imports (LOAD BANK, the next upgrades) get them. */
    delete P.dco; if (P.jl) delete P.jl.w; if (P.fe < 0) P.fe = 0;
    P.n = O.n; P.era = O.era;
    for (const k of ['vel', 'gl', 'pl', 'ev']) if (O[k] != null) P[k] = O[k]; else delete P[k];
    P.lp = 3.5; P.fb = O.fb || 'juno';
    P.out = LV[id] != null ? LV[id] : 0.5;
    out[id + 'T'] = P;
    rec[id] = { ref, why, juno: T.juno };
  }
  fs.writeFileSync('tools/juno/upgrade-out.json', JSON.stringify(out, null, 1));
  fs.writeFileSync('tools/juno/upgrades.json', JSON.stringify(rec, null, 1));
  console.log(Object.keys(out).length + ' upgrades -> tools/juno/upgrade-out.json (raw, not the app)');
}
