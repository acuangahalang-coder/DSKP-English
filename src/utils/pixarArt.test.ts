import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DSKP_DECKS } from '../data/dskpDecks';
import { EXTRA_DSKP_DECKS, SUPER_MINDS_DECKS } from '../data/superMindsDecks';
import {
  getDeckPixarArtwork,
  getWordPixarArtwork,
  PIXAR_MASCOTS,
  WORD_PIXAR_ART,
  type PixarAsset,
} from './pixarArt';
import { NAMED_SVG_SCENE_COUNT, PIXAR_SVG_SCENES } from './pixarSvgArt';
import { BATCH1_SVG_MARKUP } from '../anim/batch1';
import { BATCH2_SVG_MARKUP } from '../anim/batch2';
import { BATCH3_SVG_MARKUP } from '../anim/batch3';

const FLUENT_URL_PREFIX = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/';

function assertValidAsset(label: string, asset: PixarAsset) {
  assert.ok(asset.alt.length > 10, `Alt text should be descriptive for ${label}`);

  if (asset.svgKey) {
    assert.ok(PIXAR_SVG_SCENES[asset.svgKey], `Missing SVG scene ${asset.svgKey} for ${label}`);
  }

  if (asset.fallbackSvgKey) {
    assert.ok(
      PIXAR_SVG_SCENES[asset.fallbackSvgKey],
      `Missing fallback SVG scene ${asset.fallbackSvgKey} for ${label}`
    );
  }

  if (asset.src.startsWith(FLUENT_URL_PREFIX)) {
    assert.ok(
      /_3d(?:_default)?\.png$/.test(asset.src),
      `Fluent 3D URL must point to a 3D PNG for ${label}: ${asset.src}`
    );
  } else if (asset.src) {
    const absPath = path.resolve(process.cwd(), asset.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing image file for ${label}: ${absPath}`);
  }

  if (asset.fallbackSrc) {
    const absFallback = path.resolve(process.cwd(), asset.fallbackSrc.replace(/^\//, ''));
    assert.ok(fs.existsSync(absFallback), `Missing fallback image for ${label}: ${absFallback}`);
  }
}

test('all PIXAR_MASCOTS and WORD_PIXAR_ART assets resolve cleanly with valid fallbacks', () => {
  for (const [key, asset] of Object.entries(PIXAR_MASCOTS)) {
    assertValidAsset(`PIXAR_MASCOTS.${key}`, asset);
  }

  for (const [wordId, asset] of Object.entries(WORD_PIXAR_ART)) {
    assertValidAsset(`WORD_PIXAR_ART.${wordId}`, asset);
  }
});

test('all 96 DSKP words across all 12 decks resolve to unique per-word 3D Pixar / Fluent artwork', () => {
  const seenKeys = new Set<string>();
  let totalWords = 0;

  for (const deck of DSKP_DECKS) {
    const deckArt = getDeckPixarArtwork(deck.id, deck.year, deck.title);
    assert.ok(deckArt.src.startsWith('/src/assets/images/'));

    for (const word of deck.words) {
      totalWords++;
      const wordArt = getWordPixarArtwork(word, deck);
      assertValidAsset(`${word.word} (${word.id})`, wordArt);

      if (wordArt.src.startsWith('/src/assets/images/')) {
        assert.equal(
          wordArt.src,
          `/src/assets/images/words/${word.id}.jpg`,
          `Expected dedicated per-word artwork for ${word.word} (${word.id})`
        );
      } else {
        assert.equal(
          wordArt.fallbackSrc,
          `/src/assets/images/words/${word.id}.jpg`,
          `Expected local fallback JPEG for replaced word ${word.word} (${word.id})`
        );
      }

      const uniqueSig = wordArt.svgKey ? `svg:${wordArt.svgKey}` : `src:${wordArt.src}`;
      seenKeys.add(uniqueSig);
    }
  }

  assert.equal(totalWords, 96);
  assert.equal(seenKeys.size, 96, 'Every single DSKP word must have its own unique artwork');
});

test('provides at least 80 bespoke 3D-shaded SVG scenes + 60 Batch 1-3 animated scenes and resolves all 68 decks & words without _orb', () => {
  assert.ok(
    NAMED_SVG_SCENE_COUNT >= 80,
    `Expected at least 80 named 3D SVG scenes, got ${NAMED_SVG_SCENE_COUNT}`
  );
  assert.equal(Object.keys(BATCH1_SVG_MARKUP).length, 20);
  assert.equal(Object.keys(BATCH2_SVG_MARKUP).length, 20);
  assert.equal(Object.keys(BATCH3_SVG_MARKUP).length, 20);

  const builtInDecks = [...DSKP_DECKS, ...EXTRA_DSKP_DECKS, ...SUPER_MINDS_DECKS];
  assert.equal(builtInDecks.length, 68);

  const orbWords: string[] = [];
  for (const deck of builtInDecks) {
    const deckArt = getDeckPixarArtwork(deck.id, deck.year, deck.title);
    assert.ok(
      deckArt.src || (deckArt.svgKey && deckArt.svgKey !== '_orb'),
      `Deck ${deck.id} must resolve to valid artwork`
    );
    if (deckArt.svgKey) {
      assert.ok(PIXAR_SVG_SCENES[deckArt.svgKey], `Missing SVG scene ${deckArt.svgKey} for deck ${deck.id}`);
      assert.notEqual(deckArt.svgKey, '_orb', `Deck ${deck.id} fell back to _orb`);
    }

    for (const word of deck.words) {
      const wordArt = getWordPixarArtwork(word, deck);
      if (wordArt.svgKey === '_orb' || (!wordArt.src && !wordArt.svgKey)) {
        orbWords.push(`${deck.id}:${word.word}`);
      } else if (wordArt.svgKey) {
        assert.ok(PIXAR_SVG_SCENES[wordArt.svgKey], `Missing SVG scene ${wordArt.svgKey} for ${word.word}`);
      }
      assertValidAsset(`${deck.id}:${word.word}`, wordArt);
    }
  }

  assert.deepEqual(orbWords, [], `Words fell back to _orb: ${orbWords.join(', ')}`);
});

test('all 60 reference Padan Kata words exist in existing 68 decks and resolve to Fluent 3D or bespoke animated SVG', () => {
  const builtInDecks = [...DSKP_DECKS, ...EXTRA_DSKP_DECKS, ...SUPER_MINDS_DECKS];
  assert.equal(builtInDecks.length, 68, 'Must not add any extra deck beyond 68');

  const referenceWords = [
    'chair', 'desk', 'eraser', 'ruler', 'notebook', 'pencil case',
    'cat', 'dog', 'bird', 'fish', 'rabbit', 'elephant',
    'apple', 'banana', 'orange', 'grapes', 'watermelon', 'mango',
    'eye', 'nose', 'ear', 'mouth', 'hand', 'foot',
    'mother', 'father', 'sister', 'brother', 'grandmother', 'grandfather',
    'bread', 'milk', 'egg', 'rice', 'cake', 'water',
    'ball', 'teddy bear', 'doll', 'kite', 'robot', 'toy car',
    'circle', 'square', 'triangle', 'star', 'heart', 'rectangle',
    'shirt', 'hat', 'shoes', 'socks', 'dress', 'trousers',
    'car', 'bus', 'bicycle', 'train', 'boat', 'aeroplane',
  ];

  const foundInDecks = new Map<string, Array<{ word: (typeof builtInDecks)[number]['words'][number]; deck: (typeof builtInDecks)[number] }>>();
  for (const deck of builtInDecks) {
    for (const word of deck.words) {
      const key = word.word.trim().toLowerCase();
      const bucket = foundInDecks.get(key) ?? [];
      bucket.push({ word, deck });
      foundInDecks.set(key, bucket);
    }
  }

  for (const term of referenceWords) {
    const matches = foundInDecks.get(term);
    assert.ok(matches && matches.length > 0, `Reference word "${term}" missing from built-in decks`);

    const resolvedMatch = matches.some(({ word, deck }) => {
      const art = getWordPixarArtwork(word, deck);
      if (art.svgKey === 'desk' || art.svgKey === 'eraser' || art.svgKey === 'rect' || art.svgKey === 'rectangle') {
        return true;
      }
      return art.src.startsWith(FLUENT_URL_PREFIX) && Boolean(art.fallbackSvgKey && PIXAR_SVG_SCENES[art.fallbackSvgKey]);
    });
    assert.ok(resolvedMatch, `Reference word "${term}" should resolve to Fluent 3D URL or bespoke SVG`);
  }
});

test('custom deck words resolve to specific semantic artwork instead of one shared fallback', () => {
  const customDeck = DSKP_DECKS[0];
  const gardenArt = getWordPixarArtwork(
    { id: 'custom-1', word: 'garden', meaning: 'taman' },
    customDeck
  );
  const cupboardArt = getWordPixarArtwork(
    { id: 'custom-2', word: 'cupboard', meaning: 'almari' },
    customDeck
  );
  assert.equal(gardenArt.src, '/src/assets/images/words/y2h-8.jpg');
  assert.equal(cupboardArt.src, '/src/assets/images/words/y2h-6.jpg');
  assert.notEqual(gardenArt.src, cupboardArt.src);
});
