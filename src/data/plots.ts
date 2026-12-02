// Demonstration data only — fictional plots near Siena.
export type Status = 'check' | 'ok' | 'none';
export interface Plot {
  id: string;
  name: string;
  crop: 'Olive' | 'Vineyard';
  place: string;
  status: Status;
  statusLabel: string;
  texture: 'rows' | 'dots' | 'plain';
  poly: string;
  reason: string;
}

export const plots: Plot[] = [
  {
    id: 'nord', name: 'Oliveto Nord', crop: 'Olive', place: 'Siena', status: 'check', statusLabel: 'To check', texture: 'dots',
    poly: '250,120 330,104 372,150 356,214 282,226 240,178',
    reason: 'Possible water stress. Field check recommended.',
  },
  {
    id: 'coste', name: 'Vigna Le Coste', crop: 'Vineyard', place: 'Castellina', status: 'check', statusLabel: 'To check', texture: 'rows',
    poly: '390,84 470,74 502,136 452,166 392,148',
    reason: 'Crop condition changed since last image. Check before irrigating.',
  },
  {
    id: 'poggio', name: 'Poggio Alto', crop: 'Olive', place: 'Monteriggioni', status: 'none', statusLabel: 'Insufficient data', texture: 'plain',
    poly: '120,232 210,216 232,292 150,320 106,280',
    reason: 'No clear satellite image for 11 days (cloud cover). No recommendation.',
  },
  {
    id: 'sud', name: 'Vigna Sud', crop: 'Vineyard', place: 'Siena', status: 'ok', statusLabel: 'No action', texture: 'rows',
    poly: '300,252 380,242 410,322 330,352 284,312',
    reason: 'Condition stable, rain 9 days ago. No action needed.',
  },
  {
    id: 'est', name: 'Oliveto Est', crop: 'Olive', place: 'Siena', status: 'ok', statusLabel: 'No action', texture: 'dots',
    poly: '420,192 520,182 548,252 470,282 412,252',
    reason: 'Condition stable. Irrigated 4 days ago (meter reading).',
  },
  {
    id: 'lungo', name: 'Campo Lungo', crop: 'Vineyard', place: 'Castelnuovo B.', status: 'ok', statusLabel: 'No action', texture: 'rows',
    poly: '80,110 200,96 222,160 150,190 70,170',
    reason: 'Condition stable. No action needed.',
  },
];
