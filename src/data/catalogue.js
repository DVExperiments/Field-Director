/* Equipment model index: names, categories and lens mounts only.
   Not a stock list and not a specification database. Lens focal length and aperture are read from the
   product name; recording modes exist only in src/data/profiles.js, where each has a manufacturer source.
   To add equipment, append a name to the matching group. Duplicate names are dropped at load. */
export const CATALOGUE = [
  // [category, brand, mount, [names]]
  ["Action cameras", "DJI", "", ["DJI Osmo Action 3","DJI Osmo Action 4","DJI Osmo Action 5 Pro","DJI Osmo Action 6","DJI Osmo Pocket 3"]],
  ["Action cameras", "GoPro", "", ["GoPro HERO8 Black","GoPro HERO9 Black","GoPro HERO10 Black","GoPro HERO11 Black","GoPro HERO12 Black","GoPro HERO13 Black"]],
  ["Audio", "DJI", "", ["DJI Mic","DJI Mic 2","DJI Mic Mini"]],
  ["Audio", "RODE", "", ["RODE Wireless GO","RODE Wireless GO II","RODE Wireless GO (Gen 3)","RODE Wireless ME","RODE Wireless Micro","RODE VideoMic GO II","RODE VideoMicro II","RODE VideoMic NTG","RODE VideoMic Pro+","RODE Lavalier II","RODE Lavalier GO","RODE NTG1","RODE NTG2","RODE NTG3","RODE NTG4","RODE NTG4+","RODE NTG5","RODE Interview PRO","RODE VideoMicro","RODE VideoMic Pro","RODE smartLav+","RODE Wireless PRO"]],
  ["Audio", "Zoom", "", ["Zoom H1n","Zoom H1essential","Zoom H4n Pro","Zoom H4essential","Zoom H5","Zoom H6","Zoom H6essential","Zoom F3","Zoom F6"]],
  ["Bags & cases", "Peak Design", "", ["Peak Design Everyday Backpack 20L","Peak Design Everyday Backpack 30L","Peak Design Everyday Sling 6L","Peak Design Everyday Sling 10L"]],
  ["Cinema cameras", "Blackmagic Design", "", ["Blackmagic Design Pocket Cinema Camera 4K","Blackmagic Design Pocket Cinema Camera 6K","Blackmagic Design Pocket Cinema Camera 6K Pro","Blackmagic Design Cinema Camera 6K","Blackmagic Design PYXIS 6K"]],
  ["Cinema cameras", "Sony", "Sony E", ["Sony FX3","Sony FX30"]],
  ["DSLR cameras", "Canon", "Canon EF", ["Canon EOS 5D","Canon EOS 5D Mark II","Canon EOS 5D Mark III","Canon EOS 5D Mark IV","Canon EOS 5DS","Canon EOS 5DS R","Canon EOS 6D","Canon EOS 6D Mark II","Canon EOS 7D","Canon EOS 7D Mark II","Canon EOS 1D X","Canon EOS 1D X Mark II","Canon EOS 1D X Mark III"]],
  ["DSLR cameras", "Canon", "Canon EF-S", ["Canon EOS 60D","Canon EOS 70D","Canon EOS 80D","Canon EOS 90D","Canon EOS 600D","Canon EOS 650D","Canon EOS 700D","Canon EOS 750D","Canon EOS 760D","Canon EOS 800D","Canon EOS 850D","Canon EOS 100D","Canon EOS 200D","Canon EOS 250D","Canon EOS 1100D","Canon EOS 1200D","Canon EOS 1300D","Canon EOS 2000D","Canon EOS 4000D"]],
  ["DSLR cameras", "Nikon", "Nikon F", ["Nikon D3100","Nikon D3200","Nikon D3300","Nikon D3400","Nikon D3500","Nikon D5000","Nikon D5100","Nikon D5200","Nikon D5300","Nikon D5500","Nikon D7000","Nikon D7100","Nikon D7200","Nikon D7500","Nikon D90","Nikon D300","Nikon D300S","Nikon D500","Nikon D600","Nikon D610","Nikon D700","Nikon D750","Nikon D780","Nikon D800","Nikon D800E","Nikon D810","Nikon D4","Nikon D4S","Nikon D5","Nikon D6","Nikon Df","Nikon D850"]],
  ["Drones", "DJI", "", ["DJI Mini 3","DJI Mini 4 Pro","DJI Air 3","DJI Air 3S","DJI Mavic 3 Pro"]],
  ["Filters", "NiSi", "", ["NiSi True Color VND 1-5 stops","NiSi Swift VND Kit"]],
  ["Lenses", "Canon", "Canon EF", ["Canon EF 50mm f/1.8 STM (Canon EF)","Canon EF 85mm f/1.8 USM (Canon EF)","Canon EF 24-70mm f/2.8L II USM (Canon EF)","Canon EF 70-200mm f/2.8L IS II USM (Canon EF)","Canon EF 24-105mm f/4L IS USM (Canon EF)","Canon EF 100mm f/2.8L Macro IS USM (Canon EF)"]],
  ["Lenses", "Canon", "Canon EF-S", ["Canon EF-S 18-55mm f/3.5-5.6 IS STM (Canon EF-S)","Canon EF-S 10-18mm f/4.5-5.6 IS STM (Canon EF-S)","Canon EF-S 55-250mm f/4-5.6 IS STM (Canon EF-S)","Canon EF-S 17-55mm f/2.8 IS USM (Canon EF-S)"]],
  ["Lenses", "Canon", "Canon RF", ["Canon RF 50mm f/1.8 STM (Canon RF)","Canon RF 85mm f/2 Macro IS STM (Canon RF)","Canon RF 35mm f/1.8 Macro IS STM (Canon RF)","Canon RF 24-105mm f/4 L IS USM (Canon RF)","Canon RF 24-70mm f/2.8 L IS USM (Canon RF)","Canon RF 70-200mm f/2.8 L IS USM (Canon RF)","Canon RF-S 18-45mm f/4.5-6.3 IS STM (Canon RF)","Canon RF-S 18-150mm f/3.5-6.3 IS STM (Canon RF)"]],
  ["Lenses", "Fujifilm", "Fujifilm X", ["Fujifilm XF 18-55mm f/2.8-4 R LM OIS (Fujifilm X)","Fujifilm XF 16-55mm f/2.8 R LM WR (Fujifilm X)","Fujifilm XF 23mm f/2 R WR (Fujifilm X)","Fujifilm XF 35mm f/2 R WR (Fujifilm X)","Fujifilm XF 56mm f/1.2 R (Fujifilm X)","Fujifilm XF 50-140mm f/2.8 R LM OIS WR (Fujifilm X)","Fujifilm XC 15-45mm f/3.5-5.6 OIS PZ (Fujifilm X)"]],
  ["Lenses", "Nikon", "Nikon F", ["Nikon AF-S DX 18-55mm f/3.5-5.6G VR II (Nikon F)","Nikon AF-P DX 18-55mm f/3.5-5.6G VR (Nikon F)","Nikon AF-S DX 35mm f/1.8G (Nikon F)","Nikon AF-S 50mm f/1.8G (Nikon F)","Nikon AF-S 85mm f/1.8G (Nikon F)","Nikon AF-P DX 70-300mm f/4.5-6.3G ED VR (Nikon F)","Nikon AF-S DX 18-140mm f/3.5-5.6G ED VR (Nikon F)","Nikon AF-S 24-70mm f/2.8E ED VR (Nikon F)","Nikon AF-S 70-200mm f/2.8E FL ED VR (Nikon F)"]],
  ["Lenses", "Nikon", "Nikon Z", ["Nikon Z 24-70mm f/4 S (Nikon Z)","Nikon Z 24-70mm f/2.8 S (Nikon Z)","Nikon Z 28-75mm f/2.8 (Nikon Z)","Nikon Z 40mm f/2 (Nikon Z)","Nikon Z 50mm f/1.8 S (Nikon Z)","Nikon Z 85mm f/1.8 S (Nikon Z)","Nikon Z DX 16-50mm f/3.5-6.3 VR (Nikon Z)","Nikon Z DX 50-250mm f/4.5-6.3 VR (Nikon Z)","Nikon Z 24-120mm f/4 S (Nikon Z)"]],
  ["Lenses", "Sigma", "Fujifilm X", ["Sigma 16mm f/1.4 DC DN Contemporary (Fujifilm X)","Sigma 30mm f/1.4 DC DN Contemporary (Fujifilm X)","Sigma 56mm f/1.4 DC DN Contemporary (Fujifilm X)","Sigma 18-50mm f/2.8 DC DN Contemporary (Fujifilm X)","Sigma 10-18mm f/2.8 DC DN Contemporary (Fujifilm X)","Sigma 23mm f/1.4 DC DN Contemporary (Fujifilm X)"]],
  ["Lenses", "Sigma", "Sony E", ["Sigma 16mm f/1.4 DC DN Contemporary (Sony E)","Sigma 30mm f/1.4 DC DN Contemporary (Sony E)","Sigma 56mm f/1.4 DC DN Contemporary (Sony E)","Sigma 10-18mm f/2.8 DC DN Contemporary (Sony E)","Sigma 23mm f/1.4 DC DN Contemporary (Sony E)","Sigma 16-28mm f/2.8 DG DN Contemporary (Sony E)","Sigma 28-70mm f/2.8 DG DN Contemporary (Sony E)","Sigma 24-70mm f/2.8 DG DN Art (Sony E)","Sigma 24-70mm f/2.8 DG DN II Art (Sony E)","Sigma 85mm f/1.4 DG DN Art (Sony E)","Sigma 50mm f/1.2 DG DN Art (Sony E)","Sigma 35mm f/1.4 DG DN Art (Sony E)","Sigma 18-50mm f/2.8 DC DN Contemporary (Sony E)"]],
  ["Lenses", "Sony", "Sony E", ["Sony E 16-50mm f/3.5-5.6 PZ OSS (Sony E)","Sony E 18-105mm f/4 G OSS (Sony E)","Sony E 18-135mm f/3.5-5.6 OSS (Sony E)","Sony E 16-55mm f/2.8 G (Sony E)","Sony E 70-350mm f/4.5-6.3 G OSS (Sony E)","Sony E 35mm f/1.8 OSS (Sony E)","Sony E 50mm f/1.8 OSS (Sony E)","Sony E 11mm f/1.8 (Sony E)","Sony E 15mm f/1.4 G (Sony E)","Sony FE 85mm f/1.8 (Sony E)","Sony FE 50mm f/1.8 (Sony E)","Sony FE 35mm f/1.8 (Sony E)","Sony FE 24-70mm f/2.8 GM II (Sony E)","Sony FE 70-200mm f/2.8 GM OSS II (Sony E)","Sony FE 20mm f/1.8 G (Sony E)","Sony FE 24-105mm f/4 G OSS (Sony E)","Sony FE 16-35mm f/2.8 GM II (Sony E)","Sony FE 90mm f/2.8 Macro G OSS (Sony E)"]],
  ["Lenses", "Tamron", "Sony E", ["Tamron 17-70mm f/2.8 Di III-A VC RXD (Sony E)","Tamron 11-20mm f/2.8 Di III-A RXD (Sony E)","Tamron 18-300mm f/3.5-6.3 Di III-A VC VXD (Sony E)","Tamron 28-75mm f/2.8 Di III RXD (Sony E)","Tamron 28-75mm f/2.8 Di III VXD G2 (Sony E)","Tamron 70-180mm f/2.8 Di III VXD (Sony E)","Tamron 70-180mm f/2.8 Di III VC VXD G2 (Sony E)","Tamron 35-150mm f/2-2.8 Di III VXD (Sony E)","Tamron 20-40mm f/2.8 Di III VXD (Sony E)","Tamron 50-400mm f/4.5-6.3 Di III VC VXD (Sony E)","Tamron 150-500mm f/5-6.7 Di III VC VXD (Sony E)","Tamron 17-28mm f/2.8 Di III RXD (Sony E)"]],
  ["Lighting", "Aputure", "", ["Aputure LS 60d","Aputure LS 60x","Aputure LS 300d II","Aputure LS 300x","Aputure LS 600d Pro","Aputure LS 600x Pro","Aputure MC","Aputure MT Pro"]],
  ["Lighting", "Godox", "", ["Godox SL60W","Godox SL60IID","Godox SL100Bi","Godox SL150II","Godox SL200II","Godox ML60","Godox ML60Bi","Godox AD200Pro","Godox AD300Pro","Godox V1","Godox V860III","Godox SL60IIBi"]],
  ["Lighting", "amaran", "", ["amaran 100d S","amaran 100x S","amaran 200d S","amaran 200x S","amaran 60d S","amaran 60x S","amaran PT2c","amaran PT4c"]],
  ["Mirrorless cameras", "Canon", "Canon RF", ["Canon EOS R","Canon EOS RP","Canon EOS R1","Canon EOS R3","Canon EOS R5","Canon EOS R5 Mark II","Canon EOS R5 C","Canon EOS R6","Canon EOS R6 Mark II","Canon EOS R6 Mark III","Canon EOS R7","Canon EOS R8","Canon EOS R10","Canon EOS R50","Canon EOS R100"]],
  ["Mirrorless cameras", "Fujifilm", "Fujifilm X", ["Fujifilm X-T1","Fujifilm X-T2","Fujifilm X-T3","Fujifilm X-T4","Fujifilm X-T5","Fujifilm X-T10","Fujifilm X-T20","Fujifilm X-T30","Fujifilm X-T30 II","Fujifilm X-T50","Fujifilm X-H1","Fujifilm X-H2","Fujifilm X-H2S","Fujifilm X-S10","Fujifilm X-S20","Fujifilm X-Pro1","Fujifilm X-Pro2","Fujifilm X-Pro3","Fujifilm X-E1","Fujifilm X-E2","Fujifilm X-E3","Fujifilm X-E4","Fujifilm X-M5"]],
  ["Mirrorless cameras", "Nikon", "Nikon Z", ["Nikon Z5","Nikon Z5 II","Nikon Z6","Nikon Z6 II","Nikon Z6 III","Nikon Z7","Nikon Z7 II","Nikon Z8","Nikon Z9","Nikon Z50","Nikon Z50 II","Nikon Z30","Nikon Z fc","Nikon Zf"]],
  ["Mirrorless cameras", "OM SYSTEM", "Micro Four Thirds", ["OM SYSTEM OM-1","OM SYSTEM OM-1 Mark II","OM SYSTEM OM-5"]],
  ["Mirrorless cameras", "Olympus", "Micro Four Thirds", ["Olympus OM-D E-M1","Olympus OM-D E-M1 Mark II","Olympus OM-D E-M1 Mark III","Olympus OM-D E-M5","Olympus OM-D E-M5 Mark II","Olympus OM-D E-M5 Mark III","Olympus OM-D E-M10 Mark II","Olympus OM-D E-M10 Mark III","Olympus OM-D E-M10 Mark IV"]],
  ["Mirrorless cameras", "Panasonic", "L-mount", ["Panasonic Lumix S1","Panasonic Lumix S1R","Panasonic Lumix S1H","Panasonic Lumix S5","Panasonic Lumix S5 II","Panasonic Lumix S5 IIX","Panasonic Lumix S9","Panasonic Lumix S1 II","Panasonic Lumix S1R II"]],
  ["Mirrorless cameras", "Panasonic", "Micro Four Thirds", ["Panasonic Lumix GH4","Panasonic Lumix GH5","Panasonic Lumix GH5S","Panasonic Lumix GH5 II","Panasonic Lumix GH6","Panasonic Lumix GH7","Panasonic Lumix G7","Panasonic Lumix G80","Panasonic Lumix G9","Panasonic Lumix G9 II","Panasonic Lumix GX80","Panasonic Lumix GX9"]],
  ["Mirrorless cameras", "Sony", "Sony E", ["Sony a6000","Sony a6100","Sony a6300","Sony a6400","Sony a6500","Sony a6600","Sony a7","Sony a7 II","Sony a7 III","Sony a7 IV","Sony a7 V","Sony a7R","Sony a7R II","Sony a7R III","Sony a7R IV","Sony a7R V","Sony a7S","Sony a7S II","Sony a7S III","Sony a7C","Sony a7C II","Sony a7CR","Sony a9","Sony a9 II","Sony a9 III","Sony a1","Sony a1 II","Sony ZV-E10","Sony ZV-E10 II","Sony ZV-E1","Sony a6700"]],
  ["Monitors", "Atomos", "", ["Atomos Ninja","Atomos Ninja V","Atomos Ninja V+","Atomos Shinobi","Atomos Shinobi II","Atomos Shogun"]],
  ["Power", "Canon", "", ["Canon LP-E6NH","Canon LP-E17"]],
  ["Power", "Nikon", "", ["Nikon EN-EL14a","Nikon EN-EL15c","Nikon EN-EL25"]],
  ["Power", "SmallRig", "", ["SmallRig NP-FZ100 Battery 4074"]],
  ["Power", "Sony", "", ["Sony NP-FZ100","Sony NP-FW50"]],
  ["Rigs & accessories", "Tilta", "", ["Tilta Full Camera Cage for Sony a6700 (Black)"]],
  ["Stabilisation", "DJI", "", ["DJI RS 2","DJI RSC 2","DJI RS 3","DJI RS 3 Mini","DJI RS 3 Pro","DJI RS 4","DJI RS 4 Pro","DJI RS 5","DJI RS 4 Mini"]],
  ["Stabilisation", "Manfrotto", "", ["Manfrotto Befree Live","Manfrotto 190X","Manfrotto 055XPRO3","Manfrotto MVH500AH","Manfrotto MVH502AH"]],
  ["Storage", "SanDisk", "", ["SanDisk Extreme PRO SDXC UHS-I 128GB","SanDisk Extreme PRO SDXC UHS-II 128GB","SanDisk Extreme PRO SDXC UHS-II 256GB","SanDisk 512GB Extreme PRO UHS-II SDXC V90"]],
];

/* Openly licensed product photographs on Wikimedia Commons. Remote: shown only when online, with an icon as the fallback. */
export const COMMONS_PHOTOS = {
  "nikon d5600": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Nikon_D5600_Front.jpg/330px-Nikon_D5600_Front.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Nikon_D5600_Front.jpg",
    "credit": "Michael Kramer · CC BY-SA 3.0 · resized preview",
    "licence": "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  "nikon d5500": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Nikon_D5500.jpg/330px-Nikon_D5500.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Nikon_D5500.jpg",
    "credit": "Peachyeung316 · CC BY-SA 4.0 · resized preview",
    "licence": "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  "canon eos r5": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Canon_EOS_R5.jpg/330px-Canon_EOS_R5.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Canon_EOS_R5.jpg",
    "credit": "Harrison Jones · CC BY-SA 4.0 · resized preview",
    "licence": "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  "canon eos 90d": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Canon_EOS_90D.jpg/330px-Canon_EOS_90D.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Canon_EOS_90D.jpg",
    "credit": "Jean-Paul GALLOIS · CC BY-SA 4.0 · resized preview",
    "licence": "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  "sony a6000": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Sony_Alpha_ILCE-6000_APS-C-frame_camera_with_lens.jpeg/330px-Sony_Alpha_ILCE-6000_APS-C-frame_camera_with_lens.jpeg",
    "source": "https://commons.wikimedia.org/wiki/File:Sony_Alpha_ILCE-6000_APS-C-frame_camera_with_lens.jpeg",
    "credit": "Jürgen Matern · CC BY-SA 3.0 · resized preview",
    "licence": "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  "sony a6300": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Sony_Alpha_ILCE-6300_APS-C-frame_camera_with_body_cap_flash_extended.jpeg/330px-Sony_Alpha_ILCE-6300_APS-C-frame_camera_with_body_cap_flash_extended.jpeg",
    "source": "https://commons.wikimedia.org/wiki/File:Sony_Alpha_ILCE-6300_APS-C-frame_camera_with_body_cap_flash_extended.jpeg",
    "credit": "Jürgen Matern · CC BY-SA 4.0 · resized preview",
    "licence": "https://creativecommons.org/licenses/by-sa/4.0/"
  }
};
