# Field Director v13 catalogue

The bundled model index contains 394 distinct search records (10 original Photogear entries plus 384 new distinct entries). It is not a retailer stock list or a fully verified specification database. Historical model candidates are curated from general equipment knowledge and discovery pages; a family-level link does not prove a particular model is listed there. Confirm all exact specifications and variants before use. The original 10 records retain their source details. Most new records deliberately have blank camera frame rates and no image. The interface requires supported rates to be entered before saving a camera profile. Photo links are remote, not bundled image files.

Discovery and reference sources:
- https://www.nikonusa.com/cameras/dslr-cameras
- https://electronics.sony.com/compact-mirrorless-cameras
- https://www.usa.canon.com/digital-cameras/eos-r-system
- https://www.mpb.com/en-us/category/used-cameras/mirrorless-cameras
- https://www.mpb.com/en-us/category/used-cameras/dslr-cameras
- https://www.mpb.com/en-us/category/used-photo-and-video-lenses
- https://www.sigma-global.com/en/special/sigma_emount_lenses/
- https://www.sigma-global.com/en/special/sigma_xmount_lenses/
- https://www.tamron.com/global/consumer/lenses/sony_e/
- https://rode.com/en-nz/microphones
- https://www.dji.com/products/ronin
- https://www.dji.com/products/osmo
Additional brand reference links are included in individual model records. No bulk retailer or Lensfun database was downloaded (network blocked in build environment).

## Photographs
Ten records have remote image references, nine inherited Photogear thumbnails and one Commons image: Sony Europe, Sony Alpha a9 (ILCE-9) 3.jpg, CC BY 4.0, displayed as a thumbnail, https://commons.wikimedia.org/wiki/File:Sony_Alpha_a9_(ILCE-9)_3.jpg ; licence https://creativecommons.org/licenses/by/4.0/. Existing retailer thumbnails are retained from v12; obtain permission before public redistribution/use. No new retailer photographs were bundled. The optional Commons search lets the user select a real photograph with licence and credit after confirming the depicted model. Search can produce unrelated photographs and requires internet. The exact match must be checked by the user. No photo is assigned automatically. Live API and image delivery were not tested.

## Extending
`catalog-data.js` is a separate local dataset. The UI also accepts JSON imports containing an array or {"products": [...]}. Fields: name, category, kind (camera/lens/audio/lighting/support/other), brand, mount, spec, rates (array of supported app frame rates), url, image, photoSource, photoCredit, photoLicense, sourceType. Use distinct model names for lens mount variants, and use HTTPS source URLs. No guessed recording rates. Records deduplicate by normalized model name, not source URL. Imported data is kept in browser storage; existing starter entries take precedence. A mount filter is a search filter, not a guarantee of compatibility.

### v14 image sources
See catalog-photos.js for six Commons file pages, credits and CC BY-SA licence links. Thumbnails are resized previews. Automatic discoveries use Wikidata exact labels/aliases and P18, with Commons licence metadata; these are candidate references, not independently visually verified. Missing or ambiguous matches remain blank. Existing catalogue records and user data are preserved.
