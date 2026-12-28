#!/usr/bin/env bash
# Usage: package_build.sh <build_script.jsx> <assets_dir> <output.zip> [font name]
set -e
JSX="$1"; ASSETS="$2"; OUT="$(realpath -m "$3")"; FONT="${4:-the fonts used}"
T=$(mktemp -d)
cp "$JSX" "$T/"
cp -r "$ASSETS" "$T/assets"
cat > "$T/README.txt" <<EOT
0. Open the .aep you want to add this to (or any project).
1. Install $FONT (free on fonts.google.com) so the text layers match.
2. Keep $(basename "$JSX") and the "assets" folder together.
3. After Effects: File > Scripts > Run Script File... > $(basename "$JSX")
4. The layers are added to the project you currently have open (a new comp plus an assets folder).
   The script never saves or renames your project - press Ctrl/Cmd+S yourself when happy.
   If a reference.png layer is present, toggle its eye to compare with the original, then delete it.
(If the script is blocked: Preferences > Scripting & Expressions > Allow Scripts to Write Files)
EOT
node -e "new Function(require('fs').readFileSync('$T/$(basename "$JSX")','utf8'))" && echo "syntax ok"
rm -f "$OUT"
(cd "$T" && zip -qr "$OUT" .)
echo "wrote $OUT"
