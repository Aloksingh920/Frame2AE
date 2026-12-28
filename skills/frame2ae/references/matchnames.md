# ExtendScript match names used (all validated in the profile card build)

## Layers
- `comp.layers.addShape()`, `addText(str)`, `addSolid(color01, name, w, h, 1, dur)`, `layers.add(footageItem)`
- Transform: `ADBE Transform Group` -> `ADBE Position`, `ADBE Anchor Point`, `ADBE Scale`, `ADBE Opacity`

## Shape contents
- Root: `ADBE Root Vectors Group` -> `addProperty("ADBE Vector Group")` -> `.property("ADBE Vectors Group")`
- Rect: `ADBE Vector Shape - Rect` : `ADBE Vector Rect Size`, `ADBE Vector Rect Position` (center), `ADBE Vector Rect Roundness`
- Ellipse: `ADBE Vector Shape - Ellipse` : `ADBE Vector Ellipse Size`, `ADBE Vector Ellipse Position`
- Star/polygon: `ADBE Vector Shape - Star` : `ADBE Vector Star Type` (1 star, 2 polygon), `ADBE Vector Star Points`,
  `ADBE Vector Star Position`, `ADBE Vector Star Outer Radius`, `ADBE Vector Star Inner Radius`,
  `ADBE Vector Star Outer Roundess`, `ADBE Vector Star Inner Roundess` (sic - AE misspells "Roundess")
- Path: `ADBE Vector Shape - Group` : `ADBE Vector Shape` (set a `Shape`)
- Fill: `ADBE Vector Graphic - Fill` : `ADBE Vector Fill Color`
- Stroke: `ADBE Vector Graphic - Stroke` : `ADBE Vector Stroke Color`, `ADBE Vector Stroke Width`,
  `ADBE Vector Stroke Line Cap`, `ADBE Vector Stroke Line Join`

## Effects
- `layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2")` -> `ADBE Gaussian Blur 2-0001`

## Text
- `layer.property("ADBE Text Properties").property("ADBE Text Document")` -> `.value` (TextDocument):
  `resetCharStyle()`, `fontSize`, `fillColor` (0-1 RGB), `applyFill`, `applyStroke`, `font` (PostScript name),
  `justification = ParagraphJustification.LEFT_JUSTIFY`, then `prop.setValue(td)`

## Import / save
- `app.project.importFile(new ImportOptions(file))` for PNG footage; scale = targetPx / item.width * 100

## Color helper
`function rgb(r,g,b){ return [r/255, g/255, b/255]; }`

- Do NOT use `File.saveDialog` / `app.project.save` in build scripts: it renames the user's open project.
- Layer guide/lock/hide for overlays: `layer.guideLayer = true; layer.enabled = false; layer.locked = true`
- Project folders: `app.project.items.addFolder(name)`, then `item.parentFolder = folder`
