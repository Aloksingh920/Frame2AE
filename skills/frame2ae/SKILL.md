---
name: frame2ae
description: Rebuild a UI design, card, mockup, or screenshot as a native, fully editable After Effects project - real text layers and real shape layers - delivered as a ready-to-run .jsx build script plus an assets folder, zipped. Use this whenever the user wants an After Effects (.aep) version of an image or design, says "make this in After Effects", "editable layers", "separate layers", "text and shapes as editable AE layers", or shares a UI/card/profile/button/badge image to recreate for After Effects, even if they only say ".aep" or "AE". Claude cannot write .aep files directly, so this skill produces a script that builds the layers inside the user's open project (e.g. hello.aep) when run.
---

# Frame2AE — Image to Editable After Effects

Turns a reference image (UI card, profile card, badge, button row, etc.) into an After Effects
build script that creates **native text layers and native shape layers**, imports only the real
photos as footage, **inside the project the user already has open**. This workflow was validated by a user in After Effects
and worked.

## Hard facts (tell the user up front, briefly)

- Claude **cannot write `.aep` files** (proprietary binary). The deliverable is a **zip**
  containing `build_<name>.jsx` + `assets/` + `README.txt`. Running the script in After Effects
  adds the comp and layers to the user's currently open project. The script never saves,
  renames or creates a project; the user saves with Ctrl/Cmd+S.
- Claude cannot run After Effects, so the script is syntax-checked, not run. Say so.
- Do **not** try a PSD route when the user asks for editable text/shapes: PSD text is flattened
  pixels. Use the script route.

## Workflow

1. **Inspect the image.** Get exact pixel size (`PIL.Image.open(p).size`). Comp size = image size.
   Estimate coordinates for every element (view crops/zooms to measure). Record, in image pixels:
   background color, each rounded rect (x0,y0,x1,y1,radius,color,opacity), circles (cx,cy,r),
   text (string, left x, vertical center y, size, weight, color), icons (stars, check, arrow).
2. **Classify each element** as native vs footage:
   - Native shape layer: rects, rounded rects, pills, circles/rings, dots, stars, badges, check
     marks, arrows, shadows (blurred rounded rect).
   - Native text layer: every piece of text.
   - Footage (PNG in `assets/`): only photographic content - photos, avatars, illustrations.
3. **Prepare assets** with `scripts/prepare_assets.py` (run with `--help`; needs pillow, numpy, opencv-python):
   - Crop the photo, **inpaint away any overlay** baked into it (rating pill, badges) so the
     overlay can be its own native layer.
   - Bake rounded corners into the photo PNG (RGBA); make avatars circular RGBA at 2x size
     (script scales them down so they stay sharp).
4. **Write the build script** by copying `assets/build_template.jsx` and replacing the layer
   sections. Keep the helper functions and the `step()` error wrapper exactly as they are.
   Create layers **bottom to top** (new layers go on top).
5. **Verify accuracy** (do not skip, the user wants it exact):
   - Syntax check (`node -e "new Function(fs.readFileSync(f,'utf8'))"`).
   - Render a PIL preview from the SAME numbers used in the script and diff it against the
     reference (side by side + overlay/difference image). Fix any element off by more than ~2px,
     wrong color, or wrong text size, then re-render. Repeat until it matches.
   - Re-measure edges from zoomed crops rather than eyeballing; sample real colors with PIL
     (`img.getpixel`) instead of guessing hex values.
   - Copy the reference image to `assets/reference.png` so the script adds a hidden guide
     overlay the user can toggle in AE to check alignment.
6. **Package**: run `scripts/package_build.sh build_<name>.jsx assets/ /mnt/user-data/outputs/<name>_ae.zip "<Font>"`
   (syntax-checks the script, writes README.txt, zips), then `present_files`. README must say: install the font, keep script+assets together, run via
   File > Scripts > Run Script File, save when prompted, enable "Allow Scripts to Write Files" if
   saving is blocked.
7. **Report** (also state: layers are added to the open project, nothing is saved or renamed) what is live-editable vs footage, any approximations (fonts, gradients), and that the
   script is untested in AE. Ask them to paste any error alert text if it fails.

## Rules learned the hard way (do not skip)

- **Reset every shape layer's Position and Anchor to [0,0]** right after `addShape()`, then use
  comp-space coordinates inside the vector group. Otherwise shapes land offset.
- **Text position is the baseline**, left-justified: `Position = [x, centerY + fontSize * 0.35]`
  (Poppins metrics). Convert measured vertical centers this way.
- **Font names are PostScript names**: `Poppins-Regular`, `Poppins-Medium`, `Poppins-Bold`
  (SemiBold is often unavailable - pick Bold or Medium and mention it). Wrap `td.font` in try/catch.
  Tell the user to install the font (Google Fonts) first.
- Shadows: a rounded-rect shape layer + Gaussian Blur effect (`ADBE Gaussian Blur 2`,
  property `ADBE Gaussian Blur 2-0001`) + layer opacity. Avoid the Drop Shadow effect (its
  opacity scale is unreliable from scripts).
- Gradients (rings, strokes) are fiddly via script; use a solid approximation and say so.
- Wrap **every layer** in `step(label, fn)` so one failure never kills the build; the script
  alerts a list of failed layers at the end. Always include this.
- Always create layers inside one `app.beginUndoGroup` / `endUndoGroup`.
- Resolve assets relative to `$.fileName` parent, with a `Folder.selectDialog` fallback.
- Name every layer meaningfully ("Card", "Rating Pill", "Username"...).
- Stroke caps/joins: set `ADBE Vector Stroke Line Cap` / `Line Join` to 2 (round) in try/catch.
- Check marks and arrows: open paths via `ADBE Vector Shape - Group` with a `Shape` object
  (`closed = false`, zero tangents) plus a stroke, no fill.

See `references/matchnames.md` for the property match names used, and
`references/example_profile_card.jsx` for the complete validated example (profile card with photo,
rating pill, avatar, verified badge, and Connect button).

- **Never save, rename, close or create a project from the script.** No `app.project.save`,
  `saveDialog`, `app.newProject`, `app.open`, `app.project.close`. The script only ADDS items to
  `app.project` (the open one). Doing otherwise turns the user's `hello.aep` into a new file.
- Put imported footage in a project-panel folder (`item.parentFolder`) and make comp/folder names
  unique so re-running never collides with existing items.

## Do not

- Do not add a save step to the script, and do not create a new project.
- Do not promise or generate an `.aep` directly, or a `.ae` (not a real format).
- Do not use flat text-as-pixels layers when the user asked for editable text.
- Do not put overlays (pills, badges, text) inside the photo footage.
- Do not use `localStorage`-style shortcuts or external libraries; the script is plain ExtendScript.
