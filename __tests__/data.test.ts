import { readFileSync } from 'fs';
import { join } from 'path';
import { RANGE_PHOTOS } from '@/data/rangePhotos';
import { SAMPLE_BAYS, SAMPLE_RANGES } from '@/data/sample';
import { TIPS } from '@/data/tips';

describe('range photos', () => {
  it('bundles a photo for every range', () => {
    for (const r of SAMPLE_RANGES) expect(RANGE_PHOTOS[r.short_name]).toBeDefined();
  });
  it('credits every photo', () => {
    for (const r of SAMPLE_RANGES) expect(r.image_credit.length).toBeGreaterThan(0);
  });
});

describe('bays', () => {
  it('gives each range bays 1-8 standard, 9-11 TrackMan and 12 premium', () => {
    for (const r of SAMPLE_RANGES) {
      const bays = SAMPLE_BAYS.filter((b) => b.range_id === r.id);
      expect(bays.map((b) => b.bay_type)).toEqual([
        ...Array(8).fill('standard'), ...Array(3).fill('trackman'), 'premium',
      ]);
    }
  });
});

describe('supabase seed', () => {
  const schema = readFileSync(join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');
  it.each(SAMPLE_RANGES.map((r) => [r.name, r] as const))('seeds %s with the same prices as demo mode', (_, r) => {
    const i = schema.indexOf(`'${r.name}'`);
    expect(i).toBeGreaterThan(-1);
    // The seed is generated from data/sample.ts; if this fails, regenerate it.
    const row = schema.slice(i, schema.indexOf(')', schema.indexOf("'::jsonb", i)));
    expect(row).toContain(`\n   ${r.non_peak_price},\n   ${r.peak_price},`);
  });
});

describe('tips', () => {
  it('has unique ids, steps and at least one video each', () => {
    expect(new Set(TIPS.map((t) => t.id)).size).toBe(TIPS.length);
    for (const t of TIPS) {
      expect(t.steps.length).toBeGreaterThan(0);
      expect(t.videos.length).toBeGreaterThan(0);
      for (const v of t.videos) expect(v.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
    }
  });
});
