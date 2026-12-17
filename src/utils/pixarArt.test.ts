import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DSKP_DECKS } from '../data/dskpDecks';
import { getDeckPixarArtwork, getWordPixarArtwork, PIXAR_MASCOTS, WORD_PIXAR_ART } from './pixarArt';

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
    const deckArt = getDeckPixarArtwork(deck.id, deck.year);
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
