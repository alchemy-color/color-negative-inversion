// Density balance for colour negative inversion.
//
// by Aaron Buchler, 2023
// https://github.com/abpy/color-neg-resources
// updated by Paulo Cunha Martins
// https://github.com/alchemy-color/color-negative-inversion
//
// Before running, set the foreground and background colours to two neutral
// areas of the photographed scene that differ clearly in brightness:
//   - ALT+click a neutral, BRIGHT part of the negative (sets the background)
//   - click a neutral, DARK part of the negative (sets the foreground)
// The result is the same whichever way round the two are picked.
//
// The script adds a "Density Balance" group with two Exposure layers that
// match the red and blue channel densities to the green channel. Running it
// again replaces the previous group. The whole run is a single history step.

// Smallest usable channel value (0-255 scale). Zero has infinite density.
var MIN_CHANNEL_VALUE = 0.0001;
// Smallest usable density difference between the two picked neutrals.
var MIN_DENSITY_DIFFERENCE = 0.01;

function log10(val) { return Math.log(val) / Math.LN10; }
function log2(val)  { return Math.log(val) / Math.LN2; }

function isFiniteNumber(val) {
    return typeof val === "number" && !isNaN(val) && isFinite(val);
}

// Add an Exposure adjustment layer and return it.
function addExposureLayer(e, o, g) {
    var idMk = charIDToTypeID( "Mk  " );
    var desc84 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
    var ref18 = new ActionReference();
    var idAdjL = charIDToTypeID( "AdjL" );
    ref18.putClass( idAdjL );
    desc84.putReference( idnull, ref18 );
    var idUsng = charIDToTypeID( "Usng" );
    var desc85 = new ActionDescriptor();
    var idType = charIDToTypeID( "Type" );
    var desc86 = new ActionDescriptor();
    var idpresetKind = stringIDToTypeID( "presetKind" );
    var idpresetKindType = stringIDToTypeID( "presetKindType" );
    var idpresetKindDefault = stringIDToTypeID( "presetKindDefault" );
    desc86.putEnumerated( idpresetKind, idpresetKindType, idpresetKindDefault );
    var idExps = charIDToTypeID( "Exps" );
    desc86.putDouble( idExps, e );
    var idOfst = charIDToTypeID( "Ofst" );
    desc86.putDouble( idOfst, o );
    var idgammaCorrection = stringIDToTypeID( "gammaCorrection" );
    desc86.putDouble( idgammaCorrection, g );
    desc85.putObject( idType, idExps, desc86 );
    desc84.putObject( idUsng, idAdjL, desc85 );
    executeAction( idMk, desc84, DialogModes.NO );

    return app.activeDocument.activeLayer;
}

// Restrict the active layer's blending to the given channels.
function setChannelRestrictions(r, g, b) {
    var idsetd = charIDToTypeID( "setd" );
    var desc75 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
    var ref15 = new ActionReference();
    var idLyr = charIDToTypeID( "Lyr " );
    var idOrdn = charIDToTypeID( "Ordn" );
    var idTrgt = charIDToTypeID( "Trgt" );
    ref15.putEnumerated( idLyr, idOrdn, idTrgt );
    desc75.putReference( idnull, ref15 );
    var idT = charIDToTypeID( "T   " );
    var desc76 = new ActionDescriptor();
    var idchannelRestrictions = stringIDToTypeID( "channelRestrictions" );
    var list6 = new ActionList();
    var idChnl = charIDToTypeID( "Chnl" );

    if (r) { list6.putEnumerated( idChnl, charIDToTypeID( "Rd  " ) ); }
    if (g) { list6.putEnumerated( idChnl, charIDToTypeID( "Grn " ) ); }
    if (b) { list6.putEnumerated( idChnl, charIDToTypeID( "Bl  " ) ); }

    desc76.putList( idchannelRestrictions, list6 );
    desc75.putObject( idT, idLyr, desc76 );
    executeAction( idsetd, desc75, DialogModes.NO );
}

// Delete the layer's mask, if it has one.
function deleteLayerMask(layer) {
    try {
        app.activeDocument.activeLayer = layer;
        var idDlt = charIDToTypeID( "Dlt " );
        var desc = new ActionDescriptor();
        var idnull = charIDToTypeID( "null" );
        var ref = new ActionReference();
        var idChnl = charIDToTypeID( "Chnl" );
        var idMsk = charIDToTypeID( "Msk " );
        ref.putEnumerated( idChnl, idChnl, idMsk );
        desc.putReference( idnull, ref );
        executeAction( idDlt, desc, DialogModes.NO );
    } catch (e) {
        // No mask to delete.
    }
}

// Replace any existing group of this name with a new one just above the
// bottom layer.
function createGroupAboveLowestLayer(groupName) {
    var doc = app.activeDocument;
    try {
        doc.layerSets.getByName(groupName).remove();
    } catch (e) {
        // No existing group.
    }

    var group = doc.layerSets.add();
    group.name = groupName;
    var lowestLayer = doc.layers[doc.layers.length - 1];
    group.move(lowestLayer, ElementPlacement.PLACEBEFORE);
    return group;
}

// Convert a SolidColor into red, green and blue densities.
// Returns null if any channel is too close to zero.
function colorToDensities(color) {
    var rgb = color.rgb;
    var values = [rgb.red, rgb.green, rgb.blue];
    var densities = [];
    for (var i = 0; i < 3; i++) {
        if (!(values[i] > MIN_CHANNEL_VALUE)) {
            return null;
        }
        densities.push(log10(255 / values[i]));
    }
    return densities;
}

// Work out the exposure and gamma for the red and blue layers.
// Returns { ok: true, red: {...}, blue: {...} } or { ok: false, message }.
function computeBalance(fg, bg) {
    var channelNames = ["red", "green", "blue"];
    var d1 = colorToDensities(fg);
    var d2 = colorToDensities(bg);

    if (d1 === null || d2 === null) {
        return { ok: false, message:
            "One of the picked colours has a channel at 0, which has no usable density.\n\n" +
            "Pick neutrals inside the negative's usable range, away from clipped areas." };
    }

    var diff = [];
    for (var i = 0; i < 3; i++) {
        diff.push(d2[i] - d1[i]);
        if (Math.abs(diff[i]) < MIN_DENSITY_DIFFERENCE) {
            return { ok: false, message:
                "The foreground and background colours have almost the same " +
                channelNames[i] + " value.\n\n" +
                "Pick two neutrals that differ clearly in brightness: one bright and one dark part of the negative." };
        }
    }

    if ((diff[0] > 0) !== (diff[1] > 0) || (diff[2] > 0) !== (diff[1] > 0)) {
        return { ok: false, message:
            "The two picked colours don't agree on which one is denser in every channel.\n\n" +
            "This usually means one of them isn't neutral in the original scene. Pick different neutrals." };
    }

    // Slopes of each channel relative to green (green is 1.0).
    var rs = diff[1] / diff[0];
    var bs = diff[1] / diff[2];

    // Density offsets that line each channel up with green. Same as the
    // original (gd - rd) / rs, with rd = r1 * rs and gd = g1.
    var ra = d1[1] / rs - d1[0];
    var ba = d1[1] / bs - d1[2];

    var rm = 1 / Math.pow(10, ra);
    var bm = 1 / Math.pow(10, ba);

    var result = {
        ok: true,
        red:  { exposure: log2(rm), gamma: 1 / rs },
        blue: { exposure: log2(bm), gamma: 1 / bs }
    };

    if (!isFiniteNumber(result.red.exposure) || !isFiniteNumber(result.red.gamma) ||
        !isFiniteNumber(result.blue.exposure) || !isFiniteNumber(result.blue.gamma)) {
        return { ok: false, message:
            "The picked colours produced invalid values. Pick different neutrals." };
    }
    return result;
}

function main() {
    var balance = computeBalance(app.foregroundColor, app.backgroundColor);
    if (!balance.ok) {
        alert(balance.message, "Density Balance");
        return;
    }

    var group = createGroupAboveLowestLayer("Density Balance");

    var redLayer = addExposureLayer(balance.red.exposure, 0.0, balance.red.gamma);
    setChannelRestrictions(true, false, false);
    redLayer.name = "Density Balance Red";
    redLayer.move(group, ElementPlacement.INSIDE);
    deleteLayerMask(redLayer);

    var blueLayer = addExposureLayer(balance.blue.exposure, 0.0, balance.blue.gamma);
    setChannelRestrictions(false, false, true);
    blueLayer.name = "Density Balance Blue";
    blueLayer.move(group, ElementPlacement.INSIDE);
    deleteLayerMask(blueLayer);

    // Select the top layer so the group stays collapsed.
    app.activeDocument.activeLayer = app.activeDocument.layers[0];
}

function checkDocument() {
    if (app.documents.length === 0) {
        alert("Open the negative first.", "Density Balance");
        return false;
    }
    var doc = app.activeDocument;
    if (doc.mode != DocumentMode.RGB) {
        alert("The document must be in RGB mode.", "Density Balance");
        return false;
    }
    if (doc.bitsPerChannel != BitsPerChannelType.THIRTYTWO) {
        return confirm(
            "This document isn't 32-bit. The density balance is meant to run after the " +
            "\"1. Convert to REC.2020 32 bit\" action.\n\nContinue anyway?",
            false, "Density Balance");
    }
    return true;
}

if (checkDocument()) {
    try {
        app.activeDocument.suspendHistory("Density Balance", "main()");
    } catch (e) {
        alert("Density Balance failed: " + e.message, "Density Balance");
    }
}
