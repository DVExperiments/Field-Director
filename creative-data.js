const clStyles=[['Fitness & physique','Strength, form and directional light','fitness'],['Cinematic street','Atmosphere, colour and storytelling','street'],['Architecture','Geometry, symmetry and texture','architecture'],['Conceptual portraiture','Emotion, identity and symbolism','portrait'],['Abstract & detail','Make familiar objects unfamiliar','abstract'],['Experimental motion','Freeze or reveal time','motion'],['Commercial product','Controlled reflections and visual identity','product'],['Expressive landscapes','Power, isolation and natural patterns','nature'],['Documentary','Candid interactions and human stories','documentary']];
clStyles.push(...[["Macro & miniature", "Explore tiny worlds and intricate natural textures", "macro"], ["Street monochrome", "Tell urban stories using light and silhouette", "monochrome"], ["Astrophotography", "Explore the night sky and the scale of the universe", "astro"], ["Food & still life", "Use light, styling and texture to create atmosphere", "food"], ["Wildlife & behaviour", "Anticipate gestures and movement in nature", "wildlife"], ["Reflections & distortion", "Find alternate worlds in glass and water", "reflection"], ["Minimalism & negative space", "Reduce a scene to a single visual idea", "minimalism"], ["Dance & performance", "Express gesture, energy and rhythm", "dance"], ["Automotive", "Sculpt machines with reflections and perspective", "automotive"], ["Fashion & editorial", "Build a visual identity through clothing and posing", "fashion"], ["Long exposure & light trails", "Turn passing time into lines and patterns", "trails"], ["Light & shadow studies", "Treat light itself as the subject", "shadow"]]);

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

clStyleRefs.push(...[{"photo": 36775008, "label": "Macro & miniature", "link": "https://www.pexels.com/photo/36775008/"}, {"photo": 32933048, "label": "Street monochrome", "link": "https://www.pexels.com/photo/32933048/"}, {"photo": 33664938, "label": "Astrophotography", "link": "https://www.pexels.com/photo/33664938/"}, {"photo": 29465326, "label": "Food & still life", "link": "https://www.pexels.com/photo/29465326/"}, {"photo": 16255955, "label": "Wildlife & behaviour", "link": "https://www.pexels.com/photo/16255955/"}, {"photo": 20802423, "label": "Reflections & distortion", "link": "https://www.pexels.com/photo/20802423/"}, {"photo": 29881971, "label": "Minimalism & negative space", "link": "https://www.pexels.com/photo/29881971/"}, {"photo": 6221575, "label": "Dance & performance", "link": "https://www.pexels.com/photo/6221575/"}, {"photo": 8590611, "label": "Automotive", "link": "https://www.pexels.com/photo/8590611/"}, {"photo": 30510433, "label": "Fashion & editorial", "link": "https://www.pexels.com/photo/30510433/"}, {"photo": 27973791, "label": "Long exposure & light trails", "link": "https://www.pexels.com/photo/27973791/"}, {"photo": 29339931, "label": "Light & shadow studies", "link": "https://www.pexels.com/photo/29339931/"}]);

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
clExercises.push(...[["A miniature universe", 9, 20, "1/200s · f/5.6–8 · Auto ISO", "Photograph a leaf, insect or fabric at your closest focusing distance. A macro lens is optional; do not disturb wildlife.", "Which details reveal scale?"], ["Wait for the silhouette", 10, 20, "1/500s · f/5.6 · Auto ISO", "Find a bright patch of light in a public space and wait for a figure to cross it. Respect privacy.", "Does the frame work without colour?"], ["Stars above the horizon", 11, 30, "5–8s · widest aperture · ISO 1600–3200", "Use a tripod, dark sky and manual focus on a bright star. Check for trailing at full zoom; shorten exposure if needed.", "Are stars sharp and highlights controlled?"], ["A painterly kitchen", 12, 20, "1/125s · f/4–5.6 · adjust ISO", "Arrange three ingredients beside a window with a dark cloth behind them. Compare side light with a white reflector.", "Which arrangement feels most tactile?"], ["Observe before shooting", 13, 25, "1/1000s · f/4–8 · Auto ISO", "Watch common birds from a respectful distance. Use continuous AF and bursts. With a short lens, include habitat rather than approaching.", "Which frame communicates behaviour?"], ["An upside-down city", 14, 15, "1/250s · f/4–5.6 · Auto ISO", "Photograph a reflection in a puddle or window from a safe position; compare including and excluding the real subject.", "Is the reflection stronger alone?"], ["One subject, one shape", 15, 15, "1/250s · f/5.6–8 · Auto ISO", "Find a solitary object against a plain background. Make three compositions with different amounts of empty space.", "Which framing gives the subject greatest impact?"], ["Movement as sculpture", 16, 20, "1/30s then 1/500s · f/4 · adjust ISO", "With a consenting performer, compare expressive blur with frozen poses in the same light.", "Which exposure best conveys the gesture?"], ["Make metal feel powerful", 17, 20, "1/160s · f/4–5.6 · Auto ISO", "Photograph a parked vehicle with permission from low and eye-level viewpoints. Stay clear of traffic and look for clean reflections.", "Which angle emphasises the design?"], ["A three-frame editorial", 18, 25, "1/250s · f/2.8–5.6 · Auto ISO", "Work with a consenting subject; create a wide context shot, full outfit and close detail using a consistent palette.", "Does the sequence feel like one campaign?"], ["Paint with passing light", 19, 25, "2–8s · f/8 · ISO 100", "From a safe pedestrian viewpoint, use a tripod to capture traffic trails. Never stand in the road. Adjust exposure for ambient brightness.", "Which duration creates the clearest lines?"], ["Follow a moving shadow", 20, 15, "1/250s · f/5.6–8 · Auto ISO", "Find a hard-edged shadow on a wall, then frame only the light and dark shapes. Return later to compare the geometry.", "When does the composition become abstract?"]]);
const clRelated=[[6, 8], [2, 8], [4, 14], [6, 5], [3, 8], [9, 2], [13, 2], [8, 10], [6, 1], [10, 11], [9, 1], [2, 13]];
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

const clInspiration=[["Sculpt the body; freeze effort; document recovery", "Use diagonal limbs and leave space in the direction of movement.", "Side light reveals form; avoid mixed overhead casts.", "Normal zoom or short telephoto; fast aperture helps indoors.", [38615396, 14085137]], ["Find a film still; follow a colour motif; capture a quiet moment", "Frame through doorways and foreground objects; include context.", "Look for contrasting practical lights at dusk.", "Normal zoom; fast aperture for night.", [38674869, 40751868]], ["Graphic geometry; monumental scale; repeating patterns", "Keep verticals deliberate; compare symmetrical and diagonal frames.", "Hard side light draws geometric shadows.", "Wide end of zoom; tripod optional.", [31370387, 5465156]], ["Identity through objects; hidden faces; emotional colour", "Use mirrors, hands and negative space to suggest a story.", "One directional light creates an intentional mood.", "Normal or portrait lens; window light.", [5641472, 10679210]], ["Texture as landscape; unfamiliar crops; repeated shapes", "Exclude scale cues and fill the frame with a pattern.", "Grazing light reveals surface relief.", "Close-focusing lens; macro optional.", [36674680, 6389504]], ["Freeze a gesture; pan; deliberately smear movement", "Leave space for the moving subject; try a static background.", "Use steady light; reduce exposure for slow shutter if needed.", "Normal zoom; optional ND filter in daylight.", [9623288, 17896031]], ["Luxury illusion; clean catalogue; sculptural still life", "Simplify the background and control reflections along edges.", "Use a large diffused source and white or black cards.", "Normal zoom; tripod optional.", [7796312, 8167170]], ["Power of nature; isolation; layers of atmosphere", "Use foreground anchors and scale cues; try a solitary subject.", "Overcast or storm light can be dramatic; stay safely sheltered.", "Wide or normal zoom; longer lens for layers.", [1367105, 28283869]], ["Human gestures; sequence of events; environmental context", "Shoot wide, medium and detail; wait for meaningful interactions.", "Use available light and preserve the mood.", "Normal zoom; longer lens for distance.", [16577062, 36739800]], ["Tiny textures; miniature worlds; natural patterns", "Keep the focus plane deliberate; simplify the background.", "Diffuse window light or shade avoids harsh reflections.", "Macro lens optional; respect minimum focus distance.", [36432885, 1046287]], ["Silhouettes; graphic shadows; human scale", "Separate figures from busy backgrounds and watch frame edges.", "Find hard light with deep shade or bright backlight.", "Normal zoom; no special equipment.", [36130533, 20842296]], ["Stars and foreground; night atmosphere; scale", "Include a horizon or silhouette for context.", "Choose dark skies away from bright lamps.", "Tripod or stable support; wide fast lens; manual focus.", [7119, 33500203]], ["Painterly ingredients; minimal still life; texture", "Arrange shapes in layers and leave breathing room.", "Use side window light and a dark or neutral backdrop.", "Normal zoom; white card reflector.", [36317405, 7259070]], ["Animal gestures; habitat context; patient observation", "Leave space for gaze and movement; avoid distracting backgrounds.", "Soft morning or evening light is helpful.", "Telephoto useful; normal lens for habitat scenes.", [38839797, 3642190]], ["Mirror worlds; layered windows; inverted compositions", "Try including and excluding the original subject.", "Look for bright reflected subjects against darker surfaces.", "Normal zoom; polariser optional, not essential.", [37474323, 11674286]], ["One shape; isolated subject; restrained palette", "Remove distractions and vary the amount of empty space.", "Soft even light or a single hard shadow.", "Any normal or wide lens.", [34765987, 36678860]], ["Gesture as sculpture; frozen peaks; motion trails", "Frame full limbs and leave room for movement.", "Directional stage or window light defines the gesture.", "Fast normal zoom; continuous autofocus.", [5051219, 6153179]], ["Machine sculpture; detail study; environmental portrait", "Use low viewpoints and watch reflections in paintwork.", "Soft overcast light or controlled dusk reflections.", "Normal zoom; polariser optional.", [30449535, 37056568]], ["Editorial sequence; silhouette; expressive styling", "Create a wide context, full outfit and close detail.", "Keep direction and colour of light consistent.", "Normal or portrait lens; reflector optional.", [40644526, 29768361]], ["Traffic trails; moving light; stationary anchors", "Keep a fixed subject sharp while light traces cross the frame.", "Shoot at dusk or night from a safe pedestrian spot.", "Tripod or stable support; optional ND filter.", [3730, 12317907]], ["Hard shadows; abstract geometry; changing light", "Crop tightly around light-dark boundaries; compare angles.", "Direct sun or a single hard lamp creates crisp edges.", "Any lens; no additional equipment.", [11163461, 35523269]]];

const clDiscoverCaptions={"38615396": "Strength portrait with a barbell", "14085137": "Chalk and preparation", "38674869": "Elevated city view at night", "40751868": "Rainy street and illuminated architecture", "31370387": "Human scale beneath concrete columns", "5465156": "Geometric concrete surfaces", "5641472": "Layered surreal portrait", "10679210": "Identity explored with a mirror", "36674680": "Green oil and water patterns", "6389504": "Close-up grip and tactile detail", "9623288": "Abstract city motion", "17896031": "Still subject against moving traffic", "7796312": "Reflective product lighting", "8167170": "Glass forms and controlled reflections", "1367105": "Mist and a crescent moon", "28283869": "Mountain peaks above clouds", "16577062": "Market activity and context", "36739800": "A candid vendor portrait", "36432885": "Butterfly on a flower bud", "1046287": "Monarch butterfly detail", "36130533": "Urban silhouettes and architecture", "20842296": "Solitary figure in deep shadow", "7119": "Milky Way and meteor", "33500203": "Star trails above a hillside", "36317405": "Fruit arranged against darkness", "7259070": "Citrus, ice and cocktail tools", "38839797": "Bird perched in its habitat", "3642190": "Songbird at sunset", "37474323": "Wet street reflections", "11674286": "Flowers reflected in circular mirrors", "34765987": "Solitary tree in fog", "36678860": "Small subject against expansive dunes", "5051219": "Frozen ballet leap in the street", "6153179": "Fluid ballet movement", "30449535": "Classic car under parking lot lights", "37056568": "Red sports car beneath station lighting", "40644526": "Urban denim editorial", "29768361": "Fashion portrait with movement behind the subject", "3730": "Traffic rendered as light trails", "12317907": "Long exposure among skyscrapers", "11163461": "Geometric shadow on textured wall", "35523269": "Window light projected onto a wall"};

// Stable exercise positions retained for existing sessions; metadata lives with the exercise data.
const clExerciseMeta = [
{"focus": "technical", "tags": ["action", "portrait"]},
{"focus": "technical", "tags": ["light", "aperture"]},
{"focus": "technical", "tags": ["detail", "light"]},
{"focus": "technical", "tags": ["motion", "shutter"]},
{"focus": "creative", "tags": ["story", "action"]},
{"focus": "technical", "tags": ["geometry", "focal"]},
{"focus": "creative", "tags": ["story", "composition"]},
{"focus": "creative", "tags": ["portrait", "composition"]},
{"focus": "creative", "tags": ["detail", "composition"]},
{"focus": "creative", "tags": ["product", "light"]},
{"focus": "creative", "tags": ["composition", "space"]},
{"focus": "technical", "tags": ["geometry", "light"]},
{"focus": "creative", "tags": ["story", "focal"]},
{"focus": "creative", "tags": ["colour", "portrait"]},
{"focus": "technical", "tags": ["detail", "aperture"]},
{"focus": "creative", "tags": ["light", "composition"]},
{"focus": "technical", "tags": ["night", "shutter"]},
{"focus": "creative", "tags": ["light", "product"]},
{"focus": "technical", "tags": ["action", "focus"]},
{"focus": "creative", "tags": ["composition", "reflection"]},
{"focus": "creative", "tags": ["space", "composition"]},
{"focus": "technical", "tags": ["motion", "shutter"]},
{"focus": "creative", "tags": ["angle", "focal"]},
{"focus": "creative", "tags": ["portrait", "story"]},
{"focus": "technical", "tags": ["night", "shutter"]},
{"focus": "creative", "tags": ["light", "geometry"]}
];
