# Timing: pace a deck from its settings

How long a scene's state plays is a setting of the document, not something each scene writes. A scene is
authored at its own pace (`data.durations` in its definition, the states' lengths on its timeline); the motion
plugin plays every state into the length the settings give, mapping the timeline proportionally, so no beat is
cut and no scene changes. `presmium-animate` section 6 points here.

For manual decks read [Click-driven slides](clicks.md). One press advances one operation over a single interval, normally 440 ms and at most 500 ms. Keep any notes independent of the click. Check both the effective duration and the source timeline for delayed actions.

## The setting

```json
"metadata": {
  "presmium": { "presmium.motion": { "stateDuration": 440 } }
}
```

`stateDuration` is a number of milliseconds or a duration string (`440`, `"440ms"`). It is a plugin setting,
so it follows the document tree like every `metadata.presmium` entry (`docs/ir.md` 2.1.2): put it in the
workspace's `defaults:` to pace every deck, in a parent document for a group of talks, in one document, or in one
page's `config` for a page that needs a different pace. The nearest value wins.

```yaml
# presmium.workspace.yaml
defaults:
  presmium:
    presmium.motion:
      stateDuration: 440ms
```

| Where the scene plays | Length of a state |
|---|---|
| Slides, presenting by clicks | `stateDuration` when set, otherwise `data.durations` |
| Narrated lecture | the voice of the step that shows it; `stateDuration` (or `data.durations`) when the step has none |
| Reading page and Studio's local preview | `data.durations` |

A value that is not a positive duration is reported by `presmium check` as a warning, and scenes play at
`data.durations`.

## What a scene still owes

The setting can only compress what the timeline holds, so the timeline must hold each state's motion inside
that state:

1. **Keep one operation on a click.** Use the full fraction of its state. For a timed film with several beats, use `T(state, sec)` to map an authored second into
   the state's window (`at(k) / 1000 + sec * durations[k] / NOMINAL[state]`). Never `T(state, sec) + 0.6`: that
   offset is a real second, and it ends up in the next state whenever the state is shorter than its nominal.
   Relative beats keep the state: `const at0 = (sec) => T(state, base + sec)`.
2. **Author `data.durations` long enough for the motion.** A state whose tweens run past its own duration is cut
   at any pace. Set the definition's durations to the scene's nominal pace (the `NOMINAL` it was written
   against) and let `stateDuration` decide the playback.
3. **Do not shorten `data.durations` to speed a deck up.** That cuts tweens whose lengths are seconds; change
   `stateDuration` instead.

Then look at the pages: `run capture/slides` every step of every page. The last step must be the finished picture.
