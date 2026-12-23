/* Manufacturer-documented camera and lens references. Carried over from the v36 research; each keeps its source link. */
const HD_RATES = [24, 25, 30, 50, 60, 100, 120];
export const CAMERA_PROFILES = [
  { name: 'Sony A7 IV', aliases: ['sony a7 iv', 'sony alpha 7 iv', 'sony ilce-7m4', 'ilce-7m4', 'sony α7 iv', 'sony a7 iv (ilce-7m4)'], mount: 'Sony E', sensor: 'Full frame', source: 'https://www.sony.com/electronics/support/e-mount-body-ilce-7m4-series/ilce-7m4/specifications',
    modes: [{ res: '4K UHD', fps: [24, 25, 30], note: 'Full-frame capture available; XAVC S 4K.' }, { res: '4K UHD', fps: [50, 60], note: 'Super 35 crop only; expect a narrower angle of view.' }, { res: 'Full HD', fps: HD_RATES, note: '100/120p available in XAVC S HD 8-bit; other formats may restrict rates.' }] },
  { name: 'Sony a6700', aliases: ['sony a6700', 'sony alpha 6700', 'sony ilce-6700', 'ilce-6700', 'sony α6700'], mount: 'Sony E', sensor: 'APS-C', source: 'https://www.sony.com/electronics/support/e-mount-body/ilce-6700/specifications',
    modes: [{ res: '4K UHD', fps: [24, 25, 30, 50, 60], note: 'XAVC S 4K; check format and framing.' }, { res: '4K UHD', fps: [100, 120], note: 'High-frame-rate recording has an additional crop.' }, { res: 'Full HD', fps: HD_RATES, note: '100/120p available in XAVC S HD 8-bit; S&Q modes are separate.' }] },
  { name: 'Nikon D5600', aliases: ['nikon d5600', 'd5600', 'nikon d5600 with 18–55mm lens (pre-loved listing)'], mount: 'Nikon F', sensor: 'DX / APS-C', source: 'https://www.nikonusa.com/p/d5600/1575/overview',
    tips: 'In live view use AF-F for continuous focus, or focus manually. Set aperture before entering live view. For manual shutter and ISO choose M, then Movie settings → Manual movie settings.',
    modes: [{ res: 'Full HD', fps: [24, 25, 30, 50, 60], note: '1920 × 1080; no 4K or 100/120p.' }, { res: 'HD', fps: [50, 60], note: '1280 × 720.' }] },
];
export const LENS_PROFILES = [
  { name: 'Tamron 28–75mm f/2.8 Di III VXD G2 (A063)', min: 28, max: 75, ap: 2.8, note: 'Closest focus 0.18 m wide, 0.38 m tele. Sony E and Nikon Z versions are separate.', source: 'https://www.tamron.com/global/consumer/lenses/a063/spec.html' },
];
