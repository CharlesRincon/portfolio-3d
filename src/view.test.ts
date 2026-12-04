import { describe, expect, it } from 'vitest';
import { booking, games, links, now, sismos, spots, ui, about, contact, type Lang } from './content';
import { coverUV, easeInOutCubic, fitDistance } from './view';

describe('fitDistance', () => {
  // tan(45°/2)… use fov 90 so tan(45°) = 1 and the numbers are readable.
  it('fits by height on a landscape viewport', () => {
    expect(fitDistance(1, 90, 1000, 2000, 1000)).toBeCloseTo(1);
  });
  it('fits by width on a portrait viewport', () => {
    expect(fitDistance(1, 90, 1000, 500, 1000)).toBeCloseTo(2);
  });
  it('moves back when a panel covers part of the view', () => {
    expect(fitDistance(1, 90, 1000, 2000, 500)).toBeCloseTo(2);
  });
});

describe('coverUV', () => {
  it('crops the sides of a wider image', () => {
    expect(coverUV(2, 1)).toEqual({ repeat: [0.5, 1], offset: [0.25, 0] });
  });
  it('crops top and bottom of a taller image', () => {
    expect(coverUV(0.5, 1)).toEqual({ repeat: [1, 0.5], offset: [0, 0.25] });
  });
});

it('easeInOutCubic goes 0 → 0.5 → 1', () => {
  expect([easeInOutCubic(0), easeInOutCubic(0.5), easeInOutCubic(1)]).toEqual([0, 0.5, 1]);
});

describe('content', () => {
  const langs: Lang[] = ['en', 'es'];
  const texts = [
    ...Object.values(ui),
    ...Object.values(spots),
    about.headline,
    about.bio,
    contact.title,
    contact.body,
    ...[...games, now, booking, sismos].flatMap((p) => [p.category, p.meta, p.description, p.alt, p.linkLabel]),
  ];

  it('has every text in both languages', () => {
    for (const t of texts) for (const l of langs) expect(t[l].trim()).not.toBe('');
  });

  it('only links to https', () => {
    for (const href of [...links.map((l) => l.href), ...[...games, now, booking, sismos].map((p) => p.link)]) {
      expect(href.startsWith('https://')).toBe(true);
    }
  });
});
