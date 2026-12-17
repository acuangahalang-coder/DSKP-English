import type { Deck, VocabWord } from '../types/vocab';

export interface PixarAsset {
  src: string;
  alt: string;
}

export const PIXAR_MASCOTS = {
  trophy: {
    src: '/src/assets/images/mascot_trophy_3d_1797473014523.jpg',
    alt: 'Ilustrasi 3D trofi emas gaya animasi Pixar',
  },
  lessons: {
    src: '/src/assets/images/mascot_lessons_3d_1797473016480.jpg',
    alt: 'Watak buah oren bertopi graduasi bersama dua murid gaya animasi 3D Pixar',
  },
  games: {
    src: '/src/assets/images/mascot_games_3d_1797473017599.jpg',
    alt: 'Murid memakai set kepala permainan maya gaya animasi 3D Pixar',
  },
  readingKid: {
    src: '/src/assets/images/mascot_reading_kid_1797473018281.jpg',
    alt: 'Murid perempuan membaca buku di atas timbunan buku gaya animasi 3D Pixar',
  },
  lessonBoy: {
    src: '/src/assets/images/lesson_boy_3d_1797473017991.jpg',
    alt: 'Murid lelaki belajar di meja sekolah bersama glob dan buku gaya animasi 3D Pixar',
  },
  lessonKids: {
    src: '/src/assets/images/lesson_kids_3d_1797473018563.jpg',
    alt: 'Dua orang murid membaca buku bergambar haiwan bersama gaya animasi 3D Pixar',
  },
  pets: {
    src: '/src/assets/images/pixar_pets_3d_1797474040312.jpg',
    alt: 'Anak kucing, arnab, anak itik dan katak comel gaya animasi 3D Pixar',
  },
  hobbies: {
    src: '/src/assets/images/pixar_hobbies_3d_1797474041977.jpg',
    alt: 'Kanak-kanak berbasikal, melukis dan bermain piano di taman gaya animasi 3D Pixar',
  },
  house: {
    src: '/src/assets/images/pixar_house_3d_1797474041040.jpg',
    alt: 'Rumah keluarga dengan dapur, bilik tidur, ruang tamu dan taman gaya animasi 3D Pixar',
  },
  seasons: {
    src: '/src/assets/images/pixar_seasons_3d_1797474041302.jpg',
    alt: 'Diorama empat musim dengan bunga, matahari, daun luruh dan pelangi gaya animasi 3D Pixar',
  },
  healthyFood: {
    src: '/src/assets/images/pixar_healthy_food_3d_1797474043853.jpg',
    alt: 'Makanan berkhasiat seperti nanas, kotak susu, madu, timun dan telur dadar gaya animasi 3D Pixar',
  },
  cityWildlife: {
    src: '/src/assets/images/pixar_city_wildlife_3d_1797474043839.jpg',
    alt: 'Bandar kecil dengan perpustakaan, jambatan, kereta api serta harimau dan orang utan gaya animasi 3D Pixar',
  },
} as const;

const DECK_ART_MAP: Record<string, PixarAsset> = {
  'y1-classroom': PIXAR_MASCOTS.lessonBoy,
  'y1-petshow': PIXAR_MASCOTS.pets,
  'y2-freeday': PIXAR_MASCOTS.hobbies,
  'y2-oldhouse': PIXAR_MASCOTS.house,
  'y3-every-day': PIXAR_MASCOTS.lessons,
  'y3-seasons': PIXAR_MASCOTS.seasons,
  'y4-eating': PIXAR_MASCOTS.healthyFood,
  'y4-amazing': PIXAR_MASCOTS.lessonKids,
  'y5-towns': PIXAR_MASCOTS.cityWildlife,
  'y5-wildlife': PIXAR_MASCOTS.pets,
  'y6-emergency': PIXAR_MASCOTS.readingKid,
  'y6-inventions': PIXAR_MASCOTS.games,
};

const YEAR_FALLBACK_ART: Record<number, PixarAsset> = {
  1: PIXAR_MASCOTS.lessonBoy,
  2: PIXAR_MASCOTS.hobbies,
  3: PIXAR_MASCOTS.seasons,
  4: PIXAR_MASCOTS.healthyFood,
  5: PIXAR_MASCOTS.cityWildlife,
  6: PIXAR_MASCOTS.games,
};

export function getDeckPixarArtwork(deckId: string, year?: number): PixarAsset {
  if (DECK_ART_MAP[deckId]) {
    return DECK_ART_MAP[deckId];
  }
  if (year && YEAR_FALLBACK_ART[year]) {
    return YEAR_FALLBACK_ART[year];
  }
  return PIXAR_MASCOTS.readingKid;
}

export function getWordPixarArtwork(word: VocabWord, deck: Deck): PixarAsset {
  const token = `${word.word} ${word.meaning} ${word.example ?? ''}`.toLowerCase();

  if (/(kitten|cat|frog|spider|duck|lizard|elephant|rabbit|tortoise|dog|animal|dinosaur|tiger|creature|predator|claws|feathers|sanctuary|habitat)/.test(token)) {
    return PIXAR_MASCOTS.pets;
  }
  if (/(omelette|cucumber|pineapple|carton|jar|biscuit|healthy|dessert|breakfast|milk|honey|apple|food)/.test(token)) {
    return PIXAR_MASCOTS.healthyFood;
  }
  if (/(kitchen|bedroom|bathroom|living room|stairs|cupboard|cellar|garden|house|home)/.test(token)) {
    return PIXAR_MASCOTS.house;
  }
  if (/(spring|summer|autumn|winter|windy|cloudy|thunderstorm|sunshine|sunny|rainy)/.test(token)) {
    return PIXAR_MASCOTS.seasons;
  }
  if (/(swimming|cycling|painting|piano|weekend|park|play|badminton)/.test(token)) {
    return PIXAR_MASCOTS.hobbies;
  }
  if (/(monument|skyscraper|library|bridge|square|station|harbour|train|city|town)/.test(token)) {
    return PIXAR_MASCOTS.cityWildlife;
  }
  if (/(invention|prototype|electricity|gadget|experiment|robot|solar|vr|computer)/.test(token)) {
    return PIXAR_MASCOTS.games;
  }
  if (/(pencil|rubber|ruler|notebook|desk|chair|sharpener|homework|school|book|uniform)/.test(token)) {
    return PIXAR_MASCOTS.lessonBoy;
  }

  return getDeckPixarArtwork(deck.id, deck.year);
}
