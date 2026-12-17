import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DSKP_DECKS } from '../data/dskpDecks';
import { EXTRA_DSKP_DECKS, SUPER_MINDS_DECKS } from '../data/superMindsDecks';
import { getDeckPixarArtwork, getWordPixarArtwork, PIXAR_MASCOTS, WORD_PIXAR_ART } from './pixarArt';
import { NAMED_SVG_SCENE_COUNT, PIXAR_SVG_SCENES } from './pixarSvgArt';

test('all PIXAR_MASCOTS and WORD_PIXAR_ART image files exist in src/assets/images', () => {
  for (const [key, asset] of Object.entries(PIXAR_MASCOTS)) {
    const absPath = path.resolve(process.cwd(), asset.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing generated image for ${key}: ${absPath}`);
    assert.ok(asset.alt.length > 10, `Alt text should be descriptive for ${key}`);
  }

  for (const [wordId, asset] of Object.entries(WORD_PIXAR_ART)) {
    const absPath = path.resolve(process.cwd(), asset.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing word image for ${wordId}: ${absPath}`);
    assert.ok(asset.alt.length > 10, `Word alt text should be descriptive for ${wordId}`);
  }
});

test('all 96 DSKP words across all 12 decks resolve to unique per-word 3D Pixar artwork', () => {
  const seenSrcs = new Set<string>();
  let totalWords = 0;

  for (const deck of DSKP_DECKS) {
    const deckArt = getDeckPixarArtwork(deck.id, deck.year, deck.title);
    assert.ok(deckArt.src.startsWith('/src/assets/images/'));

    for (const word of deck.words) {
      totalWords++;
      const wordArt = getWordPixarArtwork(word, deck);
      assert.equal(
        wordArt.src,
        `/src/assets/images/words/${word.id}.jpg`,
        `Expected dedicated per-word artwork for ${word.word} (${word.id})`
      );
      const absPath = path.resolve(process.cwd(), wordArt.src.replace(/^\//, ''));
      assert.ok(fs.existsSync(absPath), `Word artwork missing on disk for ${word.word}`);
      seenSrcs.add(wordArt.src);
    }
  }

  assert.equal(totalWords, 96);
  assert.equal(seenSrcs.size, 96, 'Every single DSKP word must have its own unique 3D Pixar artwork');
});

test('provides at least 80 bespoke 3D-shaded SVG scenes and resolves all 68 decks & words without _orb', () => {
  assert.ok(
    NAMED_SVG_SCENE_COUNT >= 80,
    `Expected at least 80 named 3D SVG scenes, got ${NAMED_SVG_SCENE_COUNT}`
  );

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
    }
  }

  assert.deepEqual(orbWords, [], `Words fell back to _orb: ${orbWords.join(', ')}`);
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
