# Frame2AE

A Claude Skill by Alok Singh for reconstructing reference designs as editable Adobe After Effects compositions.

## Features

- Native text and shape layers for UI cards, badges, buttons and similar designs.
- Meaningful layer names and organized imported footage.
- Image-based measurement, color sampling and preview comparison.
- Cropped photographic assets and an optional reference overlay.
- A generated ExtendScript (`.jsx`) build script and supporting assets.

## How to use

1. Download or clone this repository. For a standalone Skill upload, ZIP the `skills/frame2ae` folder, preserving its `SKILL.md` and supporting folders. For a compatible Claude plugin environment, use the repository root as the plugin directory.
2. Import the Skill using your Claude environment's custom Skill or plugin installation workflow (availability varies by client and plan).
3. Provide a reference image and ask Claude to reconstruct it as editable After Effects layers using Frame2AE.
4. Extract the generated build ZIP. Keep the `.jsx` script and its `assets/` folder together, and install any required fonts.
5. Open the intended project in After Effects. Choose **File > Scripts > Run Script File** and select the generated `.jsx` file.
6. Inspect the resulting composition and save your project manually.

## Requirements

- Adobe After Effects with ExtendScript support.
- A Claude environment that supports custom Skills and the file/code operations used by this Skill.
- Python 3 with Pillow, NumPy and OpenCV (`opencv-python`) for asset preparation; Node.js for syntax checking; Bash and ZIP utilities for packaging. These are needed in the environment executing the helper scripts, not necessarily on the After Effects workstation.

## Limitations

Frame2AE does not directly generate native `.aep` files. It adds a composition to the currently open project without saving or renaming it. Photographs and illustrations may remain raster footage; fonts, gradients and complex designs may need manual adjustment. Preview comparison and syntax checking do not guarantee an exact match or successful execution in After Effects.

## Repository structure

```text
.claude-plugin/plugin.json
skills/frame2ae/
  SKILL.md
  assets/
  references/
  scripts/
```

## Contributing

Issues and pull requests are welcome. Include your After Effects version, relevant error messages and a reference image you have permission to share when reporting a problem. Do not upload confidential client material.

## License

See the repository's LICENSE file for licensing terms.

Frame2AE is an independent project and is not affiliated with Adobe or Anthropic.
