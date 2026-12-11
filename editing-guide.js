/* Darktable 5.6 guidance. Values are trial adjustments, not presets. */
const edDocs='https://docs.darktable.org/usermanual/5.6/en/module-reference/processing-modules/';
const edModules={
'exposure':['Exposure','exposure','Try ±0.2 EV from current value; repeat only if needed.','Midtones become readable without unnecessarily brightening the whole frame.','Do not use black level as a creative contrast slider. Check raw overexposure separately.'],
'color-calibration':['Color calibration','CAT → illuminant picker','Use the picker on a neutral, unclipped patch. If none exists, adjust illuminant by eye; skip the picker.','Neutral surfaces look neutral, skin remains believable.','Mixed gym lighting may need local corrections. For B&W, use the separate gray tab or a B&W preset and recheck CAT.'],
'sigmoid':['Sigmoid (or existing transform)','contrast','If sigmoid is active, try ±0.1 from its current contrast. Keep only one display transform active.','Bright areas roll off smoothly and shadows retain separation.','If filmic RGB or AgX is already active, use its own controls; do not enable sigmoid on top.'],
 'tone-equalizer':['Tone equalizer','simple → exposure zones','Start with ±0.2 EV in the targeted zone. Use the mask preview to check which areas are affected.','Targeted shadows or highlights change without flattening the entire photo.','If several zones move unexpectedly, check mask exposure compensation and feathering; undo excessive changes.'],
 'local-contrast':['Local contrast','detail','Try increasing detail by 5–10 percentage points from the current value.','Texture becomes clearer while edges still look natural.','Inspect at 100%; reduce if pores, grain or halos become prominent.'],
 'color-balance-rgb':['Color balance RGB','master → global chroma; 4 ways → tint controls','Start with global chroma ±5 percentage points. For tint, choose hue then add very small chroma.','Colours support the subject without looking artificial.','Chroma and saturation are different controls. Avoid strong global tints when accurate skin or products matter.'],
 'grain':['Grain','strength','Start from defaults and lower strength if the texture dominates.','Grain is subtle at final export size.','Do not confuse intentional grain with unwanted sensor noise.'],
 'denoise-profiled':['Denoise (profiled)','strength','Start with the module defaults and an appropriate camera/ISO profile. Compare at 100%.','Colour speckles and coarse noise reduce while detail remains.','Avoid repeatedly increasing strength when motion blur or missed focus is the real problem.'],
 'crop':['Crop','aspect / crop handles','Try original ratio first, then 4:5 for a portrait-oriented social export.','Edges and negative space support the intended composition.','Avoid cropping so far that output resolution becomes inadequate.']
};
const edLooks=[
['portrait','brightness(.83) contrast(1.26) saturate(.88)','Shadow definition','Tone equalizer: try −0.2 EV in dark zones; local contrast detail +5 points; global chroma −5 points only if needed.'],
['rocket','contrast(1.12) saturate(.85) sepia(.13)','Warm highlights / cool surroundings','Color balance RGB: 4 ways shadow hue around 200° and highlight hue around 40°, with very low chroma.'],
['coffee','grayscale(1) contrast(1.35)','Tonal separation','Color calibration: compare a B&W preset or gray channel mix; tone equalizer dark zones −0.2 EV, important midtones +0.2 EV.'],
['portrait','brightness(1.04) saturate(.95)','Balanced portrait','Exposure: try +0.2 EV only if needed; color calibration neutral picker; avoid unnecessary grading.'],
['coffee','brightness(.78) contrast(1.15) saturate(.65)','Muted environment','Tone equalizer: dark zones −0.2 EV; color balance RGB global chroma −5 to −10 points.'],
['coffee','contrast(.85) sepia(.23) saturate(.8)','Soft warm tones','Color balance RGB: tiny global offset adjustment; warm highlight tint; add grain only after noise check.'],
['coffee','contrast(1.15) saturate(1.08)','Controlled product detail','Tone equalizer: reduce reflection zones −0.2 EV if distracting; local contrast detail +5 points.'],
['portrait','brightness(1.12) contrast(.82) saturate(.83)','Airy midtones','Tone equalizer: lift dark zones +0.2 EV; global chroma −5 points; reduce sigmoid contrast slightly if active.'],
['rocket','grayscale(1) contrast(1.3)','Gritty tonal structure','Try B&W preset; local contrast detail +5–10 points; protect important midtones with tone equalizer.']];
const edProblems=[
['Orange or green skin','color white balance gym fluorescent orange green','color-calibration','Check a known neutral patch with CAT picker. If only one side of the face is tinted, mixed lighting is likely. Correct selectively rather than neutralising the entire scene.'],
['Noisy shadows','noise grain high iso speckles','denoise-profiled','Inspect at 100%. Enable profiled denoise, compare defaults, then increase strength cautiously. Avoid lifting severely underexposed shadows too far.'],
['Flat, washed-out image','flat contrast grey dull','tone-equalizer','Set exposure first. Darken the relevant dark zones in small increments. If using sigmoid, test a small contrast increase.'],
['Highlights look blown out','white clipping bright windows','exposure','Check raw overexposure warning. If sensor data is clipped, lowering exposure cannot restore original detail; try highlight reconstruction and review the result.'],
['Skin looks crunchy','texture pores sharp halos','local-contrast','Reduce local contrast detail and check other sharpening modules. Use masks to protect skin while preserving clothing texture.'],
['Colours look too intense','saturation chroma oversaturated neon','color-balance-rgb','Reduce global chroma in small increments; inspect skin and saturated clothing. Correct white balance before grading.'],
['Shadows are too dark','black crushed shadow','tone-equalizer','Lift the relevant zones about +0.2 EV at a time. Check noise at 100%; avoid raising everything if the background is intended to be dark.'],
['Photo is soft or blurry','focus blur motion sharpness','local-contrast','Inspect eyes or key detail at 100%. Compare adjacent frames. Sharpening cannot reliably recover missed focus or substantial motion blur.'],
['Different colour after export','export profile web instagram','color-calibration','Check output color profile and export profile; use sRGB for common web delivery and compare in a colour-managed viewer.']];
