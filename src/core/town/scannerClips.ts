// Every line the Westbay scanner and the officer at a stop can say (./scanner.ts), so a clip can be made for it.
// The words are filled from the search: street, heading, place, vehicle, colour, top, unit, what was knocked over.
// The player sends the connected text (scannerVoice.ts, dictation level 2), and that is the text listed here.
// A storm cuts the call sign and says the rest in pieces: that playback stays the browser's, as other broken lines do.
// Only the holes a sentence uses are varied. A full product of every fact would repeat the same sentence thousands of
// times and stall the clip inventory.

import { DISPATCH_PLACES } from '../../data/city/dispatch/places';
import { THING_WORD } from '../../data/city/streets/scannerLines';
import { dictationAudio } from '../../features/dictation/decodeCache';
import { officerScene, scanLines, type ScanFacts, type ScanLine } from './scanner';
import { UNITS, type Look } from './police';
import { westbayNet, type Compass } from './streets';
import type { VehicleKind } from '../../data/townWorld';
import { cityVoice } from './cityVoices';
import type { CastVoice } from './voices';

const HEADINGS: readonly Compass[] = ['north', 'south', 'east', 'west'];
const OFFENCES = ['red', 'car', 'thing', 'jack', 'fight'] as const;

/** Colours the police can name for each ride (scanner.ts vehicleColour). */
const COLOURS: Readonly<Record<VehicleKind, readonly string[]>> = {
  bike: ['red', 'green', 'yellow', 'black'],
  scooter: ['green', 'pink', 'blue', 'white'],
  car: ['pink', 'blue', 'yellow', 'red'],
  horse: ['brown', 'white'],
  motorbike: ['red'],
  sportscar: ['yellow', 'red', 'green', 'orange', 'white', 'blue', 'purple'],
};

const TOPS: readonly (string | null)[] = [null, 'green', 'red', 'yellow', 'orange', 'pink', 'purple', 'white', 'black', 'silver', 'gold'];

export interface ScannerClipLine {
  ref: string;
  text: string;
  voice: CastVoice;
  who: ScanLine['who'];
}

const decoded = new Map<string, string>();
const spoken = (text: string): string => {
  const hit = decoded.get(text);
  if (hit) return hit;
  const out = dictationAudio({ text, level: 2 }).connected.trim();
  decoded.set(text, out);
  return out;
};

function looks(): Look[] {
  const out: Look[] = [];
  for (const outfit of TOPS) out.push({ on: 'foot', colour: null, outfit });
  for (const [on, colours] of Object.entries(COLOURS) as [VehicleKind, readonly string[]][]) {
    for (const colour of colours) for (const outfit of TOPS) out.push({ on, colour, outfit });
  }
  return out;
}

/** One look per spoken description: the top is a separate sentence. */
function rides(): Look[] {
  const out: Look[] = [{ on: 'foot', colour: null, outfit: null }];
  for (const [on, colours] of Object.entries(COLOURS) as [VehicleKind, readonly string[]][]) {
    for (const colour of colours) out.push({ on, colour, outfit: null });
  }
  return out;
}

/** Who says a scanner line, in the voice a clip is keyed by. */
export function scannerClipVoice(who: ScanLine['who']): CastVoice | null {
  if (who === 'dispatch') return cityVoice('scanner-desk');
  if (who === 'unit') return cityVoice('scanner-unit');
  if (who === 'officer') return cityVoice('scanner-officer');
  return null;
}

const caches: { decoded: ScannerClipLine[] | null; written: ScannerClipLine[] | null } = { decoded: null, written: null };

const plain = (): Look => ({ on: 'foot', colour: null, outfit: null });

/**
 * Every connected line the scanner or the officer can say, once per text and voice. `written`: the same lines as they
 * are written, not decoded, for a count on the screen (decoding the thousands of them blocks the page for seconds).
 */
export function scannerClipLines(form: 'decoded' | 'written' = 'decoded'): ScannerClipLine[] {
  const done = caches[form];
  if (done) return done;
  const roads = westbayNet().streets.map((s) => s.name);
  const places = DISPATCH_PLACES.map((p) => p.en);
  const things = Object.keys(THING_WORD);
  const seen = new Set<string>();
  const out: ScannerClipLine[] = [];
  const take = (line: ScanLine, ref: string) => {
    const voice = scannerClipVoice(line.who);
    if (!voice) return;
    const text = form === 'decoded' ? spoken(line.text) : line.text.trim();
    const key = `${voice.voice}|${voice.accent ?? ''}|${text}`;
    if (!text || seen.has(key)) return;
    seen.add(key);
    out.push({ ref, text, voice, who: line.who });
  };
  const facts = (unit: number, look: Look, road: string | null, heading: Compass | null, near: string | null, offence: (typeof OFFENCES)[number], thing: string | null): ScanFacts => ({
    unit,
    look,
    road,
    heading,
    near,
    nearVi: near,
    offence,
    thing,
  });
  const say = (kind: Parameters<typeof scanLines>[0], f: ScanFacts, pick: number, ref: string) => {
    for (const line of scanLines(kind, f, pick)) take(line, ref);
  };

  let n = 0;
  const ref = () => `scan-${n++}`;

  // what happened: the road or the place, and the thing knocked over. The description and the unit's copy ride along.
  for (const offence of OFFENCES) {
    const named = offence === 'thing' ? things : [null];
    for (const thing of named) {
      for (const road of roads) say('start', facts(UNITS[0], plain(), road, 'east', null, offence, thing), 0, ref());
      for (const near of places) say('start', facts(UNITS[0], plain(), null, null, near, offence, thing), 0, ref());
    }
  }
  for (const unit of UNITS) {
    for (const pick of [0, 1]) {
      say('start', facts(unit, plain(), roads[0] ?? null, 'east', null, 'red', null), pick, ref());
      for (const road of roads) {
        for (const heading of HEADINGS) {
          say('update', facts(unit, plain(), road, heading, null, 'red', null), pick, ref());
          say('spotted', facts(unit, plain(), road, heading, null, 'red', null), pick, ref());
        }
      }
      for (const near of places) {
        say('update', facts(unit, plain(), null, null, near, 'red', null), pick, ref());
        say('spotted', facts(unit, plain(), null, null, near, 'red', null), pick, ref());
        say('lost', facts(unit, plain(), null, null, near, 'red', null), pick, ref());
      }
      say('lost', facts(unit, plain(), null, null, null, 'red', null), pick, ref());
    }
    // the second wording names how they look
    for (const look of rides()) {
      for (const road of roads) {
        for (const heading of HEADINGS) say('update', facts(unit, look, road, heading, null, 'red', null), 1, ref());
      }
      for (const near of places) say('update', facts(unit, look, null, null, near, 'red', null), 1, ref());
      say('lostLook', facts(unit, look, null, null, null, 'red', null), 0, ref());
    }
  }
  for (const look of looks()) {
    for (const heading of HEADINGS) say('update', facts(UNITS[0], look, null, heading, null, 'red', null), 0, ref());
    say('update', facts(UNITS[0], look, null, null, null, 'red', null), 0, ref());
    say('spotted', facts(UNITS[0], look, null, null, null, 'red', null), 0, ref());
    // a start with no road still describes them, and names the top
    say('start', facts(UNITS[0], look, null, null, null, 'red', null), 0, ref());
  }

  for (const offence of OFFENCES) {
    const thingsHere = offence === 'thing' ? things : [null];
    for (const thing of thingsHere) {
      const f = facts(UNITS[0], plain(), null, null, null, offence, thing);
      for (const pick of [0, 1, 2]) {
        const scene = officerScene(f, pick);
        for (const line of [scene.open, scene.question, scene.right, scene.wrong, scene.bye]) take(line, ref());
      }
    }
  }

  caches[form] = out;
  return out;
}
