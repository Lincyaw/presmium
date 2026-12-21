---
"@lincyaw/addon-motion": patch
"@lincyaw/skills": patch
---

Support synchronous LaTeX formula rendering and term-level animation inside motion scenes: add `ctx.math(tex, options)`, `renderMath` and `matchMathTerms` (backed by KaTeX with `\htmlClass` and `\htmlData` enabled and automatic KaTeX font readiness before build-time box measurements) to `@lincyaw/addon-motion/scene`, add a reusable `gsap` `math-morph` derivation example to the `presmium-animate` gallery, and update the animation skill documentation.
