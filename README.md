# Color Negative Inversion

#### Process based on the work by Aaron Buchler https://github.com/abpy/color-neg-resources.

The following process provides a well-informed, accurate, and flexible method for converting negative images to positive in Photoshop. Aaron Buchler's semi-automated method for converting negatives in 32-bit serves as the foundation for this approach, which simplifies and streamlines the original workflow.

![DSC07009-2](https://github.com/user-attachments/assets/09767f74-add3-44b5-aac4-98f1294d7668)
Kodak Gold 200 negative shot with a Canon EOS50e and Canon EF 100 mm f/2.8. Negative illuminated with an iPad screen, photographed with a Sony A7IV, processed with the method described below.

more at www.alchemycolor.com

contact: info@alchemycolor.com

## Quick start
1. Install the Camera Raw preset and, if needed, the Rec. 2020 profile ([Prerequisites](#1-prerequisites)).
2. In Camera Raw, white balance the raw scan, apply the “🜃 Adobe Standard to Linear” preset and open it in Photoshop as a 16-bit Rec. 2020 TIFF ([Preparing the negative](#2-preparing-the-negative-in-adobe-camera-raw)).
3. Load the “🜃 Color Negative Inversion” actions, run action 1, pick two neutrals with the eyedropper and run action 2 ([Reversing the negative](#3-reversing-the-negative)).
4. Run action 3.1 to finish in Photoshop, or 3.2 to finish in Lightroom.
5. Optionally, run action 5 to turn your edit into a Camera Raw profile you can reuse across the roll ([Creating an XMP profile](#5-creating-an-xmp-profile)).

## What's in this repo

### 1. pre-requisites
file|what it is
-|-
🜃 Adobe Standard to Linear.xmp|Camera Raw preset. Sets a tone curve that undoes the default contrast curve of the Adobe Standard profile, so the scan stays linear. Install it as described below.
Rec. 2020.icc|Rec. 2020 colour profile, for systems that don't already have one.
🜃 Adobe Standard to Linear.cube|33-point 3D LUT with a similar linearising curve, made with lutCreator.js. The actions and templates don't use it.

### 2. inverting the negative
file|what it is
-|-
photoshop actions/🜃 Color Negative Inversion.atn|The Photoshop action set that runs the whole workflow (actions 1 to 5). Load it from the Actions panel menu.
density balance script/density balance.js|Photoshop script run by action 2. Reads the two neutrals you picked as foreground and background colours and adds a “Density Balance” group that lines up the red and blue channels with green. Warns you instead of failing if the picks can't be used.
negative reversal template/1. Negative inversion and edit in PS_REC.2020.tif|Layered template opened by action 3.1. Holds the inversion layers plus the editing layers (Exposure/Contrast, Print Paper Contrast, Levels, White Balance and others).
negative reversal template/2. Negative inversion in PS_edit in Lr_REC.2020.tif|Layered template opened by action 3.2. Holds only the inversion layers, for finishing in Lightroom.
inversion luts/density.cube|1D LUT, linear to density (log10 of 1/x). Embedded in the templates' “Linear (negative) > Density” layer.
inversion luts/inverse_01.cube|1D LUT, reciprocal that turns the linear negative into a linear positive. Embedded in the templates' “Linear (negative) > Linear (positive)” layers.
inversion luts/inv_density.cube|1D LUT, density back to linear (10^-x) over a 0–4 density range. Not used by the templates; kept for building your own layer stack.
inversion luts/10^x.01_4.cube|1D LUT, 10^x scaled to an output of 0.01–100 over a 0–4 input range. Not used by the templates; kept for building your own layer stack.
print paper LUTs/1–4. paper_a_*.cube|1D LUTs based on the Kodak Endura paper curve, for the “Print Paper Contrast” layer. Each one treats blacks and whites differently; see [Paper contrast LUTs](#paper-contrast-luts).
colorchecker reference color values/ColorChecker Classic_Lab.tif|Reference Lab values of the 24-patch ColorChecker Classic, for checking colour against a chart shot on the same roll.
colorchecker reference color values/ColorChecker SG_Lab.tif|Reference Lab values of the 140-patch ColorChecker SG.

The LUTs inside the templates are embedded, so you only need the separate .cube files to swap a LUT or build your own setup.

### 3. extraction
file|what it is
-|-
Neutral_64.png|Empty (identity) 512 × 512 HALD image. Action 5 applies your edit to it so the edit can be saved as a LUT.
HALD to cube converter.html|Offline page that converts the edited HALD PNG into a .cube 3D LUT. Open it in any browser; nothing is uploaded.
Create .XMP profile.png|Screenshot of Camera Raw's Create Profile dialog with the settings to use.
lutCreator.js - Create Luts.webloc|Link to the lutCreator.js website, an online alternative to the converter page.

## 1. Prerequisites

### Installing presets and profiles
Install the XMP preset. This preset reverses the effect of the default tone curve of the Adobe Standard profile. This is a fundamental part of the conversion.

Copy "🜃 Adobe Standard to Linear.xmp" to:
* Mac: Users/[username]/Library/Application Support/Adobe/CameraRaw/Settings/
* Windows: C:\Users\[username]\AppData\Roaming\Adobe\CameraRaw\Settings

If by any chance you don't have the REC.2020 profile installed in your system.

Copy "Rec. 2020.icc" to:
* Mac: /Library/Application Support/Adobe/Color/Profiles
* Windows: C:\Windows\System32\spool\drivers\color

## 2. Preparing the negative in Adobe Camera Raw
* Load a RAW file. While experimenting with JPEG or TIFF scans is possible, the results will generally be inferior.
* For DSLR scans
  * White balance to a known dark neutral area of the photographed scene, a deep shadow for example. A dark photographed color will appear brighter in the negative, hence, look for a bright area in the negative. Don't use the burned film tip and transparent film base as these sit outside the usable dynamic range of the film.
  * Don't white balance JPEG or TIFF images.
  * Set the profile to Adobe Standard, then load the “🜃 Adobe Standard to Linear” preset. The preset only sets a curve that modifies the default tone curve of Adobe Standard to linear; it doesn't change the profile.
  * Set color noise reduction to 0 to preserve the natural film grain.
  * Open or export as TIFF 16 bit in REC. 2020 color space.
 
* For DNG images originated from scanner software such as Vuescan.
  * You will probably see the DNG profile set to "Embedded".
  * Don't white balance the raw scan as the embedded DNG profile most likely is empty, thus resulting in inadequate color when setting large white balance swings such as the ones originating from the film base. Density balance will take care of this further down the line.
  * Load the “🜃 Adobe Standard to Linear” preset. Keep the embedded profile, as Adobe Standard most likely isn't supported for Vuescan DNGs. Experiment with whether or not the custom curve that transforms Adobe Standard to linear results in better inversions.

### NOTES
* A fundamental initial step in this whole process is preserving the linearity of the reproduction of the negative. The curve loaded by the provided preset draws the reverse shape of the tone curve of the Adobe Standard DNG profile.
* Adobe Standard as a base DNG profile is used in this method for the sake of compatibility as the vast majority of digital cameras are supported.

## 3. Reversing the negative
*	Run the “🜃 1. Convert to REC.2020 32 bit” action. This will convert the image to 32-bit and the color space to REC.2020 if it hasn’t already been converted.
* Use the eyedropper tool to select background and foreground colors. Whenever possible, choose neutral areas within the photographed scene. A color checker image illuminated under a known light source is highly beneficial at this step, as it ensures accurate and consistent color balance for other photos in the roll. Minor white point variations can be adjusted in another layer.
* Pick dark neutral: ALT+click on a neutral, bright part of the negative.
* Pick bright neutral: Click on a neutral, dark part of the negative.
* Run the "🜃 2. Run density balance script" action. This action prompts you to load the `density balance.js` script. File>Scripts>Browse>`density balance.js`. You can add an extra step that records the loading of the script from your local storage.
  * The script runs as a single history step, so one Undo removes it. Running it again replaces the previous “Density Balance” group.
  * If a pick can't be used (a channel at 0, two neutrals with almost the same brightness, or neutrals that disagree between channels), the script explains why and changes nothing. Pick again and rerun it.
  * Tip: to avoid browsing for the script each time, copy `density balance.js` into Photoshop's `Presets/Scripts` folder and restart Photoshop. It then appears under File > Scripts, and an action step that records that menu item works on any computer.
* It's worth experimenting with different neutral points, especially from other photographs in the same roll. Load other images as a background layer and repeat these steps if you encounter dramatic shifts in white balance. Create a contact sheet to experiment with more than one photograph at once.
* At this point you will have two options to reverse the negative.


### Inversion method #1 - Inverting and developing in Photoshop
  * Run the "🜃 3.1. Negative inversion + edit in PS" action.

1. Adjust the exposure and gamma sliders on the “Exposure/Contrast” layer to extract the full dynamic range of the negative. For very contrasted or dense negatives, start by moving the gamma correction slider to the left to reduce contrast, then lower the exposure. You can preserve some faded blacks at this point. The black point can be restored with the Levels layer upstream.
2. Over and under-exposed parts of the negative fall outside its useful dynamic range. While it may be tempting to recover every bit of information, it is often better to clip these areas to pure black or white. Photoshop doesn't have a histogram in 32 bit mode.
3. If desired, modify the LUT in the “Print Paper Contrast” layer using the provided paper contrast LUTs to achieve lifted blacks, compressed whites, or a combination of both.
4. Set the black and white points on the “Levels” layer. The layer opacity is set to 25% by default to provide a broader operational range.
5. Adjust white balance on the “White Balance” layer using the gray point sampling tool. The layer opacity is set to 50% by default, but you can increase it for a stronger effect.
6. Adjust any other layers as needed.


### Inversion method #2 - Editing in Lightroom
  * Run the "🜃 3.2. Negative inversion in PS, edit in Lr" action.

1. A flat image can also be saved for further editing in Lightroom. Deactivate every layer above "Linear (negative) > Linear (positive)", save the image. Keep the "Negative Reversal" group active as it contains a necessary LUT.
2. Open the image in Lightroom and edit to taste.
3. This method allows for the usage of every Lightroom tool instead of Photoshop layers.
4. Note that white balance editing in Lightroom won't be near as efficient as the 32 bit edits in Photoshop.


### NOTES
* If you encounter a message about profile mismatching, select "Use the embedded profile (instead of the working space)"

<img width="420" alt="Screenshot 2024-09-25 at 16 57 09" src="https://github.com/user-attachments/assets/c3fc269f-9711-44bb-a368-da2da82a8420">

* This is related to the color management policies in Color Settings. 

<img width="906" alt="Screenshot 2024-09-25 at 16 48 02" src="https://github.com/user-attachments/assets/5d72c181-66b8-4e34-be71-94cf48d786fa">

* To prevent the profile mismatch message, untick "Profile mismatches: Ask When Opening"

<img width="419" alt="Screenshot 2024-09-25 at 16 50 07" src="https://github.com/user-attachments/assets/ec8827f0-cc45-4497-a828-aec9a15a94f3">

* At this point you should see these layers loaded.

<img width="338" alt="Screenshot 2024-10-09 at 16 15 13" src="https://github.com/user-attachments/assets/5629a646-0f73-45a9-a553-4a0f83b23b23">

## Paper contrast LUTs
file|function
-|-
1. paper_a_fogged black and white.cube    |Black levels are raised and white levels are lowered
2. paper_a_0% black_fogged white.cube     |Black levels hit 0% and white levels are lowered
3. paper_a_100% white_fogged blacks.cube  |White levels hit 100% and black levels are raised
4. paper_a_100% black and white.cube      |White levels hit 100% and black levels hit 0% (the template's default)

## 4. EXPORTING FOR WEB
* For web publishing, run the "🜃 4. Convert for web delivery" action. This will flatten the image, convert the bit depth to 8 bit and the color space to sRGB.

## 5. Creating an XMP profile
Creating the negative conversion XMP profile to be applied to TIFF and RAW files.

* Reverse the negative in Photoshop to taste.
* Run the “🜃 5. Create negative reversal LUT REC.2020” action.
* You will be prompted to open the empty HALD file "Neutral_64.png" from the "3. extraction" folder. You can add an extra step that records the loading of the HALD file from your local storage.
* Then you will be prompted to save the file with the embedded LUT as "Negative Reversal LUT.png". Do not overwrite the original "Neutral_64.png" file.
  * If this Save step fails with a "file or folder not found" error, the action is still pointing at the folder it was recorded in. In the Actions panel, turn on the dialog toggle (the box left of the step) for the Save step in action 5, so it asks where to save.
* Convert the resulting PNG file into a .cube 3D LUT: open "HALD to cube converter.html" from the "3. extraction" folder in a browser, drop the PNG on it and click Save .cube. It works offline and keeps 16-bit precision. The online tool https://sirserch.github.io/lut-creator-js/ also works.
* Open the negative tiff in the camera raw dialogue. Switch off HDR if selected by default.
  * ALT/OPTION click the Create new preset button. This opens the Create Profile dialog.
  * Select the .cube file you just saved ("lutCreatorJs.cube" if you used the online tool), space Rec. 2020, Min:100%; Amount:100%; Max:100%.
  * Click OK to save the profile.
* This profile can be loaded on top of any TIFF file of the same scene/roll.
* To apply this profile to RAW files of the same scene/roll.
  * Make sure the raw file is developed with the same settings as the file used to extract the LUT.
  * Load the 🜃 Adobe Standard to Linear preset.
  * Load the recently created profile with the negative reversal LUT.

<div align="center">
<img width="536" alt="Create  XMP profile" src="https://github.com/user-attachments/assets/45d878ef-f2d6-49a1-a1c7-6d12917f3d7c">
</div>

### NOTES
*  The default working RGB color space in Photoshop is sRGB. Color may be slightly altered as the conversion from 32 to 16 bit at certain steps of the process defaults the color space to sRGB, regardless of the original color space of the image. It's recommended that you change the working RGB to REC.2020 in color settings for an accurate LUT extraction.
* When applying the neg>pos profile in raw images, note that every develop panel adjustment happens before the neg>pos LUT. You will see irreconcilable color distortion if changes are made on the develop panel. Contrast and brightness adjustments can be made with curves, inside a Luminance Range mask that covers the whole luminance range. These curves will affect the image after the neg>pos conversion.

## Credits and licence

This repository is released under the [MIT licence](LICENSE).

The density balance maths, the inversion LUTs and the print paper LUTs come from Aaron Buchler's [color-neg-resources](https://github.com/abpy/color-neg-resources), Copyright (c) 2023 Aaron Buchler, also released under the MIT licence. “🜃 Adobe Standard to Linear.cube” was generated with SirSerch's [lutCreator.js](https://github.com/SirSerch/LutCreatorJs).

## Support

If this is useful to you, you can support the work:

<a href="https://www.buymeacoffee.com/alchemycolor"><img src="https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=&slug=alchemycolor&button_colour=FFDD00&font_colour=000000&font_family=Cookie&outline_colour=000000&coffee_colour=ffffff" alt="Buy me a coffee" height="40"></a>
