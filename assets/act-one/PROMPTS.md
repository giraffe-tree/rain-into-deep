# Act One image prompts

## `protagonist-back-asleep-chroma.png`

- Mode: built-in image generation/editing
- Reference: the supplied character turnaround sheet
- Use case: `background-extraction`

Final prompt summary:

> Preserve the exact blue-haired schoolgirl, headphones, school sweater, white collar, palette, and hand-drawn outline style from the reference. Show her strictly from behind, seated and slumped forward over a classroom desk, facing the blackboard, with her face completely hidden. Isolate one waist-up character on a perfectly flat solid `#00ff00` chroma-key background, with no desk, chair, shadow, text, watermark, or additional panels.

The chroma-key source was converted locally to `protagonist-back-asleep.png` with a soft alpha matte and despill. The foreground desk occlusion is implemented by clipping the character layer at the desktop edge in CSS.
