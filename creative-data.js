const clStyles=[['Fitness & physique','Strength, form and directional light','fitness'],['Cinematic street','Atmosphere, colour and storytelling','street'],['Architecture','Geometry, symmetry and texture','architecture'],['Conceptual portraiture','Emotion, identity and symbolism','portrait'],['Abstract & detail','Make familiar objects unfamiliar','abstract'],['Experimental motion','Freeze or reveal time','motion'],['Commercial product','Controlled reflections and visual identity','product'],['Expressive landscapes','Power, isolation and natural patterns','nature'],['Documentary','Candid interactions and human stories','documentary']];

const clStyleRefs=[
  {photo:8875075,label:'Fitness & physique',credit:'Pexels reference',link:'https://www.pexels.com/photo/8875075/'},
  {photo:2748715,label:'Cinematic street',credit:'Pexels reference',link:'https://www.pexels.com/photo/2748715/'},
  {photo:12198920,label:'Architecture',credit:'Pexels reference',link:'https://www.pexels.com/photo/12198920/'},
  {photo:33604195,label:'Conceptual portraiture',credit:'Pexels reference',link:'https://www.pexels.com/photo/33604195/'},
  {photo:9533168,label:'Abstract & detail',credit:'Pexels reference',link:'https://www.pexels.com/photo/9533168/'},
  {photo:6550862,label:'Experimental motion',credit:'Pexels reference',link:'https://www.pexels.com/photo/6550862/'},
  {photo:8516167,label:'Commercial product',credit:'Pexels reference',link:'https://www.pexels.com/photo/8516167/'},
  {photo:31581935,label:'Expressive landscapes',credit:'Pexels reference',link:'https://www.pexels.com/photo/31581935/'},
  {photo:3768696,label:'Documentary',credit:'Pexels reference',link:'https://www.pexels.com/photo/3768696/'}
];

// title, style index, minutes, suggested still settings, task, reflection
const clExercises=[
['Freeze explosive movement',0,15,'1/1000s · f/2.8–4 · Auto ISO','Use continuous AF and a short burst; stay outside the lifting area.','Are hands and face sharp?'],
['Sculptural portrait',0,15,'1/200s · f/2.8–4 · adjust ISO','Place a consenting subject beside a window; compare front and side light.','Which light direction defines form?'],
['Chalk and steel',4,10,'1/160s · f/4–5.6 · adjust ISO','Fill the frame with chalk, knurling or fabric; watch minimum focus distance.','Which textures survive editing?'],
['Controlled motion blur',5,15,'1/30s then 1/15s · f/5.6 · adjust ISO','Try a stationary camera, then pan with a moving subject.','Which blur feels intentional?'],
['Candid community',8,15,'1/500s · f/2.8–4 · Auto ISO','Ask permission; wait for gestures and relationships rather than poses.','Does the image tell a story?'],
['Geometry of a space',2,15,'1/125s · f/8 · adjust ISO','Use the wide end of your lens; keep verticals straight or distort deliberately.','What changes when you move?'],
['A film that does not exist',1,25,'1/250s · f/2.8–4 · Auto ISO','Create three connected stills; repeat a colour or motif.','Do the frames share a story?'],
['Identity without a face',3,20,'1/160s · f/4 · adjust ISO','Use reflections, hands or personal objects with consent.','What emotion is communicated?'],
['An alien world',4,15,'1/125s · f/5.6–8 · adjust ISO','Move close within lens limits; use grazing light and an unusual crop.','Can someone identify the subject?'],
['The luxury illusion',6,25,'1/125s · f/5.6–8 · adjust ISO','Use a clean background, side light and a white card to control reflections.','What makes the object feel expensive?'],
['The art of emptiness',7,20,'1/250s · f/5.6–8 · adjust ISO','Find a small subject against an expansive background; protect highlights.','Does empty space support the mood?'],
['A world without colour',2,20,'1/250s · f/5.6 · Auto ISO','Look for contrasting shapes, shadows and repeated lines; capture RAW.','Does it work in monochrome?'],
['A story in three frames',8,20,'1/500s · f/4 · Auto ISO','Photograph one activity as a wide, medium and close-up.','Can the sequence stand without captions?'],
['Five realities',3,15,'1/160s · f/4 · adjust ISO','Capture a portrait or still life, then duplicate the edit in darktable five times.','Which grade changes the meaning most?']];
const clBase=[['exposure','Set exposure','Set midtone brightness first. Try changes in 0.2 EV increments; check clipping.'],['color-calibration','Neutralise colour','In CAT, use the CCT picker on a truly neutral, unclipped grey or white area. Keep white balance at its scene-referred reference setting; skip the picker if no neutral reference exists.'],['sigmoid','Check display transform','Keep your existing display transform (sigmoid, filmic RGB or AgX); do not stack them. Adjust its contrast or highlight handling only if needed.']];
const clFinish=[['denoise-profiled','Noise check','At 100% zoom, enable profiled denoise if needed and start with defaults. Check fine detail before increasing strength.'],['crop','Final composition','Crop for output; compare with the original and check clipping, skin and distracting edges.']];
const clRecipes=[
  [
    "Dramatic physique",
    0,
    "Sculptural skin highlights against deep neutral shadows.",
    [
      [
        "tone-equalizer",
        "Carve the shadows",
        "Lower dark zones by 0.3–0.6 EV in stages; leave detail on the shadow side of the body."
      ],
      [
        "exposure",
        "Spotlight the physique",
        "Create a second exposure instance with a soft drawn mask over the illuminated torso; try +0.2 EV."
      ],
      [
        "local-contrast",
        "Define muscle",
        "Try detail +5–10 points; inspect skin at 100%."
      ]
    ]
  ],
  [
    "Cinematic colour",
    1,
    "Cool teal surroundings with warm human highlights.",
    [
      [
        "color-balance-rgb",
        "Separate warm and cool",
        "In 4 ways, use shadow hue near 200° and highlight hue near 40°, with very low chroma."
      ],
      [
        "tone-equalizer",
        "Build depth",
        "Darken background midtones by about 0.3 EV using a mask if necessary."
      ],
      [
        "color-balance-rgb",
        "Protect skin",
        "Use a separate masked instance to reduce excessive orange or teal spill on skin."
      ]
    ]
  ],
  [
    "High-contrast monochrome",
    2,
    "Graphic white planes and ink-black geometric shadows.",
    [
      [
        "color-calibration",
        "Convert to black and white",
        "Use the gray tab or a B&W preset; vary channel weights to separate materials."
      ],
      [
        "tone-equalizer",
        "Separate light and dark",
        "Try −0.4 EV in shadow zones and +0.2 EV in bright midtones; protect highlights."
      ],
      [
        "local-contrast",
        "Clarify geometry",
        "Increase detail modestly and check straight edges for halos."
      ]
    ]
  ],
  [
    "Clean and natural",
    8,
    "Neutral, polished portrait with accurate skin and gentle contrast.",
    [
      [
        "color-calibration",
        "Neutral reference",
        "Correct the illuminant using a neutral patch if available; check the skin separately."
      ],
      [
        "tone-equalizer",
        "Balance face and background",
        "Try +0.2 EV in darker face zones, without removing natural shading."
      ],
      [
        "color-balance-rgb",
        "Fine colour control",
        "Keep global chroma near neutral; make small changes only when colours look inaccurate."
      ]
    ]
  ],
  [
    "Dark and moody",
    7,
    "Deep forest greens, soft mist and restrained highlights.",
    [
      [
        "tone-equalizer",
        "Preserve mist",
        "Keep bright mist luminous; lower dark foliage zones by −0.3 EV."
      ],
      [
        "color-balance-rgb",
        "Restrict the palette",
        "Reduce global chroma by 5–15 points if greens are too vivid; use low-chroma cool shadow tint."
      ],
      [
        "local-contrast",
        "Separate near and far",
        "Add a little detail to foreground only using a drawn mask; leave distant fog soft."
      ]
    ]
  ],
  [
    "Analogue film",
    8,
    "Faded blacks, warm muted colours and fine grain.",
    [
      [
        "sigmoid",
        "Soften the curve",
        "If sigmoid is active, reduce contrast a little; otherwise use the active transform equivalent."
      ],
      [
        "color-balance-rgb",
        "Create warm faded tones",
        "Raise global offset very slightly; reduce global chroma 5–10 points; tint highlights warm."
      ],
      [
        "grain",
        "Introduce film texture",
        "Enable grain and reduce strength if obvious at export size."
      ]
    ]
  ],
  [
    "Commercial polish",
    6,
    "Luxury black-on-black product with clean specular edges.",
    [
      [
        "tone-equalizer",
        "Control specular reflections",
        "Lower bright zones about −0.2 EV where detail exists; leave small sparkle highlights."
      ],
      [
        "exposure",
        "Shape product light",
        "Use a second masked exposure instance to lift the label by +0.2–0.4 EV without lifting the backdrop."
      ],
      [
        "local-contrast",
        "Crisp product detail",
        "Increase detail slightly; avoid halos on the outline."
      ]
    ]
  ],
  [
    "Soft and ethereal",
    3,
    "High-key ivory tones, soft shadows and luminous skin.",
    [
      [
        "exposure",
        "Lift the key",
        "Try +0.3 EV if highlights have headroom; do not clip important skin."
      ],
      [
        "tone-equalizer",
        "Open dark midtones",
        "Raise shadow zones by +0.3 EV; retain enough facial structure."
      ],
      [
        "sigmoid",
        "Gentle roll-off",
        "Reduce contrast slightly in the active display transform; keep bright fabric detail."
      ]
    ]
  ],
  [
    "Gritty documentary",
    8,
    "Textured human story with rich midtones and restrained grain.",
    [
      [
        "color-calibration",
        "Choose expressive monochrome",
        "Use gray channel mixing to preserve differences between skin, clothing and surroundings."
      ],
      [
        "local-contrast",
        "Reveal lived-in texture",
        "Add detail in small increments; keep facial features natural."
      ],
      [
        "grain",
        "Add subtle grit",
        "Use grain at a low strength; check at final output size."
      ]
    ]
  ],
  [
    "Neon noir",
    1,
    "Electric red and blue lights against wet midnight streets.",
    [
      [
        "color-calibration",
        "Keep the lighting intent",
        "Neutralise only unwanted casts; do not remove coloured neon illumination."
      ],
      [
        "color-balance-rgb",
        "Amplify colour contrast",
        "Raise global chroma 5–10 points if needed; use small cool shadow and warm highlight tints."
      ],
      [
        "tone-equalizer",
        "Contain the glow",
        "Lower bright zones −0.2 EV if signs dominate; leave reflections luminous."
      ]
    ]
  ],
  [
    "Crimson editorial",
    3,
    "A saturated red-lit portrait with near-black shadows.",
    [
      [
        "color-calibration",
        "Preserve red illumination",
        "Do not use the red-lit skin as a neutral reference; use a neutral patch outside the coloured light if available."
      ],
      [
        "tone-equalizer",
        "Sculpt the face",
        "Lower shadow zones −0.3 EV while protecting the illuminated cheek and eye."
      ],
      [
        "color-balance-rgb",
        "Control red intensity",
        "Reduce global chroma if red clips or loses texture; use a masked instance if only one area needs correction."
      ]
    ]
  ],
  [
    "Golden hour glow",
    3,
    "Honey-coloured backlight and soft warm skin.",
    [
      [
        "color-calibration",
        "Retain warm light",
        "Correct obvious green casts but preserve the warm sunset mood."
      ],
      [
        "tone-equalizer",
        "Open backlit faces",
        "Lift darker face zones +0.3–0.5 EV; protect rim highlights."
      ],
      [
        "color-balance-rgb",
        "Warm the bright tones",
        "Use highlight hue near 40° with low chroma; reduce if skin turns orange."
      ]
    ]
  ],
  [
    "Pastel geometry",
    2,
    "Candy-coloured architectural planes and a clean blue sky.",
    [
      [
        "tone-equalizer",
        "Brighten colour planes",
        "Lift midtone zones about +0.2 EV; keep shadow boundaries."
      ],
      [
        "color-balance-rgb",
        "Soften colour",
        "Reduce global chroma 5–10 points if needed; keep pink and blue distinct."
      ],
      [
        "sigmoid",
        "Reduce harsh contrast",
        "If active, lower contrast slightly; otherwise use the active transform equivalent."
      ]
    ]
  ],
  [
    "Arctic minimalism",
    7,
    "A tiny dark subject in a sea of near-white negative space.",
    [
      [
        "color-calibration",
        "Remove colour distraction",
        "Use gray tab or B&W preset; keep separation of subject and background."
      ],
      [
        "exposure",
        "Place whites high",
        "Increase exposure +0.3 EV at a time if needed, watching important highlight texture."
      ],
      [
        "tone-equalizer",
        "Preserve the anchor",
        "Lower dark subject zones slightly; keep the background near white."
      ]
    ]
  ],
  [
    "Storm cinematic",
    7,
    "Cold dark water, silver spray and dramatic sky.",
    [
      [
        "tone-equalizer",
        "Build storm depth",
        "Lower darker sky zones −0.3 EV; protect foam highlights."
      ],
      [
        "color-balance-rgb",
        "Cool the shadows",
        "Apply low-chroma blue/cyan shadow tint near 215°; keep foam neutral."
      ],
      [
        "local-contrast",
        "Reveal water texture",
        "Add detail gently to water using a mask; avoid halos along the horizon."
      ]
    ]
  ],
  [
    "Desert ember",
    7,
    "Burnt orange horizon against cool blue dusk.",
    [
      [
        "color-calibration",
        "Keep the sunset palette",
        "Avoid neutralising the warm sky; use neutral reference only if appropriate."
      ],
      [
        "color-balance-rgb",
        "Separate horizon and sky",
        "Use small warm highlight and cool shadow tints; restrict with masks if necessary."
      ],
      [
        "tone-equalizer",
        "Preserve the horizon",
        "Lower bright sky zones gently if they contain detail; retain foreground silhouettes."
      ]
    ]
  ],
  [
    "Gold and obsidian",
    6,
    "Warm metallic gold against black, editorial luxury.",
    [
      [
        "color-balance-rgb",
        "Shape gold colour",
        "Use low-chroma warm highlight tint; protect the actual product colour with a mask."
      ],
      [
        "tone-equalizer",
        "Retain metal detail",
        "Lower the brightest gold zones −0.2 EV if necessary; do not flatten reflections."
      ],
      [
        "exposure",
        "Highlight the brand",
        "Use a soft drawn mask and +0.2 EV on the label if needed."
      ]
    ]
  ],
  [
    "Silver athlete",
    0,
    "Silver highlights, black gym equipment and strong action texture.",
    [
      [
        "color-calibration",
        "Mix for silver skin",
        "Use gray channel mixing to separate skin from gym equipment; compare presets."
      ],
      [
        "tone-equalizer",
        "Make highlights pop",
        "Lift lit midtones +0.2 EV and deepen equipment shadows −0.3 EV."
      ],
      [
        "local-contrast",
        "Refine the athlete",
        "Mask modest detail enhancement to clothing and muscles; inspect skin and chalk."
      ]
    ]
  ]
];
