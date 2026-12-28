// TEMPLATE (from the validated profile-card build).
// Keep the helpers and step() as they are. Replace the layer sections below the
// "BACKGROUND" marker, creating layers BOTTOM -> TOP. Update W/H, comp name, asset file names.
// Profile Card - native After Effects build (editable text + shape layers)
// Run via File > Scripts > Run Script File...
// Keep the "assets" folder (photo.png, avatar.png) next to this script.
// Install the free Poppins font first (Google Fonts) so the text matches.

(function () {
    var W = 1324, H = 1188, DUR = 10, FPS = 30;
    var errors = [];
    function step(label, fn) {
        try { fn(); } catch (e) { errors.push(label + ": " + e.toString() + " (line " + e.line + ")"); }
    }
    function rgb(r, g, b) { return [r / 255, g / 255, b / 255]; }

    // ----- locate assets -----
    var base = new File($.fileName).parent;
    var photoFile = new File(base.fsName + "/assets/photo.png");
    var avatarFile = new File(base.fsName + "/assets/avatar.png");
    if (!photoFile.exists || !avatarFile.exists) {
        var f = Folder.selectDialog("Select the 'assets' folder containing photo.png and avatar.png");
        if (!f) return;
        photoFile = new File(f.fsName + "/photo.png");
        avatarFile = new File(f.fsName + "/avatar.png");
        if (!photoFile.exists || !avatarFile.exists) { alert("photo.png / avatar.png not found."); return; }
    }

    // ----- work inside the project that is ALREADY open -----
    // NEVER call app.project.save / saveDialog / new project / close here: that would
    // rename or replace the user's open .aep. Everything below only ADDS to app.project.
    if (!app.project) { alert("Open or create a project first, then run the script again."); return; }
    function uniqueCompName(n) {
        var taken = {};
        for (var i = 1; i <= app.project.numItems; i++) taken[app.project.item(i).name] = true;
        if (!taken[n]) return n;
        var k = 2; while (taken[n + " " + k]) k++;
        return n + " " + k;
    }
    var assetFolder = null;   // project-panel folder that keeps imported footage tidy
    function assetsFolder() {
        if (!assetFolder) assetFolder = app.project.items.addFolder(uniqueCompName("Profile Card Assets"));
        return assetFolder;
    }

    app.beginUndoGroup("Profile Card");
    var comp = app.project.items.addComp(uniqueCompName("Profile Card"), W, H, 1, DUR, FPS);
    comp.openInViewer();

    // ----- helpers -----
    function newShape(name) {
        var l = comp.layers.addShape();
        l.name = name;
        l.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0]);
        l.property("ADBE Transform Group").property("ADBE Position").setValue([0, 0]);
        return l;
    }
    function contents(l) {
        var grp = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        return grp.property("ADBE Vectors Group");
    }
    function addFill(gc, col) {
        var f = gc.addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(col);
        return f;
    }
    function addStroke(gc, col, w) {
        var s = gc.addProperty("ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(col);
        s.property("ADBE Vector Stroke Width").setValue(w);
        try { s.property("ADBE Vector Stroke Line Cap").setValue(2); } catch (e) {}
        try { s.property("ADBE Vector Stroke Line Join").setValue(2); } catch (e) {}
        return s;
    }
    function rect(name, x0, y0, x1, y1, radius, col, opacity) {
        var l = newShape(name);
        var gc = contents(l);
        var r = gc.addProperty("ADBE Vector Shape - Rect");
        r.property("ADBE Vector Rect Size").setValue([x1 - x0, y1 - y0]);
        r.property("ADBE Vector Rect Position").setValue([(x0 + x1) / 2, (y0 + y1) / 2]);
        r.property("ADBE Vector Rect Roundness").setValue(radius);
        addFill(gc, col);
        if (opacity !== undefined) l.property("ADBE Transform Group").property("ADBE Opacity").setValue(opacity);
        return l;
    }
    function ellipse(name, cx, cy, r, fillCol, strokeCol, strokeW) {
        var l = newShape(name);
        var gc = contents(l);
        var e = gc.addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([r * 2, r * 2]);
        e.property("ADBE Vector Ellipse Position").setValue([cx, cy]);
        if (strokeCol) addStroke(gc, strokeCol, strokeW);
        if (fillCol) addFill(gc, fillCol);
        return l;
    }
    function polyline(gc, pts) {
        var p = gc.addProperty("ADBE Vector Shape - Group");
        var s = new Shape();
        s.vertices = pts;
        s.inTangents = []; s.outTangents = [];
        for (var i = 0; i < pts.length; i++) { s.inTangents.push([0, 0]); s.outTangents.push([0, 0]); }
        s.closed = false;
        p.property("ADBE Vector Shape").setValue(s);
    }
    function text(name, str, x, centerY, fontName, size, col) {
        var t = comp.layers.addText(str);
        t.name = name;
        var prop = t.property("ADBE Text Properties").property("ADBE Text Document");
        var td = prop.value;
        td.resetCharStyle();
        td.fontSize = size;
        td.applyFill = true;
        td.applyStroke = false;
        td.fillColor = col;
        td.justification = ParagraphJustification.LEFT_JUSTIFY;
        try { td.font = fontName; } catch (e) {}
        prop.setValue(td);
        // left-justified point text: Position = left edge on the baseline
        t.property("ADBE Transform Group").property("ADBE Position").setValue([x, centerY + size * 0.35]);
        return t;
    }

    var layers = {};

    // ----- BACKGROUND -----
    step("Background", function () {
        comp.layers.addSolid(rgb(248, 228, 224), "Background", W, H, 1, DUR);
    });

    // ----- CARD -----
    step("Card Shadow", function () {
        var l = rect("Card Shadow", 400, 253, 926, 1022, 70, rgb(170, 90, 80), 45);
        var fx = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        fx.property("ADBE Gaussian Blur 2-0001").setValue(70);
    });
    step("Card", function () { rect("Card", 380, 198, 946, 992, 72, rgb(255, 255, 255)); });

    // ----- PHOTO -----
    step("Photo", function () {
        var item = app.project.importFile(new ImportOptions(photoFile));
        item.parentFolder = assetsFolder();
        var l = comp.layers.add(item);
        l.name = "Photo";
        l.property("ADBE Transform Group").property("ADBE Position").setValue([663.5, 528.5]);
    });

    // ----- RATING PILL -----
    step("Rating Pill", function () { rect("Rating Pill", 776, 253, 894, 305, 26, rgb(120, 62, 52), 45); });
    step("Star", function () {
        var l = newShape("Star");
        var gc = contents(l);
        var s = gc.addProperty("ADBE Vector Shape - Star");
        s.property("ADBE Vector Star Type").setValue(1);
        s.property("ADBE Vector Star Points").setValue(5);
        s.property("ADBE Vector Star Position").setValue([811, 281]);
        s.property("ADBE Vector Star Outer Radius").setValue(14);
        s.property("ADBE Vector Star Inner Radius").setValue(6);
        addFill(gc, rgb(255, 255, 255));
    });
    step("Rating Text", function () { text("Rating Text", "4.2", 837, 280, "Poppins-Medium", 24, rgb(255, 255, 255)); });

    // ----- AVATAR -----
    step("Avatar", function () {
        var item = app.project.importFile(new ImportOptions(avatarFile));
        item.parentFolder = assetsFolder();
        var l = comp.layers.add(item);
        l.name = "Avatar";
        l.property("ADBE Transform Group").property("ADBE Position").setValue([450, 908]);
        var sc = 64 / item.width * 100;
        l.property("ADBE Transform Group").property("ADBE Scale").setValue([sc, sc]);
    });
    step("Avatar Ring", function () { ellipse("Avatar Ring", 450, 908, 33.5, null, rgb(190, 175, 210), 3); });
    step("Online Dot Border", function () { ellipse("Online Dot Border", 473, 930, 10, rgb(255, 255, 255)); });
    step("Online Dot", function () { ellipse("Online Dot", 473, 930, 7.5, rgb(34, 197, 94)); });

    // ----- NAME / TIME -----
    step("Username", function () { text("Username", "@allura", 498, 898, "Poppins-Bold", 23, rgb(34, 34, 34)); });
    step("Verified Badge", function () {
        var l = newShape("Verified Badge");
        var gc = contents(l);
        var s = gc.addProperty("ADBE Vector Shape - Star");
        s.property("ADBE Vector Star Type").setValue(1);
        s.property("ADBE Vector Star Points").setValue(10);
        s.property("ADBE Vector Star Position").setValue([614, 898]);
        s.property("ADBE Vector Star Outer Radius").setValue(13);
        s.property("ADBE Vector Star Inner Radius").setValue(10.5);
        try { s.property("ADBE Vector Star Outer Roundess").setValue(100); } catch (e) {}
        try { s.property("ADBE Vector Star Inner Roundess").setValue(100); } catch (e) {}
        addFill(gc, rgb(132, 196, 92));
    });
    step("Verified Check", function () {
        var l = newShape("Verified Check");
        var gc = contents(l);
        polyline(gc, [[607, 898], [612, 903], [622, 892]]);
        addStroke(gc, rgb(255, 255, 255), 3);
    });
    step("Time Text", function () { text("Time Text", "12h ago", 498, 928, "Poppins-Regular", 19, rgb(150, 150, 150)); });

    // ----- BUTTON -----
    step("Connect Button", function () { rect("Connect Button", 711, 871, 912, 945, 18, rgb(34, 34, 34)); });
    step("Connect Text", function () { text("Connect Text", "Connect", 751, 908, "Poppins-Medium", 22, rgb(255, 255, 255)); });
    step("Arrow", function () {
        var l = newShape("Arrow");
        var gc = contents(l);
        polyline(gc, [[856, 908], [873, 908]]);
        polyline(gc, [[866, 899], [874, 908], [866, 917]]);
        addStroke(gc, rgb(255, 255, 255), 2.4);
    });

    // ----- REFERENCE OVERLAY (optional accuracy aid) -----
    // If assets/reference.png exists it is added as the TOP layer: a locked guide layer, hidden
    // and at 50% opacity. Toggle its eye icon to compare against the original pixel-for-pixel.
    // Delete this layer when done (guide layers do not render).
    step("Reference Overlay", function () {
        var refFile = new File(photoFile.parent.fsName + "/reference.png");
        if (!refFile.exists) return;
        var item = app.project.importFile(new ImportOptions(refFile));
        item.parentFolder = assetsFolder();
        var l = comp.layers.add(item);
        l.name = "REFERENCE (delete when done)";
        l.property("ADBE Transform Group").property("ADBE Position").setValue([W / 2, H / 2]);
        l.property("ADBE Transform Group").property("ADBE Opacity").setValue(50);
        l.guideLayer = true;
        l.enabled = false;
        l.locked = true;
    });

    app.endUndoGroup();


    if (errors.length) alert("Finished with problems:\n\n" + errors.join("\n"));
    else alert("Profile Card added to the open project (not saved - press Ctrl/Cmd+S when happy).\nEvery text and shape is a native editable layer.");
})();
