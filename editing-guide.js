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
  {
    "group": "Drama",
    "photo": 8875075,
    "capture": "Directional side light, dark background; expose for lit skin.",
    "palette": [
      "#111113",
      "#624235",
      "#bd8a63"
    ],
    "finish": "Skin remains realistic and the body separates from the dark background."
  },
  {
    "group": "Cinema",
    "photo": 18303540,
    "capture": "Look for warm practical lights against cool surroundings.",
    "palette": [
      "#122e35",
      "#478b8c",
      "#da9a62"
    ],
    "finish": "Warm and cool regions read distinctly without orange skin."
  },
  {
    "group": "Monochrome",
    "photo": 39784187,
    "capture": "Hard sunlight and repeating architectural shapes.",
    "palette": [
      "#0b0b0b",
      "#747474",
      "#eeeeee"
    ],
    "finish": "The composition reads as a clear arrangement of shapes, not a muddy grey image."
  },
  {
    "group": "Natural",
    "photo": 30039355,
    "capture": "Soft window light and a neutral reference if possible.",
    "palette": [
      "#ebe5dc",
      "#c9a48c",
      "#75695e"
    ],
    "finish": "Skin and neutral objects look plausible; no strong creative tint."
  },
  {
    "group": "Drama",
    "photo": 12842668,
    "capture": "Shoot fog or overcast woodland with layered depth.",
    "palette": [
      "#14251e",
      "#52675b",
      "#b2bdb1"
    ],
    "finish": "Forest layers remain visible and mist is not grey sludge."
  },
  {
    "group": "Film",
    "photo": 30135256,
    "capture": "Choose textured surfaces, nostalgic objects and soft daylight.",
    "palette": [
      "#473c32",
      "#ab8058",
      "#e2c6a0"
    ],
    "finish": "Blacks are gently lifted, not washed out; grain feels intentional."
  },
  {
    "group": "Commercial",
    "photo": 9533168,
    "capture": "Use a dark backdrop and controlled side reflections on glass or metal.",
    "palette": [
      "#101114",
      "#45474c",
      "#d0b27e"
    ],
    "finish": "Brand and material are legible, while the backdrop stays dark."
  },
  {
    "group": "Natural",
    "photo": 32197366,
    "capture": "Use a white backdrop and broad soft light.",
    "palette": [
      "#f7f1ea",
      "#e1c9bc",
      "#b89b8b"
    ],
    "finish": "The result feels luminous rather than overexposed."
  },
  {
    "group": "Monochrome",
    "photo": 30526323,
    "capture": "Look for expressive gestures and textured surroundings.",
    "palette": [
      "#222222",
      "#8e8e8e",
      "#d5d5d5"
    ],
    "finish": "The face is readable, the story comes first, and texture never overwhelms it."
  },
  {
    "group": "Cinema",
    "photo": 2748715,
    "capture": "Photograph actual coloured signs and wet reflective surfaces at night.",
    "palette": [
      "#121c35",
      "#164b9d",
      "#d73545"
    ],
    "finish": "Neon colours stay distinct and signs retain detail."
  },
  {
    "group": "Cinema",
    "photo": 33604195,
    "capture": "Use actual red lighting from one side, with dark surroundings.",
    "palette": [
      "#180d12",
      "#7f1824",
      "#ef4650"
    ],
    "finish": "Red remains intense but the lit face has visible detail."
  },
  {
    "group": "Natural",
    "photo": 33003462,
    "capture": "Shoot near sunset with light from behind or the side.",
    "palette": [
      "#654632",
      "#cc9554",
      "#f4d5a0"
    ],
    "finish": "Warm light feels directional and natural, not a blanket orange filter."
  },
  {
    "group": "Commercial",
    "photo": 12198920,
    "capture": "Find pink or pastel buildings under clear daylight.",
    "palette": [
      "#f4c5c8",
      "#b2d8e5",
      "#eae4d9"
    ],
    "finish": "Colours are light and clean, with clear geometric edges."
  },
  {
    "group": "Monochrome",
    "photo": 35491123,
    "capture": "Shoot snow, fog or pale sand with a solitary dark subject.",
    "palette": [
      "#f3f3f3",
      "#c7c7c7",
      "#373737"
    ],
    "finish": "Most of the frame is bright; the isolated subject holds attention."
  },
  {
    "group": "Drama",
    "photo": 31581935,
    "capture": "Capture stormy water safely from a sheltered viewpoint; look for real contrast.",
    "palette": [
      "#15232e",
      "#536f80",
      "#d3e0df"
    ],
    "finish": "White spray pops against dark water without clipping."
  },
  {
    "group": "Cinema",
    "photo": 35976808,
    "capture": "Photograph a naturally warm horizon and cool sky at dusk.",
    "palette": [
      "#233f63",
      "#ca6234",
      "#f2b25c"
    ],
    "finish": "Blue and orange coexist with smooth gradients and no banding."
  },
  {
    "group": "Commercial",
    "photo": 8516167,
    "capture": "Use a golden backdrop or warm reflection and black product styling.",
    "palette": [
      "#111111",
      "#9a7133",
      "#f3d78b"
    ],
    "finish": "Gold reads as metal, not yellow paint; product remains accurate."
  },
  {
    "group": "Monochrome",
    "photo": 896058,
    "capture": "Shoot directional hard light with a clear athlete silhouette.",
    "palette": [
      "#151515",
      "#777777",
      "#e6e6e6"
    ],
    "finish": "Athlete stands out through tonal separation rather than colour."
  }
];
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
