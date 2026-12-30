# Design References, Skills & Tooling

`@pocroianu/ui` and its consumer applications (`calculator-salariu`, `calculator-pensie`, `eu-salaries-gross-to-net`) synthesize architecture, craft, and motion principles from five upstream projects:

| Reference | Repository | Role in `@pocroianu/ui` | Local Copy |
|---|---|---|---|
| **Taste Skill** | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Editorial art direction, typography pairing, plain language, paired controls & results | [`.agents/skills/taste-skill/SKILL.md`](../.agents/skills/taste-skill/SKILL.md) |
| **Hallmark** | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | Anti-AI-slop Floor (token-only CSS, no `transition: all`, no eyebrows/caps, no card-in-card), Component Playground macrostructure | [`.agents/skills/hallmark/SKILL.md`](../.agents/skills/hallmark/SKILL.md) |
| **Stageshow** | [benjitaylor/skills/stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) | Authored miniature product UI framing, choreography beats, poster-first reduced-motion fallback | [`.agents/skills/stageshow/SKILL.md`](../.agents/skills/stageshow/SKILL.md) |
| **shadcn/ui** | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | Modular composable primitives, `data-slot` compound subcomponents, `cn()` merging, typed variants & ARIA rigor | Applied across [`src/components/`](../src/components/) |
| **Motion** | [motiondivision/motion](https://github.com/motiondivision/motion) | Spring physics (`useSpring`, `layoutId` shared indicators, `AnimatePresence`, `MotionConfig reducedMotion="user"`) | Installed as runtime dependency (`motion`) |

## Using These Skills in Consumer Repos

Every skill saved under `.agents/skills/` is plain Markdown (no nested `package.json` files or demo binary assets) so it stays lightweight and generates zero Dependabot noise:

- [Install the library](../README.md#install) and [choose components](../README.md#components) for calculators and data tools.
- **`.agents/skills/hallmark/SKILL.md`** — Anti-slop floor and component playground rules.
- **`.agents/skills/taste-skill/SKILL.md`** — Art direction, copy clarity, and interaction craft.
- **`.agents/skills/stageshow/SKILL.md`** — Interactive hero/product showcase choreography.

> Upstream `LICENSE` and `NOTICE.md` files are preserved alongside each saved skill directory.
