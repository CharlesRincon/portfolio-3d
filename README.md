# Sebastian Rincón · 3D desk

My portfolio as a desk you can explore, built with **three.js** and TypeScript. Each object on the desk is a project: the arcade holds the games, the monitor the booking platform, the globe Sismos 3D, the poster what I'm working on now, the photo is about me and the envelope is how to reach me.

The main portfolio is the [classic version](https://charlesrincon.github.io/Sebastian-Portfolio/); this is the playful way in.

- Everything is modeled in code from three.js primitives: no external models.
- Click an object (or its label) and the camera flies to it while a panel opens; on phones the panel is a bottom sheet and the camera frames the object above it.
- Labels are real buttons, so the desk works with a keyboard and a screen reader.
- English and Spanish, and it respects `prefers-reduced-motion`.

```bash
npm install
npm run dev     # dev server
npm test        # unit tests (vitest)
npm run build   # static site in dist/
```

Content lives in `src/content.ts`, separate from the scene in `src/scene.ts`.
