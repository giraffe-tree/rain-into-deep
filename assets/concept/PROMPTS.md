# 2.5D Parallax Concept Prompts

All assets were generated with the built-in `image_gen` workflow. The building and character assets were generated on a flat `#00ff00` chroma-key background, then processed into transparent PNG files.

## Far background

```text
Use case: stylized-concept
Asset type: distant parallax background layer for a 2.5D side-scrolling game
Primary request: Create only the far-distance environment of a modern urban district at dusk, suitable as the slowest-moving parallax layer.
Scene/backdrop: expansive dusk sky, faint hazy mountain silhouettes at the horizon, and a distant modern city skyline softened by atmospheric perspective.
Subject: no foreground subject; only sky, far skyline, and misty distant mountains.
Style/medium: stylized painterly semi-realistic game concept art, cohesive shapes, restrained detail.
Composition/framing: very wide panoramic horizontal composition with a stable level horizon; skyline kept relatively low so the sky occupies most of the frame; calm side-on view; visual rhythm and colors at the extreme left and right should transition naturally so the image can be extended or adapted into a looping parallax strip; no dramatic focal point near either edge.
Lighting/mood: warm natural dusk light, gentle peach and amber near the horizon shifting to muted blue-violet above, calm atmospheric haze.
Color palette: muted dusty blue, blue-gray, soft mauve, restrained warm amber; low contrast and low saturation.
Materials/textures: subtle painterly cloud and haze texture, distant geometry intentionally simplified.
Constraints: far background layer only; low contrast, low detail, light aerial perspective; clean stable horizon; broad readable silhouettes; suitable behind a sharper building layer and character layer.
Avoid: any near or midground buildings, streets, sidewalks, trees, poles, vehicles, people, characters, foreground silhouettes, framing elements, text, logo, UI, border, watermark, high contrast, sharp detail, dramatic sun disk, lens flare.
```

## Building layer

```text
Use case: stylized-concept
Asset type: foreground/near-building parallax layer for a horizontal 2.5D side-scrolling game
Primary request: Create one production-ready, horizontally extendable row of modern urban street buildings, designed as a clean standalone cutout asset.
Scene/backdrop: A perfectly flat, completely uniform solid #00ff00 chroma-key background for background removal. It must fill every pixel outside the buildings.
Subject: A continuous row of several contemporary city building facades, mixing small storefront-like lower floors and residential upper floors. No readable signs, no letters, no numbers, no logos. Consistent architectural scale and a coherent street-block rhythm. The complete building mass must be fully visible and not cropped at the top, left, right, or bottom.
Style/medium: stylized painterly semi-realistic 2.5D game concept art; clean shapes, tasteful hand-painted surface detail, crisp readable silhouettes, modern city block.
Composition/framing: extra-wide horizontal strip; strict side elevation with only a very slight isometric thickness on facade edges; consistent vanishing treatment; buildings aligned along one baseline; generous green padding around all four sides; suitable for seamless-looking horizontal repetition or extension; no people, vehicles, plants, street props, separate ground plane, sky, or distant scenery.
Lighting/mood: warm natural dusk light painted onto the architecture itself, restrained and consistent; no cast shadow or contact shadow outside the architecture.
Color palette: warm off-white, sandstone, muted terracotta, charcoal, warm gray, amber window light, and subdued blue accents. Do not use bright green, lime, neon green, or #00ff00 anywhere in the buildings.
Materials/textures: subtle concrete, plaster, brick, metal frames, and glass; keep edges crisp enough for game compositing.
Constraints: The chroma-key background must be exactly one uniform color with no shadows, gradients, texture, reflections, floor plane, ground, atmospheric haze, lighting variation, or vignette. Keep the opaque building row fully separated from the background with crisp edges and generous padding. No cast shadow, no contact shadow, no reflection, no soft translucent effects. Architectural silhouette must be continuous and practical as a foreground parallax layer.
Avoid: text, signage lettering, logos, watermarks, borders, UI, characters, vehicles, greenery, green-painted surfaces, crops, perspective street depth, dramatic camera angle, isolated floating props.
```

## Character layer

```text
Use case: stylized-concept
Asset type: 2.5D side-scrolling game character concept and production cutout source
Primary request: one original gender-neutral adult game character in casual modern urban clothing, shown in a full-body strict side profile facing right, standing in a subtle ready-to-walk pose suitable for horizontal movement.
Scene/backdrop: perfectly flat, solid, uniform #00ff00 chroma-key background for background removal.
Subject: exactly one adult character; casual contemporary city outfit with layered jacket, neutral trousers, practical sneakers, and a small understated cross-body pouch; all hands, fingers, legs, and both feet have clear readable silhouettes; natural proportions; calm neutral expression; no props.
Style/medium: stylized painterly semi-realistic 2.5D side-scrolling game concept art, cohesive with a modern city district at dusk.
Composition/framing: centered single character, full body fully visible from head to soles, strict right-facing side view, no cropping, no occlusion, generous even green padding on every side.
Lighting/mood: gentle warm dusk-like natural light painted only on the character, clean readable forms.
Color palette: muted warm charcoal, cream, rust, denim blue, and tan; absolutely no green, lime, chartreuse, or green-tinted colors anywhere on the body, hair, skin, clothes, footwear, or accessories.
Constraints: the background must be exactly one uniform #00ff00 color with no shadows, gradients, texture, reflections, floor plane, horizon, lighting variation, or environmental elements; no cast shadow, no contact shadow, no reflection; crisp clean subject edges; exactly one character; original design; no text, no logo, no watermark.
Avoid: front view, three-quarter view, rear view, multiple characters, cropped head or feet, hidden hands, hidden feet, crossed limbs, flowing translucent fabric, wispy hair, motion blur, green clothing, green eyes, green edge lighting, scenery, ground, props.
```
