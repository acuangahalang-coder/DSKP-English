import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DSKP_DECKS } from '../data/dskpDecks';
import { getDeckPixarArtwork, getWordPixarArtwork, PIXAR_MASCOTS } from './pixarArt';

test('all PIXAR_MASCOTS image files exist in src/assets/images', () => {
  for (const [key, asset] of Object.entries(PIXAR_MASCOTS)) {
    const absPath = path.resolve(process.cwd(), asset.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing generated image for ${key}: ${absPath}`);
    assert.ok(asset.alt.length > 10, `Alt text should be descriptive for ${key}`);
  }
});

test('all DSKP decks and sample words resolve to valid 3D Pixar artwork', () => {
  for (const deck of DSKP_DECKS) {
    const deckArt = getDeckPixarArtwork(deck.id, deck.year);
    assert.ok(deckArt.src.startsWith('/src/assets/images/'));

    for (const word of deck.words) {
      const wordArt = getWordPixarArtwork(word, deck);
      assert.ok(wordArt.src.startsWith('/src/assets/images/'));
      const absPath = path.resolve(process.cwd(), wordArt.src.replace(/^\//, ''));
      assert.ok(fs.existsSync(absPath), `Word artwork missing for ${word.word}`);
    }
  }
});
