/* Openly licensed product photo for an exact model name: Wikidata's image, then its licence on Commons.
 * Only runs when the person presses the button. Anything ambiguous or without a clear licence is refused. */
import { nameKey, cleanPhoto } from '../model/gear.js';

async function api(host, params) {
  const u = new URL(`https://${host}/w/api.php`); u.search = new URLSearchParams({ ...params, format: 'json', origin: '*' });
  const r = await fetch(u, { signal: AbortSignal.timeout(15000), referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error('Lookup unavailable');
  const d = await r.json(); if (d.error) throw new Error('Lookup failed'); return d;
}
const plain = v => new DOMParser().parseFromString(String(v || ''), 'text/html').body.textContent.trim().slice(0, 200);
export async function lookUpPhoto(name) {
  const variants = [name, ...(/^Sony a\d/i.test(name) ? ['Sony α', 'Sony Alpha ', 'Sony ILCE-'].map(x => name.replace(/^Sony a/i, x)) : [])].map(nameKey), same = v => v && variants.includes(nameKey(v));
  const found = (await api('www.wikidata.org', { action: 'wbsearchentities', search: name, language: 'en', limit: 8 })).search?.filter(x => same(x.label) || same(x.match?.text)) || [];
  if (!found.length) return null;
  const entities = Object.values((await api('www.wikidata.org', { action: 'wbgetentities', ids: found.map(x => x.id).join('|'), props: 'claims|labels|aliases', languages: 'en' })).entities || {}).filter(e => [e.labels?.en?.value, ...(e.aliases?.en || []).map(a => a.value)].some(same));
  if (entities.length !== 1) return null;
  const file = (entities[0].claims?.P18 || []).filter(c => c.rank !== 'deprecated').map(c => c.mainsnak?.datavalue?.value).find(v => typeof v === 'string'); if (!file) return null;
  const info = Object.values((await api('commons.wikimedia.org', { action: 'query', titles: 'File:' + file, prop: 'imageinfo', iiprop: 'url|extmetadata|mime', iiurlwidth: 400 })).query?.pages || {})[0]?.imageinfo?.[0], m = info?.extmetadata || {}, licence = plain(m.LicenseShortName?.value), credit = plain(m.Artist?.value);
  if (!info || !/^image\/(jpeg|png|webp)$/i.test(info.mime) || !/^CC (BY(?:-SA)? [1-4]\.[05]|0)/i.test(licence) || !credit) return null;
  const photo = cleanPhoto({ src: info.thumburl, source: info.descriptionurl, credit: `${credit}, ${licence}`, licence: m.LicenseUrl?.value });
  return photo?.source && photo.licence ? photo : null;
}
