// One-off: mark the seeded demo doctors (verified, @hellodoctor.test) as autopilot.
// Usage: node server/set-autopilot.js
import { col } from './firebase.js';

const snap = await col.users.where('role', '==', 'doctor').get();
let n = 0;
for (const d of snap.docs) {
  const u = d.data();
  if (u.idStatus === 'verified' && String(u.email || '').endsWith('@hellodoctor.test')) {
    await d.ref.update({ 'doctor.autopilot': true });
    n++;
  }
}
console.log(`Autopilot on for ${n} demo doctors.`);
process.exit(0);
