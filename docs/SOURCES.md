# Sources

- **Photographs.** Open Images V7, credited one by one in [PHOTO-CREDITS](PHOTO-CREDITS.md).
- **Editing guidance.** Carried over from version 42, which cited the [darktable 5.6 manual](https://docs.darktable.org/usermanual/5.6/en/). Values are starting points, not tested presets. The manual was not checked again for this release.
- **Catalogue.** Version 42's own index of model names, gathered from maker and used-equipment pages. It confirms neither availability nor specification.
- **Camera and lens details.** Carried over from version 42 with these maker pages: [Sony A7 IV](https://www.sony.com/electronics/support/e-mount-body-ilce-7m4-series/ilce-7m4/specifications), [Sony a6700](https://www.sony.com/electronics/support/e-mount-body/ilce-6700/specifications), [Nikon D5600](https://www.nikonusa.com/p/d5600/1575/overview), [Tamron 28–75mm G2](https://www.tamron.com/global/consumer/lenses/a063/spec.html). The pages were not opened again for this release.

## Adding your own catalogue

Gear, Catalogue, Import accepts a JSON list, or an object with `products` or `items`:

```json
[{ "name": "Example 50mm f/1.8", "brand": "Example", "category": "Lenses", "kind": "lens", "mount": "Sony E", "spec": "", "rates": [] }]
```

Only `name` is required. `kind` is camera, lens, audio, lighting, support or other.
