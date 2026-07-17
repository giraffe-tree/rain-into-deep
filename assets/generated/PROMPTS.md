# GPT 生成素材提示词

生成方式：Codex 内置 `image_gen`。绿幕素材生成后使用 `remove_chroma_key.py` 本地抠图。

## 1. 阴雨远景

```text
Use case: stylized-concept
Asset type: full-bleed website far-background layer, 16:9 landscape
Primary request: a distant rainy countryside under a heavy overcast sky, quiet and poetic
Scene/backdrop: broad low horizon, layered misty hills and a faint tree line, distant rain curtains, no near foreground objects
Style/medium: refined cinematic matte painting with restrained Japanese wabi-sabi atmosphere, subtle paper grain, painterly realism
Composition/framing: very wide eye-level side view, horizon at 55 percent height, designed as the far layer of a 2.5D parallax scene
Lighting/mood: soft diffuse storm daylight, melancholic and calm, low contrast atmospheric perspective
Color palette: charcoal gray, cool blue-gray, fog gray, desaturated moss green, warm paper-white haze
Constraints: no people, no vehicles, no buildings, no readable text, no logos, no watermark; seamless-looking edges; no close grass; preserve generous sky area
```

## 2. 近景原野（洋红绿幕）

```text
Use case: stylized-concept
Asset type: near-foreground meadow layer for a 2.5D website scene, chroma-key cutout
Primary request: a wide strip of windswept wild meadow grasses seen from the side, matching a rainy overcast countryside
Scene/backdrop: perfectly flat solid #ff00ff chroma-key background for background removal
Subject: only dense low meadow silhouettes and individual rain-wet grass stems occupying the lower 45 percent; irregular natural top edge; no ground rectangle
Style/medium: refined painterly illustration with delicate ink-like grass details, matching restrained Japanese wabi-sabi cinematic matte painting
Composition/framing: very wide eye-level side view, grass enters from bottom and spans full width, generous empty chroma background above
Lighting/mood: soft diffuse storm daylight, wet grass, calm wind
Color palette: deep moss, muted sage, charcoal green, pale gray-green highlights; do not use magenta in the subject
Constraints: background must be one uniform #ff00ff color with no shadows, gradients, texture, reflections, floor plane, or lighting variation; crisp separated silhouette; no cast shadow; no text, logo, watermark; no people, animals, vehicles, mountains, or sky
```

## 3. 白描公交、少女与空窗（绿色绿幕）

```text
Use case: stylized-concept
Asset type: foreground bus character layer for a 2.5D website scene, chroma-key cutout
Primary request: a complete side-view vintage city bus drawn as elegant white line art; inside one left-side passenger window sits one quiet long-haired teenage girl in profile; reserve one large middle passenger window as an empty adjustable window
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for background removal
Subject: full bus from bumper to bumper and both wheels, precise closed outer silhouette, pale translucent charcoal body wash with luminous paper-white contour lines; one long-haired girl visible behind a different window; the reserved middle window has a complete white frame but its entire interior is exactly the same flat #00ff00 as the background, with no glass tint, reflections, rain streaks, person, seat, or marks
Style/medium: refined hand-drawn white ink outline, delicate editorial illustration, restrained Japanese wabi-sabi mood; consistent with a rainy cinematic countryside
Composition/framing: orthographic side elevation, eye-level, bus centered, wheels level, generous padding on all sides, no perspective distortion, no crop
Lighting/mood: soft overcast diffuse light, quiet and melancholic
Color palette: paper-white line art, translucent charcoal and cool gray body details; do not use green anywhere in the bus, girl, wheels, or line work
Constraints: background must be one uniform #00ff00 with no shadows, gradients, texture, reflections, floor plane, or lighting variation; crisp edges; no cast/contact shadow; exactly one girl; reserved window must remain entirely green and empty; no text, route number, brand, logo, license plate text, or watermark
```
