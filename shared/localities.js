// Localities in Malta and Gozo with approximate centre coordinates (shared by website and admin scripts).
// All 68 local councils plus a few well-known resorts. Gozo names end with "(Gozo)".
export const LOCALITIES = [
  // Malta
  { name: 'Attard', lat: 35.8897, lng: 14.4425 },
  { name: 'Balzan', lat: 35.8983, lng: 14.4542 },
  { name: 'Birgu (Vittoriosa)', lat: 35.8878, lng: 14.5225 },
  { name: 'Birkirkara', lat: 35.8972, lng: 14.4611 },
  { name: 'Birżebbuġa', lat: 35.8258, lng: 14.5269 },
  { name: 'Bormla (Cospicua)', lat: 35.8806, lng: 14.5222 },
  { name: 'Buġibba', lat: 35.9506, lng: 14.4181 },
  { name: 'Dingli', lat: 35.8614, lng: 14.3822 },
  { name: 'Fgura', lat: 35.8703, lng: 14.5133 },
  { name: 'Floriana', lat: 35.8933, lng: 14.5061 },
  { name: 'Għargħur', lat: 35.9242, lng: 14.4536 },
  { name: 'Għaxaq', lat: 35.8489, lng: 14.5167 },
  { name: 'Gudja', lat: 35.8483, lng: 14.5025 },
  { name: 'Gżira', lat: 35.9058, lng: 14.4881 },
  { name: 'Ħamrun', lat: 35.8847, lng: 14.4844 },
  { name: 'Iklin', lat: 35.9042, lng: 14.4544 },
  { name: 'Isla (Senglea)', lat: 35.8875, lng: 14.5153 },
  { name: 'Kalkara', lat: 35.8892, lng: 14.5294 },
  { name: 'Kirkop', lat: 35.8419, lng: 14.4853 },
  { name: 'Lija', lat: 35.9014, lng: 14.4472 },
  { name: 'Luqa', lat: 35.8597, lng: 14.4892 },
  { name: 'Marsa', lat: 35.8789, lng: 14.495 },
  { name: 'Marsaskala', lat: 35.8625, lng: 14.5675 },
  { name: 'Marsaxlokk', lat: 35.8419, lng: 14.5431 },
  { name: 'Mdina', lat: 35.8858, lng: 14.4031 },
  { name: 'Mellieħa', lat: 35.9564, lng: 14.3622 },
  { name: 'Mġarr', lat: 35.9206, lng: 14.3664 },
  { name: 'Mosta', lat: 35.9097, lng: 14.4256 },
  { name: 'Mqabba', lat: 35.8447, lng: 14.4683 },
  { name: 'Msida', lat: 35.8956, lng: 14.4894 },
  { name: 'Mtarfa', lat: 35.8914, lng: 14.3972 },
  { name: 'Naxxar', lat: 35.9136, lng: 14.4436 },
  { name: 'Paola', lat: 35.8728, lng: 14.5075 },
  { name: 'Pembroke', lat: 35.9306, lng: 14.4764 },
  { name: 'Pietà', lat: 35.8931, lng: 14.495 },
  { name: 'Qawra', lat: 35.952, lng: 14.4231 },
  { name: 'Qormi', lat: 35.876, lng: 14.472 },
  { name: 'Qrendi', lat: 35.8342, lng: 14.4586 },
  { name: 'Rabat', lat: 35.8817, lng: 14.3989 },
  { name: 'Safi', lat: 35.8333, lng: 14.485 },
  { name: 'San Ġwann', lat: 35.9094, lng: 14.4786 },
  { name: 'Santa Luċija', lat: 35.8617, lng: 14.5072 },
  { name: 'Santa Venera', lat: 35.8908, lng: 14.4778 },
  { name: 'Siġġiewi', lat: 35.8547, lng: 14.4383 },
  { name: 'Sliema', lat: 35.9122, lng: 14.5042 },
  { name: "St Julian's", lat: 35.9187, lng: 14.489 },
  { name: "St Paul's Bay", lat: 35.9483, lng: 14.4011 },
  { name: 'Swieqi', lat: 35.9225, lng: 14.48 },
  { name: "Ta' Xbiex", lat: 35.8992, lng: 14.4944 },
  { name: 'Tarxien', lat: 35.8658, lng: 14.515 },
  { name: 'Valletta', lat: 35.8989, lng: 14.5146 },
  { name: 'Xgħajra', lat: 35.8864, lng: 14.5475 },
  { name: 'Żabbar', lat: 35.8761, lng: 14.5381 },
  { name: 'Żebbuġ', lat: 35.8719, lng: 14.4411 },
  { name: 'Żejtun', lat: 35.8558, lng: 14.5331 },
  { name: 'Żurrieq', lat: 35.8306, lng: 14.4744 },
  // Gozo
  { name: 'Fontana (Gozo)', lat: 36.0375, lng: 14.2364 },
  { name: 'Għajnsielem (Gozo)', lat: 36.027, lng: 14.29 },
  { name: 'Għarb (Gozo)', lat: 36.06, lng: 14.2089 },
  { name: 'Għasri (Gozo)', lat: 36.0583, lng: 14.2272 },
  { name: 'Kerċem (Gozo)', lat: 36.0419, lng: 14.2269 },
  { name: 'Marsalforn (Gozo)', lat: 36.0722, lng: 14.2581 },
  { name: 'Mġarr (Gozo)', lat: 36.025, lng: 14.2994 },
  { name: 'Munxar (Gozo)', lat: 36.03, lng: 14.2336 },
  { name: 'Nadur (Gozo)', lat: 36.0378, lng: 14.2942 },
  { name: 'Qala (Gozo)', lat: 36.0361, lng: 14.3094 },
  { name: 'San Lawrenz (Gozo)', lat: 36.0553, lng: 14.2036 },
  { name: 'Sannat (Gozo)', lat: 36.0244, lng: 14.2425 },
  { name: 'Victoria (Gozo)', lat: 36.0444, lng: 14.2397 },
  { name: 'Xagħra (Gozo)', lat: 36.0503, lng: 14.2644 },
  { name: 'Xewkija (Gozo)', lat: 36.0328, lng: 14.2581 },
  { name: 'Xlendi (Gozo)', lat: 36.0294, lng: 14.2153 },
  { name: 'Żebbuġ (Gozo)', lat: 36.0722, lng: 14.2361 },
];

export const findLocality = (name) => LOCALITIES.find((l) => l.name === name) || null;

/** Malta and Gozo, with a little sea around them: points outside are refused. */
export const inMalta = (lat, lng) => lat >= 35.78 && lat <= 36.09 && lng >= 14.17 && lng <= 14.59;

/** Closest locality to a point (used when the address is picked on the map). */
export function nearestLocality(lat, lng) {
  let best = null; let bestD = Infinity;
  for (const l of LOCALITIES) {
    const d = (l.lat - lat) ** 2 + ((l.lng - lng) * 0.81) ** 2;
    if (d < bestD) { bestD = d; best = l; }
  }
  return best;
}
