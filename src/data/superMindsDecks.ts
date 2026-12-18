import type { Deck, SentenceQuestion, VocabWord, YearLevel } from '../types/vocab';
import { DECK_HUES } from './dskpDecks';

export function computeSyllables(word: string): string {
  const cleaned = String(word || '')
    .toLowerCase()
    .replace(/[^a-z ]/g, '');
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((part) => {
      if (part.length < 4) return part;
      const matches = part.match(
        /[^aeiouy]*[aeiouy]+(?:[^aeiouy]*$|[^aeiouy](?=[^aeiouy]))?/g
      );
      if (!matches || matches.length < 2) return part;
      return matches.join('·');
    })
    .join(' ');
}

function cefrForYear(y: YearLevel): Deck['cefrLevel'] {
  if (y === 1) return 'Pre-A1';
  if (y === 2) return 'A1 Low';
  if (y === 3) return 'A1 Mid';
  if (y === 4) return 'A1 High';
  if (y === 5) return 'A2 Low';
  return 'A2 Mid';
}

function themeForYear(y: YearLevel): string {
  if (y <= 2) return 'World of Self, Family and Friends';
  if (y <= 4) return 'World of Stories';
  return 'World of Knowledge';
}

type RawQuestion = [string, string, string, [string, string, string, string], number];

function parseVocab(deckId: string, packed: string, template?: string): VocabWord[] {
  return packed
    .split(';')
    .map((chunk, idx): VocabWord | null => {
      const [rawWord, rawMeaning, rawDef] = chunk.split('~');
      const word = (rawWord ?? '').trim();
      const meaning = (rawMeaning ?? '').trim();
      const def = (rawDef ?? '').trim();
      if (!word) return null;
      const example = template
        ? template.replace('{}', word)
        : def
        ? `${word.charAt(0).toUpperCase() + word.slice(1)} — ${def}.`
        : undefined;
      return {
        id: `${deckId}-w${idx + 1}`,
        word,
        meaning,
        pos: def || undefined,
        syllables: computeSyllables(word),
        example,
      };
    })
    .filter((w): w is VocabWord => Boolean(w));
}

function parseQuestions(deckId: string, raw?: RawQuestion[]): SentenceQuestion[] | undefined {
  if (!raw || raw.length === 0) return undefined;
  return raw.map((q, idx) => ({
    id: `${deckId}-q${idx + 1}`,
    topic: q[0],
    prompt: q[1],
    hint: q[2],
    options: q[3],
    correctIndex: q[4],
  }));
}

function buildHue(index: number) {
  return DECK_HUES[index % DECK_HUES.length];
}

// 6 Compact DSKP Starter Units (Complementary basic vocabulary across Tahun 1-6)
const RAW_DSKP_EXTRA: Array<{
  id: string;
  year: YearLevel;
  title: string;
  icon: string;
  vocab: string;
  qs: RawQuestion[];
}> = [
  {
    id: 'dskp-s1',
    year: 1,
    title: 'Diri & Keluarga',
    icon: '👪',
    vocab:
      'mother~ibu~your female parent;father~bapa~your male parent;sister~kakak~older female sibling;brother~abang~older male sibling;grandmother~nenek~mother of parent;grandfather~datuk~father of parent;baby~bayi~a very young child;eye~mata~you see with this;nose~hidung~you smell with this;ear~telinga~you hear with this;mouth~mulut~you speak with this;hand~tangan~you hold things with this;foot~kaki~you walk with this',
    qs: [
      ['Family', 'My ___ cooks lunch.', 'Ibu saya memasak.', ['mother', 'baby', 'eye', 'hand'], 0],
      ['Family', 'My ___ drives to work.', 'Bapa memandu ke tempat kerja.', ['father', 'mother', 'baby', 'eye'], 0],
      ['Family', 'My ___ helps me with homework.', 'Kakak membantu kerja sekolah.', ['sister', 'nose', 'ear', 'foot'], 0],
      ['Family', 'My ___ plays football with me.', 'Abang bermain bola sepak.', ['brother', 'mouth', 'ear', 'nose'], 0],
      ['Family', 'My ___ bakes sweet biscuits.', 'Nenek membakar biskut.', ['grandmother', 'foot', 'mouth', 'nose'], 0],
      ['Family', 'My ___ waters the garden.', 'Datuk menyiram taman.', ['grandfather', 'ear', 'foot', 'mouth'], 0],
      ['Body', 'I see with my ___.', 'Saya melihat dengan mata.', ['eye', 'hand', 'baby', 'father'], 0],
      ['Body', 'I smell flowers with my ___.', 'Saya menghidu bunga dengan hidung.', ['nose', 'ear', 'foot', 'sister'], 0],
      ['Body', 'I listen to music with my ___.', 'Saya mendengar muzik dengan telinga.', ['ear', 'nose', 'mouth', 'brother'], 0],
      ['Body', 'Open your ___ when you sing.', 'Buka mulut apabila menyanyi.', ['mouth', 'foot', 'ear', 'nose'], 0],
      ['Body', 'Wash your ___ before eating.', 'Basuh tangan sebelum makan.', ['hand', 'eye', 'baby', 'mother'], 0],
      ['Body', 'Kick the ball with your ___.', 'Tendang bola menggunakan kaki.', ['foot', 'mouth', 'nose', 'ear'], 0],
    ],
  },
  {
    id: 'dskp-s2',
    year: 2,
    title: 'Sekolah & Haiwan Asas',
    icon: '🏫',
    vocab:
      'book~buku~you read stories in it;pen~pen~a tool for writing;chair~kerusi~you sit on it;teacher~guru~a person who teaches;cat~kucing~a small animal;dog~anjing~a loyal pet;apple~epal~a round fruit;milk~susu~a white drink',
    qs: [
      ['School', 'Read a story in your ___.', 'Baca cerita di dalam buku.', ['book', 'chair', 'cat', 'milk'], 0],
      ['School', 'Sit neatly on your ___.', 'Duduk di atas kerusi.', ['chair', 'pen', 'apple', 'dog'], 0],
      ['Drink', 'Drink a glass of ___.', 'Minum segelas susu.', ['milk', 'book', 'pen', 'teacher'], 0],
      ['Pet', 'The ___ likes to sleep.', 'Kucing suka tidur.', ['cat', 'apple', 'chair', 'pen'], 0],
    ],
  },
  {
    id: 'dskp-s3',
    year: 3,
    title: 'Cuaca, Pakaian & Hobi',
    icon: '⛅',
    vocab:
      'sunny~cerah~bright with sunlight;rainy~hujan~water from clouds;shirt~kemeja~clothing;shoes~kasut~you wear on feet;ball~bola~a round toy;kite~layang-layang~a flying toy',
    qs: [
      ['Weather', 'It is ___ outside today.', 'Cuaca cerah hari ini.', ['sunny', 'shoes', 'ball', 'shirt'], 0],
      ['Clothes', 'Wear your clean ___.', 'Pakai kasut bersih anda.', ['shoes', 'sunny', 'rainy', 'kite'], 0],
      ['Hobby', 'Let us fly a ___.', 'Mari terbangkan layang-layang.', ['kite', 'shirt', 'rainy', 'shoes'], 0],
      ['Play', 'Kick the ___ into the goal.', 'Tendang bola ke gawang.', ['ball', 'sunny', 'shirt', 'rainy'], 0],
    ],
  },
  {
    id: 'dskp-s4',
    year: 4,
    title: 'Rutin, Doktor & Alam',
    icon: '🩺',
    vocab:
      'breakfast~sarapan~first meal;doctor~doktor~treats sick people;house~rumah~where you live;tree~pokok~a tall plant;car~kereta~a road vehicle',
    qs: [
      ['Morning', 'Eat a healthy ___ every day.', 'Makan sarapan setiap hari.', ['breakfast', 'car', 'tree', 'house'], 0],
      ['Job', 'A ___ helps sick patients.', 'Doktor merawat pesakit.', ['doctor', 'breakfast', 'tree', 'car'], 0],
      ['Nature', 'Birds nest in a tall ___.', 'Burung bersarang di pokok tinggi.', ['tree', 'doctor', 'breakfast', 'car'], 0],
      ['Home', 'We live together in our ___.', 'Kami tinggal di rumah.', ['house', 'tree', 'doctor', 'breakfast'], 0],
    ],
  },
  {
    id: 'dskp-s5',
    year: 5,
    title: 'Teknologi & Kerjaya',
    icon: '💻',
    vocab:
      'computer~komputer~machine;camera~kamera~device for photos;engineer~jurutera~designs machines;farmer~petani~grows food;pilot~juruterbang~flies planes',
    qs: [
      ['Tech', 'Type your report on the ___.', 'Taip laporan di komputer.', ['computer', 'farmer', 'pilot', 'camera'], 0],
      ['Photo', 'Take a picture with a ___.', 'Ambil gambar guna kamera.', ['camera', 'engineer', 'farmer', 'pilot'], 0],
      ['Career', 'A ___ flies an aeroplane safely.', 'Juruterbang memandu pesawat.', ['pilot', 'farmer', 'camera', 'computer'], 0],
      ['Career', 'An ___ builds safe bridges.', 'Jurutera membina jambatan selamat.', ['engineer', 'camera', 'farmer', 'computer'], 0],
    ],
  },
  {
    id: 'dskp-s6',
    year: 6,
    title: 'Nilai Murni & Global',
    icon: '🎓',
    vocab:
      'courage~keberanian~being brave;honesty~kejujuran~telling truth;patience~kesabaran~staying calm;respect~hormat~treating politely;heart~jantung~feels emotions',
    qs: [
      ['Values', 'Always show ___ to elders.', 'Sentiasa tunjuk hormat kepada orang tua.', ['respect', 'heart', 'patience', 'courage'], 0],
      ['Values', 'Tell the truth with ___.', 'Bercakap benar dengan kejujuran.', ['honesty', 'heart', 'respect', 'patience'], 0],
      ['Values', 'Wait calmly with ___.', 'Menunggu dengan penuh kesabaran.', ['patience', 'honesty', 'heart', 'courage'], 0],
      ['Values', 'Face challenges with ___.', 'Hadapi cabaran dengan keberanian.', ['courage', 'heart', 'patience', 'honesty'], 0],
    ],
  },
];

// Super Minds 1 (5 Units)
const RAW_SM1: Array<{
  id: string;
  title: string;
  icon: string;
  vocab: string;
  qs: RawQuestion[];
}> = [
  {
    id: 'sm1-0',
    title: 'Friends',
    icon: '👋',
    vocab:
      'hello~helo~greeting;goodbye~selamat tinggal~farewell;one~satu~1;two~dua~2;red~merah~apple colour;blue~biru~sky colour',
    qs: [
      ['Greeting', 'Say ___ when you meet friends.', 'Sebut helo apabila jumpa kawan.', ['hello', 'red', 'two', 'blue'], 0],
      ['Farewell', 'Wave and say ___ at home time.', 'Lambai dan ucap selamat tinggal.', ['goodbye', 'hello', 'one', 'red'], 0],
      ['Colour', 'The clear sky is ___.', 'Langit cerah berwarna biru.', ['blue', 'one', 'hello', 'goodbye'], 0],
      ['Number', 'I have ___ nose.', 'Saya ada satu hidung.', ['one', 'blue', 'red', 'hello'], 0],
    ],
  },
  {
    id: 'sm1-1',
    title: 'At School',
    icon: '🏫',
    vocab:
      'pen~pen~ink tool;eraser~pemadam~removes marks;pencil~pensel~draws;book~buku~read;bag~beg~carries books;desk~meja~write on',
    qs: [
      ['School', 'Put your books inside your ___.', 'Masukkan buku ke dalam beg.', ['bag', 'desk', 'eraser', 'pen'], 0],
      ['School', 'Use a ___ to draw a picture.', 'Guna pensel untuk melukis.', ['pencil', 'bag', 'desk', 'book'], 0],
      ['School', 'Use your ___ to clean mistakes.', 'Guna pemadam untuk padam.', ['eraser', 'book', 'pen', 'bag'], 0],
      ['School', 'Open your ___ to page five.', 'Buka buku ke muka surat lima.', ['book', 'eraser', 'pencil', 'desk'], 0],
    ],
  },
  {
    id: 'sm1-2',
    title: "Let's Play",
    icon: '🧸',
    vocab:
      'kite~layang-layang~flies;ball~bola~round toy;car~kereta~wheels;teddy bear~patung beruang~soft plush toy;doll~anak patung~toy figure;toy car~kereta mainan~small racing toy;circle~bulatan~round shape;square~segi empat sama~four equal sides;triangle~segi tiga~three-sided shape;star~bintang~five-pointed shape;rectangle~segi empat tepat~four-sided long shape;big~besar~large;small~kecil~little;new~baharu~recent',
    qs: [
      ['Toys', 'Fly a colourful ___ in the park.', 'Terbangkan layang-layang di taman.', ['kite', 'car', 'big', 'small'], 0],
      ['Toys', 'Roll the round ___ to me.', 'Golekkan bola bulat ke arah saya.', ['ball', 'new', 'big', 'small'], 0],
      ['Toys', 'Aini hugs her soft ___.', 'Aini memeluk patung beruang.', ['teddy bear', 'circle', 'triangle', 'rectangle'], 0],
      ['Toys', 'Mei plays with a pretty ___.', 'Mei bermain anak patung.', ['doll', 'square', 'star', 'circle'], 0],
      ['Toys', 'The red ___ races fast.', 'Kereta mainan merah laju.', ['toy car', 'triangle', 'rectangle', 'doll'], 0],
      ['Shapes', 'The wheel has a round ___ shape.', 'Roda berbentuk bulatan.', ['circle', 'teddy bear', 'doll', 'kite'], 0],
      ['Shapes', 'A chessboard tile is a ___.', 'Jubin catur berbentuk segi empat sama.', ['square', 'circle', 'triangle', 'ball'], 0],
      ['Shapes', 'A pizza slice looks like a ___.', 'Hirisan piza berbentuk segi tiga.', ['triangle', 'circle', 'square', 'car'], 0],
      ['Shapes', 'Look at the bright ___ in the sky.', 'Lihat bintang bersinar di langit.', ['star', 'rectangle', 'toy car', 'doll'], 0],
      ['Shapes', 'The classroom door is a ___.', 'Pintu kelas berbentuk segi empat tepat.', ['rectangle', 'circle', 'star', 'teddy bear'], 0],
      ['Adjective', 'An elephant is very ___.', 'Gajah sangat besar.', ['big', 'small', 'kite', 'ball'], 0],
      ['Adjective', 'An ant is very ___.', 'Semut sangat kecil.', ['small', 'big', 'car', 'new'], 0],
    ],
  },
  {
    id: 'sm1-3',
    title: 'Pet Show',
    icon: '🐸',
    vocab:
      'cat~kucing~meows;dog~anjing~barks;elephant~gajah~very big;frog~katak~jumps;duck~itik~swims;bird~burung~flies',
    qs: [
      ['Animals', 'A green ___ jumps into the pond.', 'Katak hijau melompat ke kolam.', ['frog', 'bird', 'cat', 'dog'], 0],
      ['Animals', 'A ___ can fly high in the sky.', 'Burung boleh terbang tinggi.', ['bird', 'frog', 'elephant', 'dog'], 0],
      ['Animals', 'A ___ swims on the lake.', 'Itik berenang di tasik.', ['duck', 'elephant', 'cat', 'bird'], 0],
      ['Animals', 'An ___ has a long grey trunk.', 'Gajah ada belalai panjang.', ['elephant', 'frog', 'duck', 'cat'], 0],
    ],
  },
  {
    id: 'sm1-4',
    title: 'Lunchtime',
    icon: '🍽️',
    vocab:
      'apple~epal~red fruit;cake~kek~sweet;banana~pisang~yellow fruit;orange~oren~sweet citrus fruit;grapes~anggur~small purple fruits;watermelon~tembikai~juicy green fruit;mango~mangga~sweet yellow fruit;pizza~piza~flat food;bread~roti~flour food;juice~jus~fruit drink',
    qs: [
      ['Food', 'A yellow ___ is sweet and soft.', 'Pisang kuning manis dan lembut.', ['banana', 'pizza', 'bread', 'juice'], 0],
      ['Fruits', 'Peel a sweet ___ after lunch.', 'Kupas buah oren selepas makan.', ['orange', 'bread', 'cake', 'pizza'], 0],
      ['Fruits', 'We share purple ___ in a bowl.', 'Kami berkongsi buah anggur ungu.', ['grapes', 'juice', 'orange', 'cake'], 0],
      ['Fruits', 'Cold red ___ is refreshing.', 'Buah tembikai sejuk menyegarkan.', ['watermelon', 'bread', 'pizza', 'grapes'], 0],
      ['Fruits', 'This ripe yellow ___ tastes sweet.', 'Buah mangga kuning ini manis.', ['mango', 'juice', 'pizza', 'bread'], 0],
      ['Food', 'I drink cold orange ___.', 'Saya minum jus oren sejuk.', ['juice', 'cake', 'bread', 'apple'], 0],
      ['Food', 'We eat birthday ___ together.', 'Kita makan kek hari lahir.', ['cake', 'juice', 'banana', 'pizza'], 0],
      ['Food', 'I have cheese ___ for lunch.', 'Saya makan piza keju waktu tengah hari.', ['pizza', 'juice', 'apple', 'banana'], 0],
    ],
  },
];

// Super Minds 2 - 6 (45 units across Years 2-6, 180 sentence questions)
type SmUnitTuple = [string, string, string, string, RawQuestion[]];

const RAW_SMX: Array<[YearLevel, SmUnitTuple[]]> = [
  [
    2,
    [
      [
        'My Day',
        '⏰',
        'I {} at seven.',
        'get up~bangun tidur~leave bed;wash~basuh~clean with water;brush~berus~clean teeth;get dressed~pakai baju~put clothes;go to school~pergi sekolah~travel;do homework~buat kerja sekolah~finish tasks',
        [
          ['Routine', 'I ___ up at seven.', 'Bangun pukul 7.', ['get', 'gets', 'getting', 'got'], 0],
          ['Routine', 'I ___ my teeth.', 'Gosok gigi.', ['brush', 'brushes', 'brushed', 'brushing'], 0],
          ['Question', '___ you watch TV?', 'Adakah awak tonton?', ['Do', 'Does', 'Are', 'Is'], 0],
          ['Answer', 'Yes, I ___.', 'Ya.', ['do', 'does', 'am', 'did'], 0],
        ],
      ],
      [
        'At the Zoo',
        '🦓',
        'There is a {} here.',
        'giraffe~zirafah~tall animal;monkey~monyet~climbs trees;penguin~penguin~swims;snake~ular~no legs;panda~panda~eats bamboo;duck~itik~quacks',
        [
          ['There is', 'There ___ a giraffe.', 'Ada zirafah.', ['is', 'are', 'were', 'be'], 0],
          ['There are', 'There ___ two pandas.', 'Ada dua panda.', ['are', 'is', 'was', 'be'], 0],
          ['Can', 'A penguin ___ swim.', 'Boleh berenang.', ['can', "can't", 'is', 'has'], 0],
          ['Has got', '___ it got a neck?', 'Ada leher?', ['Has', 'Have', 'Is', 'Does'], 0],
        ],
      ],
      [
        'My Clothes',
        '👕',
        "I'm wearing a {}.",
        'trousers~seluar~for legs;shoes~kasut~on feet;coat~kot~warm jacket;cap~topi kep~hat with peak;shirt~kemeja~upper clothing;hat~topi~wear on head;socks~stoking~wear inside shoes;dress~gaun~one-piece outfit',
        [
          ['Wearing', "I'm ___ a coat.", 'Memakai kot.', ['wearing', 'wear', 'wore', 'wears'], 0],
          ['He', "He's ___ a cap.", 'Memakai topi kep.', ['wearing', 'wears', 'wear', 'wore'], 0],
          ['Question', 'What ___ you wearing?', 'Apa dipakai?', ['are', 'is', 'do', 'does'], 0],
          ['Put', '___ on your shoes.', 'Pakai kasut.', ['Put', 'Take', 'Sit', 'Open'], 0],
          ['Clothes', 'Put on your ___ under the hot sun.', 'Pakai topi di bawah matahari.', ['hat', 'socks', 'shoes', 'dress'], 0],
          ['Clothes', 'Wear clean ___ before your shoes.', 'Pakai stoking bersih sebelum kasut.', ['socks', 'hat', 'coat', 'cap'], 0],
          ['Clothes', 'She wears a pink ___ to the party.', 'Dia memakai gaun merah jambu.', ['dress', 'trousers', 'socks', 'hat'], 0],
        ],
      ],
      [
        'In the Town',
        '🏙️',
        'The {} is near here.',
        'bakery~kedai roti~sells bread;library~perpustakaan~books;museum~muzium~old things;cinema~pawagam~films;hospital~hospital~for sick people',
        [
          ['Where', '___ is the library?', 'Di mana perpustakaan?', ['Where', 'What', 'Who', 'When'], 0],
          ['Next to', "It's ___ to the bank.", 'Di sebelah bank.', ['next', 'under', 'in', 'on'], 0],
          ['Is there', 'Is ___ a museum?', 'Ada muzium?', ['there', 'here', 'it', 'that'], 0],
          ['Go', 'Go straight ___.', 'Jalan terus.', ['on', 'in', 'at', 'of'], 0],
        ],
      ],
      [
        'Yummy Food',
        '🍎',
        'I like {}.',
        'bread~roti~flour food;rice~nasi~white grains;fish~ikan~from water;egg~telur~from hen;soup~sup~hot liquid;salad~salad~cold vegetables;water~air~clear healthy drink',
        [
          ['Like', 'I ___ rice.', 'Suka nasi.', ['like', 'likes', 'liking', 'liked'], 0],
          ['Negative', 'I ___ like soup.', 'Tak suka sup.', ["don't", "doesn't", 'am not', "isn't"], 0],
          ['Some', 'Would you like ___ bread?', 'Mahukah roti?', ['some', 'any', 'a', 'an'], 0],
          ['How many', 'How ___ eggs?', 'Berapa telur?', ['many', 'much', 'long', 'old'], 0],
          ['Drink', 'Drink plenty of clean ___ daily.', 'Minum banyak air bersih setiap hari.', ['water', 'bread', 'rice', 'fish'], 0],
        ],
      ],
      [
        'Weather',
        '🌦️',
        "It's {} today.",
        'cloudy~mendung~clouds;snowy~bersalji~snow falling;hot~panas~very warm;cold~sejuk~very cool;wet~basah~water;dry~kering~no water',
        [
          ['Weather', "What's the weather ___?", 'Bagaimana cuaca?', ['like', 'as', 'is', 'be'], 0],
          ['Today', "It's ___ today.", 'Mendung.', ['cloudy', 'cloud', 'clouds', 'clouding'], 0],
          ['Now', "Look! It's ___.", 'Sedang hujan.', ['raining', 'rain', 'rains', 'rained'], 0],
          ['Advice', '___ your coat.', 'Pakai kot.', ['Wear', 'Wears', 'Wearing', 'Wore'], 0],
        ],
      ],
      [
        'Jobs',
        '👩‍🚒',
        'He works as a {}.',
        'doctor~doktor~treats sick;nurse~jururawat~cares;teacher~guru~teaches;driver~pemandu~drives;baker~tukang roti~makes bread',
        [
          ['Job', 'What ___ he do?', 'Apa pekerjaan?', ['does', 'do', 'is', 'are'], 0],
          ['Article', "He's ___ doctor.", 'Seorang doktor.', ['a', 'an', 'the', 'some'], 0],
          ['Work', 'She ___ in hospital.', 'Bekerja di hospital.', ['works', 'work', 'working', 'worked'], 0],
          ['Question', '___ she work?', 'Adakah dia bekerja?', ['Does', 'Do', 'Is', 'Are'], 0],
        ],
      ],
      [
        'Free Time',
        '⚽',
        'I can {} well.',
        'swim~berenang~move in water;dance~menari~move to music;sing~menyanyi~make music;paint~melukis~make picture;play~bermain~for fun',
        [
          ['Can', 'I ___ swim well.', 'Boleh berenang.', ['can', "can't", 'am', 'do'], 0],
          ["Can't", 'I ___ dance.', 'Tak boleh.', ["can't", 'can', "don't", 'am not'], 0],
          ['Question', '___ you sing?', 'Boleh nyanyi?', ['Can', 'Do', 'Are', 'Is'], 0],
          ["Let's", "Let's ___ a picture!", 'Mari lukis!', ['paint', 'paints', 'painted', 'painting'], 0],
        ],
      ],
      [
        'Holidays',
        '🏖️',
        'We saw the {}.',
        'beach~pantai~sand by sea;sea~laut~big water;hotel~hotel~place to stay;tent~khemah~cloth shelter;boat~bot~on water',
        [
          ['Was', 'I ___ at beach.', 'Di pantai semalam.', ['was', 'were', 'is', 'am'], 0],
          ['Were', 'We ___ happy.', 'Sangat gembira.', ['were', 'was', 'are', 'is'], 0],
          ['Where', 'Where ___ you?', 'Di mana awak?', ['were', 'was', 'are', 'did'], 0],
          ['Describe', 'It ___ sunny.', 'Cuaca cerah.', ['was', 'were', 'is', 'are'], 0],
        ],
      ],
    ],
  ],
  [
    3,
    [
      [
        'My Home',
        '🏠',
        'There is a {} here.',
        'stairs~tangga~steps;balcony~balkoni~platform;garage~garaj~for car;cupboard~almari~storage;mirror~cermin~reflection',
        [
          ['There was', 'There ___ a mirror.', 'Ada cermin.', ['was', 'were', 'are', 'be'], 0],
          ['There were', 'There ___ two stairs.', 'Ada dua tangga.', ['were', 'was', 'is', 'be'], 0],
          ['Where', 'Where ___ the garage?', 'Di mana garaj?', ['was', 'were', 'are', 'do'], 0],
          ['Position', 'At ___ the top.', 'Di bahagian atas.', ['at', 'in', 'on', 'of'], 0],
        ],
      ],
      [
        'School Subjects',
        '📐',
        'My favourite is {}.',
        'Maths~Matematik~numbers;Science~Sains~nature;Art~Seni~pictures;Music~Muzik~sounds;English~Bahasa Inggeris~language',
        [
          ['Favourite', "What's your ___ subject?", 'Subjek kegemaran?', ['favourite', 'favourites', 'favour', 'favouring'], 0],
          ['Good at', "I'm good ___ Maths.", 'Pandai Matematik.', ['at', 'in', 'on', 'of'], 0],
          ['Have', 'We ___ Science on Monday.', 'Ada Sains Isnin.', ['have', 'has', 'having', 'had'], 0],
          ['Question', '___ you like Art?', 'Suka Seni?', ['Do', 'Does', 'Are', 'Is'], 0],
        ],
      ],
      [
        'Weekend Fun',
        '🎡',
        'Yesterday I {}.',
        'visit~melawat~go and see;play~bermain~for fun;help~membantu~make easier;watch~menonton~look at;cook~memasak~make food',
        [
          ['Past', 'Yesterday I ___ grandma.', 'Melawat nenek.', ['visited', 'visit', 'visits', 'visiting'], 0],
          ['Past', 'We ___ football.', 'Bermain bola.', ['played', 'play', 'plays', 'playing'], 0],
          ['Did', '___ you tidy room?', 'Mengemas bilik?', ['Did', 'Do', 'Does', 'Was'], 0],
          ['Answer', 'Yes, I ___.', 'Ya.', ['did', 'do', 'does', 'was'], 0],
        ],
      ],
      [
        'Food & Drink',
        '🥤',
        "I'd like some {}.",
        'noodles~mi~long pasta;cereal~bijirin~breakfast;honey~madu~from bees;jam~jem~fruit spread;butter~mentega~from cream',
        [
          ['Some', 'There is ___ honey.', 'Ada madu.', ['some', 'any', 'a', 'an'], 0],
          ['Any', "There isn't ___ butter.", 'Tiada mentega.', ['any', 'some', 'a', 'many'], 0],
          ['Much', 'How ___ juice?', 'Berapa jus?', ['much', 'many', 'long', 'old'], 0],
          ['Many', 'How ___ noodles?', 'Berapa mi?', ['many', 'much', 'long', 'far'], 0],
        ],
      ],
      [
        'Wild World',
        '🌿',
        'The {} is beautiful.',
        'desert~padang pasir~sandy;jungle~hutan tebal~thick forest;ocean~lautan~largest water;cave~gua~hollow in rock',
        [
          ['Comparative', 'Ocean is ___ than lake.', 'Lebih besar.', ['bigger', 'big', 'biggest', 'more big'], 0],
          ['Superlative', 'Desert is the ___.', 'Paling kering.', ['driest', 'drier', 'dry', 'most dry'], 0],
          ['As...as', 'As dark ___ night.', 'Gelap seperti malam.', ['as', 'than', 'like', 'so'], 0],
          ['Comparative', 'Cliff is ___ than hill.', 'Lebih tinggi.', ['higher', 'high', 'highest', 'more high'], 0],
        ],
      ],
      [
        'Getting Around',
        '🚌',
        'I go by {}.',
        'bus~bas~for many people;car~kereta~small vehicle;boat~bot~on water;train~kereta api~on rails;plane~pesawat udara~in air;bicycle~basikal~two-wheel ride;aeroplane~kapal terbang~flies in the sky',
        [
          ['Going to', "I'm ___ to take boat.", 'Akan naik bot.', ['going', 'go', 'goes', 'gone'], 0],
          ['How', 'How do you ___ to school?', 'Bagaimana ke sekolah?', ['come', 'comes', 'coming', 'came'], 0],
          ['By', 'We travel ___ bus.', 'Naik bas.', ['by', 'on', 'in', 'at'], 0],
          ['Takes', 'It ___ ten minutes.', 'Ambil 10 minit.', ['takes', 'take', 'taking', 'took'], 0],
          ['Transport', 'I ride my ___ to the park.', 'Saya menunggang basikal ke taman.', ['bicycle', 'boat', 'bus', 'train'], 0],
          ['Transport', 'The ___ flies above the clouds.', 'Kapal terbang terbang di atas awan.', ['aeroplane', 'bicycle', 'car', 'bus'], 0],
        ],
      ],
      [
        'Around Town',
        '🧭',
        'Visit the {}.',
        'chemist~farmasi~medicine;cafe~kafe~drinks;bank~bank~keeps money;station~stesen~trains stop',
        [
          ['Must', 'You ___ look left and right.', 'Mesti pandang.', ['must', "mustn't", "can't", "don't"], 0],
          ["Mustn't", 'You ___ run inside.', 'Jangan berlari.', ["mustn't", 'must', 'can', 'should'], 0],
          ['Where', 'Excuse me, ___ is bank?', 'Di mana bank?', ['where', 'what', 'who', 'when'], 0],
          ['Turn', 'Turn ___ at square.', 'Belok kiri.', ['left', 'leave', 'leftly', 'leaving'], 0],
        ],
      ],
      [
        'Feel Better',
        '❤️',
        "I've got a {}.",
        'headache~sakit kepala~pain in head;toothache~sakit gigi~pain in tooth;cold~selesema~runny nose;cough~batuk~air pushed',
        [
          ['Matter', "What's the ___?", 'Apa masalahnya?', ['matter', 'matters', 'mattering', 'mattered'], 0],
          ['Got', "I've ___ a headache.", 'Sakit kepala.', ['got', 'get', 'have', 'has'], 0],
          ['Should', 'You ___ see doctor.', 'Patut jumpa doktor.', ['should', "shouldn't", "mustn't", "don't"], 0],
          ["Shouldn't", 'You ___ eat sweets.', 'Jangan gula.', ["shouldn't", 'should', 'must', 'do'], 0],
        ],
      ],
      [
        'Celebrations',
        '🎊',
        'We always have a {}.',
        'birthday~hari lahir~day born;wedding~perkahwinan~marriage;candle~lilin~wax light;present~hadiah~a gift',
        [
          ['Always', 'We ___ sing.', 'Selalu menyanyi.', ['always', 'never', 'not', "don't"], 0],
          ['Never', 'She ___ arrives late.', 'Tidak pernah lewat.', ['never', 'nevers', 'not', 'no'], 0],
          ['When', '___ is your birthday?', 'Bila hari lahir?', ['When', 'Where', 'Who', 'Why'], 0],
          ['Usually', 'We usually ___ presents.', 'Biasanya beri.', ['give', 'gives', 'giving', 'gave'], 0],
        ],
      ],
    ],
  ],
  [
    4,
    [
      [
        'Daily Life',
        '🕗',
        'I {} get up early.',
        'usually~biasanya~most of time;sometimes~kadang-kadang~now and then;never~tidak pernah~at no time;always~sentiasa~every time;early~awal~before usual',
        [
          ['Adverb', 'He ___ plays.', 'Biasanya bermain.', ['usually', 'usual', 'use', 'using'], 0],
          ['Third person', 'She ___ up at six.', 'Bangun pukul 6.', ['gets', 'get', 'getting', 'got'], 0],
          ['Often', 'How ___ swim?', 'Berapa kerap?', ['often', 'many', 'much', 'long'], 0],
          ['Never', "I'm ___ late.", 'Tidak pernah lewat.', ['never', 'ever', 'always', 'not'], 0],
        ],
      ],
      [
        'Sport & Hobbies',
        '🏅',
        'I enjoy {}.',
        'football~bola sepak~sport;cycling~berbasikal~riding bike;karate~karate~martial art;reading~membaca~books;swimming~berenang~in water',
        [
          ['Present perfect', "I've ___ chess.", 'Telah main catur.', ['played', 'play', 'plays', 'playing'], 0],
          ['Enjoy + ing', 'I enjoy ___ basketball.', 'Suka bermain.', ['playing', 'play', 'plays', 'played'], 0],
          ['Good at', "She's good at ___.", 'Pandai gimnastik.', ['gymnastics', 'gymnastic', 'gymnast', 'gym'], 0],
          ['How long', 'How ___ trained?', 'Berapa lama?', ['long', 'many', 'much', 'often'], 0],
        ],
      ],
      [
        'Inventions',
        '💡',
        'The {} was invented.',
        'wheel~roda~round part;engine~enjin~makes power;battery~bateri~stores electricity;printer~pencetak~puts text',
        [
          ['Passive', 'The wheel ___ invented.', 'Roda dicipta.', ['was', 'were', 'is', 'are'], 0],
          ['Who', 'Who ___ light bulb?', 'Siapa mencipta?', ['invented', 'invent', 'invents', 'inventing'], 0],
          ['Made', 'It was ___ of metal.', 'Dibuat daripada logam.', ['made', 'make', 'makes', 'making'], 0],
          ['Passive plural', 'Batteries ___ used.', 'Digunakan.', ['are', 'is', 'was', 'be'], 0],
        ],
      ],
      [
        'Our Planet',
        '🌍',
        'Protect the {}.',
        'rainforest~hutan hujan~wet forest;drought~kemarau~no rain;flood~banjir~water covering;recycle~kitar semula~use again',
        [
          ['Will', 'The ice ___ melt.', 'Ais akan cair.', ['will', 'would', 'shall', 'is'], 0],
          ['If', 'If we recycle, we ___ waste less.', 'Kurang sisa.', ['will', 'would', 'did', 'are'], 0],
          ['Must', 'We ___ save water.', 'Mesti jimat air.', ['must', "mustn't", "can't", "don't"], 0],
          ['Should', 'You ___ turn off lights.', 'Patut tutup.', ['should', "shouldn't", "mustn't", "won't"], 0],
        ],
      ],
      [
        'Travel',
        '🧳',
        'Show your {}.',
        'passport~pasport~for travel;suitcase~beg pakaian~for clothes;departure~berlepas~leaving;arrival~ketibaan~reaching',
        [
          ['Past cont.', 'I ___ sleeping.', 'Sedang tidur.', ['was', 'were', 'am', 'is'], 0],
          ['While', '___ we waited.', 'Sementara menunggu.', ['While', 'When', 'If', 'Because'], 0],
          ['When', 'We were eating ___ bus came.', 'Apabila bas tiba.', ['when', 'while', 'if', 'so'], 0],
          ['Were', 'They ___ taking photos.', 'Sedang bergambar.', ['were', 'was', 'are', 'is'], 0],
        ],
      ],
      [
        'Cultures',
        '🎭',
        'The {} is our culture.',
        'festival~perayaan~celebration;custom~adat~usual way;language~bahasa~words;flag~bendera~country symbol',
        [
          ['Who', 'A guide is a person ___ shows.', 'Orang yang tunjuk.', ['who', 'which', 'where', 'when'], 0],
          ['Which', 'A flag is a symbol ___ represents.', 'Lambang yang mewakili.', ['which', 'who', 'where', 'whose'], 0],
          ['Where', 'A museum is a place ___ we see.', 'Tempat kita lihat.', ['where', 'which', 'who', 'when'], 0],
          ['That', "It's the song ___ we sing.", 'Lagu yang kita nyanyi.', ['that', 'who', 'where', 'when'], 0],
        ],
      ],
      [
        'Keep Fit',
        '🥗',
        'You need {}.',
        'protein~protein~builds body;vitamins~vitamin~in fruit;exercise~senaman~keep fit;sleep~tidur~rest',
        [
          ['If', 'If you eat well, you ___ feel strong.', 'Akan rasa kuat.', ['will', 'would', 'did', 'are'], 0],
          ['Should', 'You ___ drink water.', 'Patut minum air.', ['should', "shouldn't", "mustn't", "won't"], 0],
          ['Need', 'You need ___ sleep.', 'Perlu tidur.', ['to', 'for', 'of', 'at'], 0],
          ['Result', 'If skip meals, you ___ tired.', 'Akan letih.', ['will feel', 'would feel', 'felt', 'feeling'], 0],
        ],
      ],
      [
        'Staying in Touch',
        '📱',
        'I sent a {}.',
        'message~mesej~short note;email~e-mel~letter by computer;chat~berbual~talk;signal~isyarat~connection',
        [
          ['Ever', 'Have you ___ sent email?', 'Pernah hantar?', ['ever', 'never', 'yet', 'already'], 0],
          ['Already', "I've ___ replied.", 'Sudah balas.', ['already', 'yet', 'ever', 'never'], 0],
          ['Yet', "I haven't finished ___.", 'Belum selesai.', ['yet', 'already', 'ever', 'just'], 0],
          ['Just', 'She has ___ called.', 'Baru hubungi.', ['just', 'yet', 'ever', 'since'], 0],
        ],
      ],
      [
        'The Future',
        '🚀',
        'We will use a {}.',
        'robot~robot~machine;drone~dron~small flying;virtual~maya~by computer;chip~cip~electronic part',
        [
          ['Will', 'Robots ___ clean.', 'Robot akan bersih.', ['will', 'would', 'are', 'do'], 0],
          ["Won't", 'Cars ___ need petrol.', 'Tak perlu petrol.', ["won't", 'will', "don't", "aren't"], 0],
          ['Might', 'It ___ rain tomorrow.', 'Mungkin hujan.', ['might', 'must', 'shall', 'is'], 0],
          ['Think', 'I think people ___ live on Mars.', 'Akan tinggal.', ['will', 'would', 'are', 'were'], 0],
        ],
      ],
    ],
  ],
  [
    5,
    [
      [
        'Who Am I?',
        '🪞',
        'I am {}.',
        'confident~yakin~sure of ability;curious~ingin tahu~want to learn;generous~pemurah~happy to share;honest~jujur~telling truth;brave~berani~not afraid',
        [
          ['As', 'Describe myself ___ patient.', 'Sifatkan diri.', ['as', 'like', 'for', 'to'], 0],
          ['Used to', 'I ___ to be shy.', 'Dahulu pemalu.', ['used', 'use', 'uses', 'using'], 0],
          ['Who', "She's the friend ___ helps.", 'Kawan yang bantu.', ['who', 'which', 'where', 'whose'], 0],
          ['Adjective', 'A ___ person shares.', 'Pemurah kongsi.', ['generous', 'generate', 'generously', 'generosity'], 0],
        ],
      ],
      [
        'School Life',
        '🎓',
        'We have {}.',
        'timetable~jadual waktu~lesson times;project~projek~work over weeks;exam~peperiksaan~formal test;uniform~pakaian seragam~same clothes',
        [
          ['Been + ing', "I've been ___ for two hours.", 'Telah belajar.', ['studying', 'study', 'studied', 'studies'], 0],
          ['Since', "We've been here ___ Monday.", 'Sejak Isnin.', ['since', 'for', 'from', 'at'], 0],
          ['For', "She's worked ___ three hours.", 'Selama 3 jam.', ['for', 'since', 'from', 'at'], 0],
          ['Have', 'How long ___ you waited?', 'Berapa lama?', ['have', 'has', 'are', 'did'], 0],
        ],
      ],
      [
        'Science Lab',
        '🔬',
        'The {} shows results.',
        'experiment~eksperimen~a test;hypothesis~hipotesis~idea to test;data~data~facts collected;microscope~mikroskop~sees tiny',
        [
          ['Is', 'The data ___ recorded.', 'Data direkod.', ['is', 'are', 'was', 'be'], 0],
          ['Was', 'The result ___ written.', 'Ditulis pasukan.', ['was', 'were', 'is', 'be'], 0],
          ['Used', 'A microscope is ___ to see cells.', 'Digunakan.', ['used', 'use', 'using', 'uses'], 0],
          ['Called', 'This ___ a reaction.', 'Dipanggil.', ['is called', 'calls', 'calling', 'called'], 0],
        ],
      ],
      [
        'Wild Weather',
        '🌪️',
        'The {} hit the village.',
        'earthquake~gempa bumi~shaking;tsunami~tsunami~huge wave;hurricane~taufan~rotating storm;drought~kemarau~no rain',
        [
          ['Were', 'We ___ sleeping.', 'Sedang tidur.', ['were', 'was', 'are', 'is'], 0],
          ['When', 'The tree fell ___ storm hit.', 'Apabila ribut.', ['when', 'while', 'if', 'so'], 0],
          ['While', '___ it rained, we stayed in.', 'Ketika hujan.', ['While', 'When', 'Because', 'If'], 0],
          ['Went', 'The lights ___ out.', 'Lampu padam.', ['went', 'go', 'goes', 'going'], 0],
        ],
      ],
      [
        'Money Matters',
        '💰',
        'Save your {}.',
        'budget~bajet~spending plan;savings~simpanan~money kept;price~harga~what costs;discount~diskaun~lower price',
        [
          ['Would', 'If I had money, I ___ save it.', 'Akan simpan.', ['would', 'will', 'did', 'am'], 0],
          ['Were', "If I ___ you, I'd compare.", 'Jika saya awak.', ['were', 'was', 'am', 'be'], 0],
          ['Choose', "I'd ___ the cheaper one.", 'Pilih yang murah.', ['choose', 'chose', 'chosen', 'choosing'], 0],
          ['Wish', 'I wish I ___ more savings.', 'Harap ada lebih.', ['had', 'have', 'has', 'having'], 0],
        ],
      ],
      [
        'Media',
        '📺',
        'I read the {}.',
        'headline~tajuk berita~news title;article~artikel~piece of writing;advert~iklan~notice that sells;podcast~podcast~audio show',
        [
          ['Was', 'She said she ___ tired.', 'Dia kata letih.', ['was', 'is', 'are', 'be'], 0],
          ['Told', 'He ___ me the news.', 'Beritahu saya.', ['told', 'said', 'spoke', 'talked'], 0],
          ['If', 'She asked ___ I liked it.', 'Tanya sama ada.', ['if', 'that', 'what', 'which'], 0],
          ['Is', 'They say it ___ good.', 'Kata ia bagus.', ['is', 'was', 'were', 'be'], 0],
        ],
      ],
      [
        'Champions',
        '🏆',
        'The {} blew the whistle.',
        'coach~jurulatih~trains team;referee~pengadil~judge in match;tournament~kejohanan~find winner;medal~pingat~metal award',
        [
          ['Must', 'He ___ be fit.', 'Pasti cergas.', ['must', 'might', "can't", "mustn't"], 0],
          ['Might', 'She ___ win.', 'Mungkin menang.', ['might', 'must', "can't", 'will not'], 0],
          ["Can't", 'That ___ be referee.', 'Bukan pengadil.', ["can't", 'must', 'might', 'should'], 0],
          ['Won', 'Our team won the ___.', 'Menang kejohanan.', ['tournament', 'tournaments', 'tour', 'tourney'], 0],
        ],
      ],
      [
        'One World',
        '🤝',
        'We support the {}.',
        'charity~kebajikan~helps people;volunteer~sukarelawan~no pay;fairness~keadilan~treating equal;rights~hak~what all should have',
        [
          ['To', 'I want ___ help.', 'Mahu bantu.', ['to', 'for', 'of', 'at'], 0],
          ['Ing', 'I enjoy ___ others.', 'Suka bantu.', ['helping', 'help', 'helps', 'helped'], 0],
          ['Ing', "She's interested in ___.", 'Berminat sukarela.', ['volunteering', 'volunteer', 'volunteers', 'volunteered'], 0],
          ['Ing', "He's good at ___ money.", 'Pandai kumpul wang.', ['raising', 'raise', 'raises', 'raised'], 0],
        ],
      ],
      [
        'Dream Jobs',
        '🛠️',
        'I hope to be an {}.',
        'architect~arkitek~designs buildings;surgeon~pakar bedah~operates;journalist~wartawan~writes news;programmer~pengatur cara~writes code',
        [
          ['Going', "I'm ___ to study medicine.", 'Akan belajar.', ['going', 'go', 'goes', 'gone'], 0],
          ['To be', 'I hope ___ an architect.', 'Harap jadi arkitek.', ['to be', 'being', 'be', 'been'], 0],
          ['To study', 'She plans ___ abroad.', 'Rancang belajar.', ['to study', 'studying', 'study', 'studied'], 0],
          ['Will', 'I ___ work hard.', 'Akan usaha.', ['will', 'would', 'am', 'do'], 0],
        ],
      ],
    ],
  ],
  [
    6,
    [
      [
        'Me & Others',
        '🧠',
        '{} builds a team.',
        'empathy~empati~understanding feelings;resilience~daya tahan~recovering;identity~identiti~who you are;loyalty~kesetiaan~staying faithful',
        [
          ['Were', 'I wish I ___ more patient.', 'Harap lebih sabar.', ['were', 'am', 'was being', 'be'], 0],
          ['Were', 'If only I ___ braver.', 'Kalaulah berani.', ['were', 'am', 'is', 'be'], 0],
          ['Rather', "I'd rather ___ than argue.", 'Lebih suka dengar.', ['listen', 'listening', 'listened', 'listens'], 0],
          ['Noun', 'Her ___ helped class.', 'Empatinya bantu.', ['empathy', 'empathic', 'empathise', 'empathetic'], 0],
        ],
      ],
      [
        'Learning',
        '📚',
        'Good {} needs practice.',
        'knowledge~pengetahuan~what you know;skill~kemahiran~doing well;memory~ingatan~ability to remember;progress~kemajuan~getting better',
        [
          ['Had', 'He said he ___ finished.', 'Kata sudah selesai.', ['had', 'has', 'have', 'having'], 0],
          ['Was', 'She told me she ___ tired.', 'Beritahu letih.', ['was', 'is', 'are', 'be'], 0],
          ['Was', 'He asked if I ___ ready.', 'Tanya bersedia.', ['was', 'am', 'are', 'be'], 0],
          ['Would', 'They said they ___ come.', 'Kata akan datang.', ['would', 'will', 'shall', 'are'], 0],
        ],
      ],
      [
        'Big Ideas',
        '🧪',
        'The {} changed things.',
        'innovation~inovasi~new useful idea;prototype~prototaip~first model;patent~paten~right over invention;breakthrough~penemuan besar~important step',
        [
          ['Has', 'A chip ___ been invented.', 'Telah dicipta.', ['has', 'have', 'is', 'was'], 0],
          ['Was', 'The model ___ being tested.', 'Sedang diuji.', ['was', 'were', 'is', 'be'], 0],
          ['By', 'AI stands ___ intelligence.', 'AI bermaksud.', ['for', 'from', 'of', 'at'], 0],
          ['Made', 'Prototype was ___ by students.', 'Dibuat oleh murid.', ['made', 'make', 'makes', 'making'], 0],
        ],
      ],
      [
        'Sustainability',
        '🌱',
        'We must {}.',
        'conserve~pelihara~protect;reduce~kurangkan~use less;reuse~guna semula~use again;recycle~kitar semula~use materials again',
        [
          ['Must', 'We ___ save water.', 'Mesti jimat.', ['must', "mustn't", "can't", "don't"], 0],
          ['Should', 'You ___ turn off.', 'Patut tutup.', ['should', "shouldn't", "mustn't", "won't"], 0],
          ['Can', 'We ___ use less.', 'Boleh kurangkan.', ['can', "can't", 'could', 'must'], 0],
          ['Need', 'We ___ to act.', 'Perlu bertindak.', ['need', 'needs', 'needing', 'needed'], 0],
        ],
      ],
      [
        'Technology',
        '💻',
        '{} is changing the world.',
        'AI~AI~artificial intelligence;robotics~robotik~robots;biotechnology~bioteknologi~with living things;nanotechnology~nanoteknologi~at tiny scale',
        [
          ['Is', 'AI ___ becoming common.', 'AI menjadi biasa.', ['is', 'are', 'was', 'were'], 0],
          ['Has', 'It ___ advanced quickly.', 'Telah maju.', ['has', 'have', 'is', 'was'], 0],
          ['Will', 'Robots ___ help us.', 'Robot akan bantu.', ['will', 'would', 'are', 'do'], 0],
          ['Are', 'These technologies ___ new.', 'Teknologi baru.', ['are', 'is', 'was', 'were'], 0],
        ],
      ],
      [
        'Global Citizens',
        '🌍',
        'We are {}.',
        'citizens~warganegara~people of country;responsible~bertanggungjawab~do duty;diverse~pelbagai~different;united~bersatu~together',
        [
          ['Are', 'We ___ global citizens.', 'Kita warganegara global.', ['are', 'is', 'was', 'were'], 0],
          ['Being', 'We enjoy ___ diverse.', 'Suka pelbagai.', ['being', 'be', 'been', 'was'], 0],
          ['Should', 'We ___ help others.', 'Patut bantu lain.', ['should', "shouldn't", "mustn't", "won't"], 0],
          ['Can', 'Anyone ___ make a difference.', 'Sesiapa boleh ubah.', ['can', 'could', 'will', 'shall'], 0],
        ],
      ],
      [
        'Leadership',
        '👑',
        'A good leader {}.',
        'listens~mendengar~hear carefully;inspires~inspirasi~give hope;decides~membuat keputusan~make choices;supports~menyokong~help others',
        [
          ['Listens', 'A leader ___ carefully.', 'Dengar dengan teliti.', ['listens', 'listen', 'listening', 'listened'], 0],
          ['Inspires', 'She ___ her team.', 'Inspirasi pasukan.', ['inspires', 'inspire', 'inspired', 'inspiring'], 0],
          ['Decides', 'He ___ quickly.', 'Buat keputusan cepat.', ['decides', 'decide', 'deciding', 'decided'], 0],
          ['Supports', 'They ___ each other.', 'Sokong satu sama lain.', ['support', 'supports', 'supporting', 'supported'], 0],
        ],
      ],
      [
        'Values',
        '💎',
        'We show {}.',
        'respect~hormat~treat politely;honesty~kejujuran~tell truth;kindness~kebaikan~be nice;fairness~keadilan~equal',
        [
          ['Show', 'We ___ respect.', 'Kita tunjuk hormat.', ['show', 'shows', 'showing', 'showed'], 0],
          ['Value', 'We ___ honesty.', 'Kita hargai kejujuran.', ['value', 'values', 'valued', 'valuing'], 0],
          ['Practice', 'We ___ kindness.', 'Kita amal kebaikan.', ['practice', 'practices', 'practiced', 'practicing'], 0],
          ['Believe', 'We ___ in fairness.', 'Kita percaya keadilan.', ['believe', 'believes', 'believed', 'believing'], 0],
        ],
      ],
      [
        'Future',
        '🚀',
        'Tomorrow will bring {}.',
        'opportunities~peluang~chances;challenges~cabaran~difficulties;growth~pertumbuhan~getting better;success~kejayaan~achieving goals',
        [
          ['Will', 'Tomorrow ___ bring chances.', 'Esok bawa peluang.', ['will', 'would', 'are', 'do'], 0],
          ['Brings', 'Hard work ___ success.', 'Kerja keras bawa kejayaan.', ['brings', 'bring', 'bringing', 'brought'], 0],
          ['Needs', 'Success ___ effort.', 'Kejayaan perlukan usaha.', ['needs', 'need', 'needing', 'needed'], 0],
          ['Grows', 'Confidence ___ with practice.', 'Keyakinan tumbuh.', ['grows', 'grow', 'growing', 'grew'], 0],
        ],
      ],
    ],
  ],
];

export const EXTRA_DSKP_DECKS: Deck[] = RAW_DSKP_EXTRA.map((item, idx) => {
  const hue = buildHue(idx);
  const words = parseVocab(item.id, item.vocab);
  return {
    id: item.id,
    title: item.title,
    description: `DSKP Teras Tahun ${item.year} · ${words.length} perkataan asas berserta latihan bina ayat.`,
    year: item.year,
    theme: themeForYear(item.year),
    cefrLevel: cefrForYear(item.year),
    curriculum: 'DSKP',
    unitTag: `DSKP T${item.year}`,
    sentenceQuestions: parseQuestions(item.id, item.qs),
    icon: item.icon,
    gradient: hue.gradient,
    accent: hue.accent,
    words,
  };
});

export const SUPER_MINDS_DECKS: Deck[] = [
  ...RAW_SM1.map((item, idx) => {
    const hue = buildHue(idx + 1);
    const words = parseVocab(item.id, item.vocab);
    return {
      id: item.id,
      title: item.title,
      description: `Super Minds 1 (Tahun 1) · ${words.length} perkataan & bina ayat asas.`,
      year: 1 as YearLevel,
      theme: themeForYear(1),
      cefrLevel: cefrForYear(1),
      curriculum: 'Super Minds' as const,
      unitTag: 'SM1',
      sentenceQuestions: parseQuestions(item.id, item.qs),
      icon: item.icon,
      gradient: hue.gradient,
      accent: hue.accent,
      words,
    };
  }),
  ...RAW_SMX.flatMap(([year, units]) =>
    units.map((u, idx) => {
      const id = `sm${year}-${idx}`;
      const hue = buildHue(year + idx);
      const [title, icon, template, packedVocab, rawQs] = u;
      const words = parseVocab(id, packedVocab, template);
      return {
        id,
        title,
        description: `Super Minds ${year} (Tahun ${year}) · ${words.length} kata & ${rawQs.length} soalan bina ayat.`,
        year,
        theme: themeForYear(year),
        cefrLevel: cefrForYear(year),
        curriculum: 'Super Minds' as const,
        unitTag: `SM${year}`,
        sentenceTemplate: template,
        sentenceQuestions: parseQuestions(id, rawQs),
        icon,
        gradient: hue.gradient,
        accent: hue.accent,
        words,
      };
    })
  ),
];
