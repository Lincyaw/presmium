# Steps, narration and playback time

For manual slides use [one action per click](clicks.md) and [stateDuration](timing.md). The speaker chooses how long to hold. The voice synchronization rules below apply to narrated playback.

The teaching document has stable sections, steps and narration entities. `sectionOrder` and each section's `stepOrder` define the default presentation order. A step's visuals identify complete component/content states; `narrationIds` define its spoken material. Optional inherited states are resolved at compilation so any step can be selected directly.

Put narration text, pronunciation substitutions and cue nodes in `narrations`. Cue targets identify stable blocks and optional public component elements; parameters are structured. Subtitle text, spoken text and alignments derive from the same content. Do not maintain an independent Markdown script mirror.

`production.defaults`, section overrides and step overrides decide whether narration starts with or after the animation, minimum holds, trailing pauses and voice source. Cue delay belongs to `production.cueTimings`. Recording or media clips reference an asset, source range and step attachment. Runtime playback start times and durations are derived.

**Scene states follow the voice automatically.** A scene definition's `durations` give each state's fallback length on the reading page, on slides stepped by hand without a duration override and in `run capture/slides` frames. During the narrated script (the presentation's lecture, the Video Production preview and the video export), a scene whose TTS starts with its animation fills the actual voice length of the first step that shows it, whether shorter or longer than the fallback. Explicit `production.minimumHoldMs` still holds the final frame, and `trailingPauseMs` still adds its pause; do not duplicate preview `durations` into minimum holds. A step whose narration starts after the animation (`after-animation`), a step without voice, a recording and a page with a continuous next-step cue keep authored animation timing. Other fixed-duration components retain their own minimum.

The scene receives its own clock as `durations`, `at(k)` and `total`, not the physical voice milliseconds: each state's build budget is at least its authored duration and extends for a longer voice. The viewer maps physical time into that state's scene clock independently. A shorter voice therefore speeds the whole state up, including fixed-length tweens, without cutting its rest frame or shifting the next state's boundary. Use these scene-clock values consistently; do not independently measure wall time or retime them after synthesis.

So place every beat inside a state at a fraction of that state, `at(k) + f * durations[k]` (GSAP seconds: divide by 1000), with f where its key word falls in the sentence; keep fixed-length moves (an entrance, a draw) anchored to such a beat. Never place a beat at a fixed time or retype a state's length: the beat then lands with its words whatever the voice's length, and `durations` need no rewriting after a voiceover. Set `durations` to the pace the state should have without a voice. `run capture/slides` with `at` draws the authored timeline; check the voiced timing in the exported video's frames.

A step without narration is valid. Playback must preserve any authored minimum hold and animation state. A cue that advances a step or triggers a component action must be revalidated against the current definition; stale targets must be diagnosed, not silently rebound by index.

`clock(at, durations)` in `gallery/lengths/scenes/kit/fx/time.ts` gives `T(k, f)`, the time `f` of the way through state k, for placing those beats. A seek renders every tween at its time and skips callbacks, so the picture must come from tweens and `set` alone (`libraries.md`, GSAP).

Inspect `gallery/timeline/index.pmd` and its `scenes/` code for actual retained animation cases. Verify forward, backward and arbitrary jumps and stop any audition before formal playback. Synthesis is an explicit action using an actual provider; a preview must not silently generate paid audio.
