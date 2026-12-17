import type { Deck, VocabWord } from '../types/vocab';
import { resolveSvgSceneKey } from './pixarSvgArt';

export interface PixarAsset {
  src: string;
  svgKey?: string;
  fallbackSrc?: string;
  fallbackSvgKey?: string;
  alt: string;
}

const FLUENT_CDN = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/';
const SKIN_TONE_DEFAULT_FOLDERS = new Set([
  'Nose',
  'Ear',
  'Raised hand',
  'Foot',
  'Woman',
  'Man',
  'Girl',
  'Boy',
  'Old woman',
  'Old man',
]);
const FOLDER_RENAMES: Record<string, string> = {
  'Red triangle pointed up': 'Red triangle',
};

export function fluent3dUrl(folderName: string): string {
  const folder = FOLDER_RENAMES[folderName] ?? folderName;
  const slug = folder.toLowerCase().replace(/ /g, '_');
  if (SKIN_TONE_DEFAULT_FOLDERS.has(folder)) {
    return `${FLUENT_CDN}${encodeURIComponent(folder)}/Default/3D/${slug}_3d_default.png`;
  }
  return `${FLUENT_CDN}${encodeURIComponent(folder)}/3D/${slug}_3d.png`;
}

export const PIXAR_MASCOTS = {
  trophy: {
    src: fluent3dUrl('Trophy'),
    fallbackSrc: '/src/assets/images/mascot_trophy_3d_1797473014523.jpg',
    fallbackSvgKey: 'trophy',
    alt: 'Ilustrasi 3D trofi emas gaya animasi Fluent Pixar',
  },
  star: {
    src: fluent3dUrl('Star'),
    fallbackSvgKey: 'star',
    alt: 'Ilustrasi 3D bintang ceria gaya animasi Fluent Pixar',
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

export const WORD_PIXAR_ART: Record<string, PixarAsset> = {
  // Tahun 1: At School & Classroom (diganti dengan aset Fluent 3D + SVG khas)
  'y1c-1': { src: '/src/assets/images/words/y1c-1.jpg', alt: 'Ilustrasi 3D Pixar pensel kayu kuning' },
  'y1c-2': {
    src: '',
    svgKey: 'rubber',
    fallbackSrc: '/src/assets/images/words/y1c-2.jpg',
    alt: 'Ilustrasi 3D pemadam getah pastel (rubber)',
  },
  'y1c-3': {
    src: fluent3dUrl('Straight ruler'),
    fallbackSrc: '/src/assets/images/words/y1c-3.jpg',
    fallbackSvgKey: 'ruler',
    alt: 'Ilustrasi 3D Fluent pembaris lurus (ruler)',
  },
  'y1c-4': {
    src: fluent3dUrl('Notebook'),
    fallbackSrc: '/src/assets/images/words/y1c-4.jpg',
    fallbackSvgKey: 'notebook',
    alt: 'Ilustrasi 3D Fluent buku nota (notebook)',
  },
  'y1c-5': {
    src: '',
    svgKey: 'desk',
    fallbackSrc: '/src/assets/images/words/y1c-5.jpg',
    alt: 'Ilustrasi 3D meja murid dengan buku dan pensel (desk)',
  },
  'y1c-6': {
    src: fluent3dUrl('Chair'),
    fallbackSrc: '/src/assets/images/words/y1c-6.jpg',
    fallbackSvgKey: 'chair',
    alt: 'Ilustrasi 3D Fluent kerusi bilik darjah (chair)',
  },
  'y1c-7': {
    src: fluent3dUrl('Clutch bag'),
    fallbackSrc: '/src/assets/images/words/y1c-7.jpg',
    fallbackSvgKey: 'pencilcase',
    alt: 'Ilustrasi 3D Fluent kotak pensel berzip (pencil case)',
  },
  'y1c-8': { src: '/src/assets/images/words/y1c-8.jpg', alt: 'Ilustrasi 3D Pixar pengasah pensel biru' },

  // Tahun 1: Pet Show & Colours
  'y1p-1': { src: '/src/assets/images/words/y1p-1.jpg', alt: 'Ilustrasi 3D Pixar anak kucing oren comel' },
  'y1p-2': { src: '/src/assets/images/words/y1p-2.jpg', alt: 'Ilustrasi 3D Pixar katak hijau ceria' },
  'y1p-3': { src: '/src/assets/images/words/y1p-3.jpg', alt: 'Ilustrasi 3D Pixar labah-labah kecil mesra bermata besar' },
  'y1p-4': { src: '/src/assets/images/words/y1p-4.jpg', alt: 'Ilustrasi 3D Pixar anak itik kuning berbulu lembut' },
  'y1p-5': { src: '/src/assets/images/words/y1p-5.jpg', alt: 'Ilustrasi 3D Pixar cicak hijau comel tersenyum' },
  'y1p-6': {
    src: fluent3dUrl('Elephant'),
    fallbackSrc: '/src/assets/images/words/y1p-6.jpg',
    fallbackSvgKey: 'elephant',
    alt: 'Ilustrasi 3D Fluent gajah kelabu (elephant)',
  },
  'y1p-7': {
    src: fluent3dUrl('Rabbit face'),
    fallbackSrc: '/src/assets/images/words/y1p-7.jpg',
    fallbackSvgKey: 'rabbit',
    alt: 'Ilustrasi 3D Fluent arnab comel (rabbit)',
  },
  'y1p-8': { src: '/src/assets/images/words/y1p-8.jpg', alt: 'Ilustrasi 3D Pixar kura-kura hijau bercengkerang corak' },

  // Tahun 2: Free Time & Weekdays
  'y2f-1': { src: '/src/assets/images/words/y2f-1.jpg', alt: 'Ilustrasi 3D Pixar kalendar pagi hari Isnin bersama matahari' },
  'y2f-2': { src: '/src/assets/images/words/y2f-2.jpg', alt: 'Ilustrasi 3D Pixar raket dan bulu tangkis aktiviti petang Rabu' },
  'y2f-3': { src: '/src/assets/images/words/y2f-3.jpg', alt: 'Ilustrasi 3D Pixar himpunan buku cerita bacaan hari Jumaat' },
  'y2f-4': { src: '/src/assets/images/words/y2f-4.jpg', alt: 'Ilustrasi 3D Pixar kanak-kanak berenang dengan gogal biru' },
  'y2f-5': { src: '/src/assets/images/words/y2f-5.jpg', alt: 'Ilustrasi 3D Pixar kanak-kanak berbasikal merah memakai topi keledar' },
  'y2f-6': { src: '/src/assets/images/words/y2f-6.jpg', alt: 'Ilustrasi 3D Pixar palet warna kayu dan berus lukisan' },
  'y2f-7': { src: '/src/assets/images/words/y2f-7.jpg', alt: 'Ilustrasi 3D Pixar piano besar hitam berkilat bersama bangku' },
  'y2f-8': { src: '/src/assets/images/words/y2f-8.jpg', alt: 'Ilustrasi 3D Pixar keluarga melawat datuk dan nenek pada hujung minggu' },

  // Tahun 2: The Old House & Rooms
  'y2h-1': { src: '/src/assets/images/words/y2h-1.jpg', alt: 'Ilustrasi 3D Pixar ruang dapur rumah yang kemas dan hangat' },
  'y2h-2': { src: '/src/assets/images/words/y2h-2.jpg', alt: 'Ilustrasi 3D Pixar bilik tidur dengan katil ungu selesa' },
  'y2h-3': { src: '/src/assets/images/words/y2h-3.jpg', alt: 'Ilustrasi 3D Pixar bilik mandi dengan tab mandi dan singki' },
  'y2h-4': { src: '/src/assets/images/words/y2h-4.jpg', alt: 'Ilustrasi 3D Pixar ruang tamu dengan sofa biru dan lampu' },
  'y2h-5': { src: '/src/assets/images/words/y2h-5.jpg', alt: 'Ilustrasi 3D Pixar tangga kayu dua tingkat di dalam rumah' },
  'y2h-6': { src: '/src/assets/images/words/y2h-6.jpg', alt: 'Ilustrasi 3D Pixar almari kayu terbuka berisi pinggan dan cawan' },
  'y2h-7': { src: '/src/assets/images/words/y2h-7.jpg', alt: 'Ilustrasi 3D Pixar bilik bawah tanah batu bersama kotak simpanan' },
  'y2h-8': { src: '/src/assets/images/words/y2h-8.jpg', alt: 'Ilustrasi 3D Pixar taman rumah penuh bunga mawar merah jambu dan penyiram' },

  // Tahun 3: Every Day & Routines
  'y3e-1': { src: '/src/assets/images/words/y3e-1.jpg', alt: 'Ilustrasi 3D Pixar kanak-kanak bangun tidur dan menggeliat di tepi katil' },
  'y3e-2': { src: '/src/assets/images/words/y3e-2.jpg', alt: 'Ilustrasi 3D Pixar kanak-kanak memberus gigi bersama ubat gigi' },
  'y3e-3': { src: '/src/assets/images/words/y3e-3.jpg', alt: 'Ilustrasi 3D Pixar sepinggan nasi lemak sebagai sarapan pagi' },
  'y3e-4': { src: '/src/assets/images/words/y3e-4.jpg', alt: 'Ilustrasi 3D Pixar anggota bomba bertopi merah memegang hos air' },
  'y3e-5': { src: '/src/assets/images/words/y3e-5.jpg', alt: 'Ilustrasi 3D Pixar doktor gigi mesra memegang berus gigi dan model gigi' },
  'y3e-6': { src: '/src/assets/images/words/y3e-6.jpg', alt: 'Ilustrasi 3D Pixar penyelamat pantai membawa pelampung oren' },
  'y3e-7': { src: '/src/assets/images/words/y3e-7.jpg', alt: 'Ilustrasi 3D Pixar meja belajar dengan buku latihan dan lampu belajar' },
  'y3e-8': { src: '/src/assets/images/words/y3e-8.jpg', alt: 'Ilustrasi 3D Pixar pakaian seragam sekolah kemas di penyangkut baju' },

  // Tahun 3: Year In, Year Out
  'y3s-1': { src: '/src/assets/images/words/y3s-1.jpg', alt: 'Ilustrasi 3D Pixar pokok bunga sakura mekar pada musim bunga' },
  'y3s-2': { src: '/src/assets/images/words/y3s-2.jpg', alt: 'Ilustrasi 3D Pixar payung pantai, aiskrim dan cermin mata musim panas' },
  'y3s-3': { src: '/src/assets/images/words/y3s-3.jpg', alt: 'Ilustrasi 3D Pixar pokok daun jingga gugur pada musim luruh' },
  'y3s-4': { src: '/src/assets/images/words/y3s-4.jpg', alt: 'Ilustrasi 3D Pixar orang salji berskaf merah dikelilingi salji musim sejuk' },
  'y3s-5': { src: '/src/assets/images/words/y3s-5.jpg', alt: 'Ilustrasi 3D Pixar wau tradisional terbang tinggi ketika cuaca berangin' },
  'y3s-6': { src: '/src/assets/images/words/y3s-6.jpg', alt: 'Ilustrasi 3D Pixar awan mendung melindungi matahari tersenyum' },
  'y3s-7': { src: '/src/assets/images/words/y3s-7.jpg', alt: 'Ilustrasi 3D Pixar awan ribut petir dengan kilat kuning dan hujan' },
  'y3s-8': { src: '/src/assets/images/words/y3s-8.jpg', alt: 'Ilustrasi 3D Pixar cahaya matahari terik menyinari padang bunga hijau' },

  // Tahun 4: Eating Right & Healthy
  'y4e-1': { src: '/src/assets/images/words/y4e-1.jpg', alt: 'Ilustrasi 3D Pixar telur dadar keju keemasan di atas pinggan putih' },
  'y4e-2': { src: '/src/assets/images/words/y4e-2.jpg', alt: 'Ilustrasi 3D Pixar timun hijau segar bersama hirisan bulat' },
  'y4e-3': { src: '/src/assets/images/words/y4e-3.jpg', alt: 'Ilustrasi 3D Pixar buah nanas kuning ranum berdaun hijau' },
  'y4e-4': { src: '/src/assets/images/words/y4e-4.jpg', alt: 'Ilustrasi 3D Pixar kotak minuman susu biru muda berstraw' },
  'y4e-5': { src: '/src/assets/images/words/y4e-5.jpg', alt: 'Ilustrasi 3D Pixar balang kaca berisi madu keemasan' },
  'y4e-6': { src: '/src/assets/images/words/y4e-6.jpg', alt: 'Ilustrasi 3D Pixar susunan biskut mentega di atas piring kecil' },
  'y4e-7': { src: '/src/assets/images/words/y4e-7.jpg', alt: 'Ilustrasi 3D Pixar semangkuk makanan berkhasiat brokoli, beri dan epal' },
  'y4e-8': { src: '/src/assets/images/words/y4e-8.jpg', alt: 'Ilustrasi 3D Pixar pencuci mulut tembikai dan puding buah manis' },

  // Tahun 4: Amazing Animals
  'y4a-1': { src: '/src/assets/images/words/y4a-1.jpg', alt: 'Ilustrasi 3D Pixar dinosaur hijau ceria di atas rumput' },
  'y4a-2': { src: '/src/assets/images/words/y4a-2.jpg', alt: 'Ilustrasi 3D Pixar badak air besar di sebelah batu berat' },
  'y4a-3': { src: '/src/assets/images/words/y4a-3.jpg', alt: 'Ilustrasi 3D Pixar buaya air masin yang berbahaya di paya' },
  'y4a-4': { src: '/src/assets/images/words/y4a-4.jpg', alt: 'Ilustrasi 3D Pixar ikan lumba-lumba pintar melompat di lautan' },
  'y4a-5': { src: '/src/assets/images/words/y4a-5.jpg', alt: 'Ilustrasi 3D Pixar kuku tajam helang mencengkam dahan pokok' },
  'y4a-6': { src: '/src/assets/images/words/y4a-6.jpg', alt: 'Ilustrasi 3D Pixar bulu pelepah burung merak biru kehijauan' },
  'y4a-7': { src: '/src/assets/images/words/y4a-7.jpg', alt: 'Ilustrasi 3D Pixar rangka fosil haiwan pupus di muzium' },
  'y4a-8': { src: '/src/assets/images/words/y4a-8.jpg', alt: 'Ilustrasi 3D Pixar orang utan di dalam habitat hutan hujan tropika' },

  // Tahun 5: Towns & Cities
  'y5t-1': { src: '/src/assets/images/words/y5t-1.jpg', alt: 'Ilustrasi 3D Pixar tugu peringatan gangsa di atas tapak batu' },
  'y5t-2': { src: '/src/assets/images/words/y5t-2.jpg', alt: 'Ilustrasi 3D Pixar bangunan pencakar langit berkembar moden' },
  'y5t-3': { src: '/src/assets/images/words/y5t-3.jpg', alt: 'Ilustrasi 3D Pixar bangunan perpustakaan awam bermodel buku terbuka' },
  'y5t-4': { src: '/src/assets/images/words/y5t-4.jpg', alt: 'Ilustrasi 3D Pixar jambatan gantung panjang merentasi laut biru' },
  'y5t-5': { src: '/src/assets/images/words/y5t-5.jpg', alt: 'Ilustrasi 3D Pixar dataran bandar indah bersama air pancut' },
  'y5t-6': { src: '/src/assets/images/words/y5t-6.jpg', alt: 'Ilustrasi 3D Pixar pasar malam bandar yang meriah dan sesak pengunjung' },
  'y5t-7': { src: '/src/assets/images/words/y5t-7.jpg', alt: 'Ilustrasi 3D Pixar stesen pengangkutan moden bersama kereta api laju' },
  'y5t-8': { src: '/src/assets/images/words/y5t-8.jpg', alt: 'Ilustrasi 3D Pixar pelabuhan dengan bot nelayan dan rumah api' },

  // Tahun 5: Wild Life & Conservation
  'y5w-1': { src: '/src/assets/images/words/y5w-1.jpg', alt: 'Ilustrasi 3D Pixar harimau Malaya spesis terancam di atas batu hutan' },
  'y5w-2': { src: '/src/assets/images/words/y5w-2.jpg', alt: 'Ilustrasi 3D Pixar unta menyesuaikan diri berjalan di gurun pasir panas' },
  'y5w-3': { src: '/src/assets/images/words/y5w-3.jpg', alt: 'Ilustrasi 3D Pixar beruang kutub bertahan hidup di atas bongkah ais' },
  'y5w-4': { src: '/src/assets/images/words/y5w-4.jpg', alt: 'Ilustrasi 3D Pixar makhluk tenuk Malaya berjalan di rimba hijau' },
  'y5w-5': { src: '/src/assets/images/words/y5w-5.jpg', alt: 'Ilustrasi 3D Pixar pencemaran plastik laut dan asap kilang' },
  'y5w-6': { src: '/src/assets/images/words/y5w-6.jpg', alt: 'Ilustrasi 3D Pixar perisai hijau berkilau melindungi pokok hutan' },
  'y5w-7': { src: '/src/assets/images/words/y5w-7.jpg', alt: 'Ilustrasi 3D Pixar burung hantu pemangsa waktu malam terbang senyap' },
  'y5w-8': { src: '/src/assets/images/words/y5w-8.jpg', alt: 'Ilustrasi 3D Pixar pusat perlindungan hidupan liar dengan bayi orang utan' },

  // Tahun 6: Life-Saving Emergencies
  'y6e-1': { src: '/src/assets/images/words/y6e-1.jpg', alt: 'Ilustrasi 3D Pixar lampu siren kecemasan merah menyala terang' },
  'y6e-2': { src: '/src/assets/images/words/y6e-2.jpg', alt: 'Ilustrasi 3D Pixar van ambulans perubatan putih dan merah' },
  'y6e-3': { src: '/src/assets/images/words/y6e-3.jpg', alt: 'Ilustrasi 3D Pixar anggota penyelamat membaling pelampung dari bot' },
  'y6e-4': { src: '/src/assets/images/words/y6e-4.jpg', alt: 'Ilustrasi 3D Pixar petugas paramedik beruniform firus membawa beg ubat' },
  'y6e-5': { src: '/src/assets/images/words/y6e-5.jpg', alt: 'Ilustrasi 3D Pixar alat penggera asap siling berkelip merah' },
  'y6e-6': { src: '/src/assets/images/words/y6e-6.jpg', alt: 'Ilustrasi 3D Pixar murid berbaris teratur berpindah keluar ke tempat selamat' },
  'y6e-7': { src: '/src/assets/images/words/y6e-7.jpg', alt: 'Ilustrasi 3D Pixar peti pertolongan cemas lengkap dengan pembalut luka' },
  'y6e-8': { src: '/src/assets/images/words/y6e-8.jpg', alt: 'Ilustrasi 3D Pixar dewan tempat berlindung yang hangat ketika hujan lebat' },

  // Tahun 6: Cool Inventions & Tech
  'y6i-1': { src: '/src/assets/images/words/y6i-1.jpg', alt: 'Ilustrasi 3D Pixar tanglung suria ciptaan baharu bercahaya lembut' },
  'y6i-2': { src: '/src/assets/images/words/y6i-2.jpg', alt: 'Ilustrasi 3D Pixar model percubaan robot sains beroda comel' },
  'y6i-3': { src: '/src/assets/images/words/y6i-3.jpg', alt: 'Ilustrasi 3D Pixar panel suria menjana tenaga elektrik bercahaya kilat' },
  'y6i-4': { src: '/src/assets/images/words/y6i-4.jpg', alt: 'Ilustrasi 3D Pixar peranti pintar mudah alih berwarna moden' },
  'y6i-5': { src: '/src/assets/images/words/y6i-5.jpg', alt: 'Ilustrasi 3D Pixar kelalang sains dan tabung uji kaji berbuih' },
  'y6i-6': { src: '/src/assets/images/words/y6i-6.jpg', alt: 'Ilustrasi 3D Pixar mentol cekap tenaga berdaun hijau bersinar terang' },
  'y6i-7': { src: '/src/assets/images/words/y6i-7.jpg', alt: 'Ilustrasi 3D Pixar jurutera bertopi keselamatan kuning memegang pelan' },
  'y6i-8': { src: '/src/assets/images/words/y6i-8.jpg', alt: 'Ilustrasi 3D Pixar bumi lestari dikelilingi daun hijau dan turbin angin' },
};

const fluentAsset = (
  folderName: string,
  word: string,
  fallbackSvgKey: string,
  fallbackSrc?: string
): PixarAsset => ({
  src: fluent3dUrl(folderName),
  fallbackSvgKey,
  fallbackSrc,
  alt: `Ilustrasi 3D Fluent untuk ${word}`,
});

export const EXACT_WORD_TERM_MAP: Record<string, PixarAsset> = {
  // === 10 Unit (60 perkataan) daripada kod rujukan Padan Kata Fluent 3D ===
  // 1. At School & Classroom
  chair: fluentAsset('Chair', 'chair', 'chair', '/src/assets/images/words/y1c-6.jpg'),
  desk: {
    src: '',
    svgKey: 'desk',
    fallbackSrc: '/src/assets/images/words/y1c-5.jpg',
    alt: 'Ilustrasi 3D meja murid (desk)',
  },
  rubber: {
    src: '',
    svgKey: 'rubber',
    fallbackSrc: '/src/assets/images/words/y1c-2.jpg',
    alt: 'Ilustrasi 3D pemadam (rubber)',
  },
  eraser: {
    src: '',
    svgKey: 'rubber',
    fallbackSrc: '/src/assets/images/words/y1c-2.jpg',
    alt: 'Ilustrasi 3D pemadam (eraser)',
  },
  ruler: fluentAsset('Straight ruler', 'ruler', 'ruler', '/src/assets/images/words/y1c-3.jpg'),
  notebook: fluentAsset('Notebook', 'notebook', 'notebook', '/src/assets/images/words/y1c-4.jpg'),
  'pencil case': fluentAsset('Clutch bag', 'pencil case', 'pencilcase', '/src/assets/images/words/y1c-7.jpg'),

  // 2. Animals
  cat: fluentAsset('Cat face', 'cat', 'cat', '/src/assets/images/words/y1p-1.jpg'),
  dog: fluentAsset('Dog face', 'dog', 'dog'),
  bird: fluentAsset('Bird', 'bird', 'bird'),
  fish: fluentAsset('Fish', 'fish', 'fish'),
  rabbit: fluentAsset('Rabbit face', 'rabbit', 'rabbit', '/src/assets/images/words/y1p-7.jpg'),
  elephant: fluentAsset('Elephant', 'elephant', 'elephant', '/src/assets/images/words/y1p-6.jpg'),

  // 3. Fruits
  apple: fluentAsset('Red apple', 'apple', 'apple'),
  banana: fluentAsset('Banana', 'banana', 'banana'),
  orange: fluentAsset('Tangerine', 'orange', 'orange'),
  grapes: fluentAsset('Grapes', 'grapes', 'grapes'),
  watermelon: fluentAsset('Watermelon', 'watermelon', 'watermelon'),
  mango: fluentAsset('Mango', 'mango', 'mango'),

  // 4. My Body
  eye: fluentAsset('Eye', 'eye', 'eye'),
  nose: fluentAsset('Nose', 'nose', 'nose'),
  ear: fluentAsset('Ear', 'ear', 'ear'),
  mouth: fluentAsset('Mouth', 'mouth', 'mouth'),
  hand: fluentAsset('Raised hand', 'hand', 'hand'),
  foot: fluentAsset('Foot', 'foot', 'foot'),

  // 5. My Family
  mother: fluentAsset('Woman', 'mother', 'mother'),
  father: fluentAsset('Man', 'father', 'father'),
  sister: fluentAsset('Girl', 'sister', 'sister'),
  brother: fluentAsset('Boy', 'brother', 'brother'),
  grandmother: fluentAsset('Old woman', 'grandmother', 'grandmother'),
  grandfather: fluentAsset('Old man', 'grandfather', 'grandfather'),

  // 6. Food & Drinks
  bread: fluentAsset('Bread', 'bread', 'bread'),
  milk: fluentAsset('Glass of milk', 'milk', 'milk'),
  egg: fluentAsset('Cooking', 'egg', 'egg'),
  rice: fluentAsset('Cooked rice', 'rice', 'rice'),
  cake: fluentAsset('Shortcake', 'cake', 'cake'),
  water: fluentAsset('Droplet', 'water', 'water'),

  // 7. Toys
  ball: fluentAsset('Soccer ball', 'ball', 'ball'),
  'teddy bear': fluentAsset('Teddy bear', 'teddy bear', 'teddybear'),
  doll: fluentAsset('Nesting dolls', 'doll', 'doll'),
  kite: fluentAsset('Kite', 'kite', 'kite'),
  robot: fluentAsset('Robot', 'robot', 'robot'),
  'toy car': fluentAsset('Racing car', 'toy car', 'toycar'),

  // 8. Shapes
  circle: fluentAsset('Red circle', 'circle', 'circle'),
  square: fluentAsset('Blue square', 'square', 'square'),
  triangle: fluentAsset('Red triangle pointed up', 'triangle', 'triangle'),
  star: fluentAsset('Star', 'star', 'star'),
  heart: fluentAsset('Red heart', 'heart', 'heart'),
  rectangle: {
    src: '',
    svgKey: 'rectangle',
    alt: 'Ilustrasi 3D segi empat tepat (rectangle)',
  },

  // 9. Clothes
  shirt: fluentAsset('T-shirt', 'shirt', 'shirt'),
  hat: fluentAsset('Billed cap', 'hat', 'hat'),
  cap: fluentAsset('Billed cap', 'hat', 'hat'),
  shoes: fluentAsset('Running shoe', 'shoes', 'shoes'),
  socks: fluentAsset('Socks', 'socks', 'socks'),
  dress: fluentAsset('Dress', 'dress', 'dress'),
  trousers: fluentAsset('Jeans', 'trousers', 'trousers'),

  // 10. Transport
  car: fluentAsset('Automobile', 'car', 'car'),
  bus: fluentAsset('Bus', 'bus', 'bus'),
  bicycle: fluentAsset('Bicycle', 'bicycle', 'bicycle'),
  bike: fluentAsset('Bicycle', 'bike', 'bicycle'),
  train: fluentAsset('Locomotive', 'train', 'train'),
  boat: fluentAsset('Sailboat', 'boat', 'boat'),
  aeroplane: fluentAsset('Airplane', 'aeroplane', 'aeroplane'),
  plane: fluentAsset('Airplane', 'plane', 'aeroplane'),

  // === Perkataan DSKP lain ke ilustrasi 3D Pixar tempatan ===
  pencil: WORD_PIXAR_ART['y1c-1'],
  sharpener: WORD_PIXAR_ART['y1c-8'],
  kitten: WORD_PIXAR_ART['y1p-1'],
  frog: WORD_PIXAR_ART['y1p-2'],
  spider: WORD_PIXAR_ART['y1p-3'],
  duck: WORD_PIXAR_ART['y1p-4'],
  lizard: WORD_PIXAR_ART['y1p-5'],
  tortoise: WORD_PIXAR_ART['y1p-8'],
  monday: WORD_PIXAR_ART['y2f-1'],
  wednesday: WORD_PIXAR_ART['y2f-2'],
  friday: WORD_PIXAR_ART['y2f-3'],
  swimming: WORD_PIXAR_ART['y2f-4'],
  cycling: WORD_PIXAR_ART['y2f-5'],
  painting: WORD_PIXAR_ART['y2f-6'],
  piano: WORD_PIXAR_ART['y2f-7'],
  weekend: WORD_PIXAR_ART['y2f-8'],
  kitchen: WORD_PIXAR_ART['y2h-1'],
  bedroom: WORD_PIXAR_ART['y2h-2'],
  bathroom: WORD_PIXAR_ART['y2h-3'],
  'living room': WORD_PIXAR_ART['y2h-4'],
  stairs: WORD_PIXAR_ART['y2h-5'],
  cupboard: WORD_PIXAR_ART['y2h-6'],
  cellar: WORD_PIXAR_ART['y2h-7'],
  garden: WORD_PIXAR_ART['y2h-8'],
  'get up': WORD_PIXAR_ART['y3e-1'],
  brush: WORD_PIXAR_ART['y3e-2'],
  breakfast: WORD_PIXAR_ART['y3e-3'],
  firefighter: WORD_PIXAR_ART['y3e-4'],
  dentist: WORD_PIXAR_ART['y3e-5'],
  lifeguard: WORD_PIXAR_ART['y3e-6'],
  homework: WORD_PIXAR_ART['y3e-7'],
  uniform: WORD_PIXAR_ART['y3e-8'],
  spring: WORD_PIXAR_ART['y3s-1'],
  summer: WORD_PIXAR_ART['y3s-2'],
  autumn: WORD_PIXAR_ART['y3s-3'],
  winter: WORD_PIXAR_ART['y3s-4'],
  windy: WORD_PIXAR_ART['y3s-5'],
  cloudy: WORD_PIXAR_ART['y3s-6'],
  thunderstorm: WORD_PIXAR_ART['y3s-7'],
  sunshine: WORD_PIXAR_ART['y3s-8'],
  omelette: WORD_PIXAR_ART['y4e-1'],
  cucumber: WORD_PIXAR_ART['y4e-2'],
  pineapple: WORD_PIXAR_ART['y4e-3'],
  carton: WORD_PIXAR_ART['y4e-4'],
  jar: WORD_PIXAR_ART['y4e-5'],
  biscuit: WORD_PIXAR_ART['y4e-6'],
  healthy: WORD_PIXAR_ART['y4e-7'],
  dessert: WORD_PIXAR_ART['y4e-8'],
  dinosaur: WORD_PIXAR_ART['y4a-1'],
  heavy: WORD_PIXAR_ART['y4a-2'],
  dangerous: WORD_PIXAR_ART['y4a-3'],
  intelligent: WORD_PIXAR_ART['y4a-4'],
  claws: WORD_PIXAR_ART['y4a-5'],
  feathers: WORD_PIXAR_ART['y4a-6'],
  extinct: WORD_PIXAR_ART['y4a-7'],
  habitat: WORD_PIXAR_ART['y4a-8'],
  monument: WORD_PIXAR_ART['y5t-1'],
  skyscraper: WORD_PIXAR_ART['y5t-2'],
  library: WORD_PIXAR_ART['y5t-3'],
  bridge: WORD_PIXAR_ART['y5t-4'],
  crowded: WORD_PIXAR_ART['y5t-6'],
  station: WORD_PIXAR_ART['y5t-7'],
  harbour: WORD_PIXAR_ART['y5t-8'],
  endangered: WORD_PIXAR_ART['y5w-1'],
  adapt: WORD_PIXAR_ART['y5w-2'],
  survive: WORD_PIXAR_ART['y5w-3'],
  creature: WORD_PIXAR_ART['y5w-4'],
  pollution: WORD_PIXAR_ART['y5w-5'],
  protect: WORD_PIXAR_ART['y5w-6'],
  predator: WORD_PIXAR_ART['y5w-7'],
  sanctuary: WORD_PIXAR_ART['y5w-8'],
  emergency: WORD_PIXAR_ART['y6e-1'],
  ambulance: WORD_PIXAR_ART['y6e-2'],
  rescue: WORD_PIXAR_ART['y6e-3'],
  paramedic: WORD_PIXAR_ART['y6e-4'],
  'smoke alarm': WORD_PIXAR_ART['y6e-5'],
  evacuate: WORD_PIXAR_ART['y6e-6'],
  'first aid': WORD_PIXAR_ART['y6e-7'],
  shelter: WORD_PIXAR_ART['y6e-8'],
  invention: WORD_PIXAR_ART['y6i-1'],
  prototype: WORD_PIXAR_ART['y6i-2'],
  electricity: WORD_PIXAR_ART['y6i-3'],
  gadget: WORD_PIXAR_ART['y6i-4'],
  experiment: WORD_PIXAR_ART['y6i-5'],
  efficient: WORD_PIXAR_ART['y6i-6'],
  engineer: WORD_PIXAR_ART['y6i-7'],
  sustainable: WORD_PIXAR_ART['y6i-8'],
};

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

const SUPER_MINDS_DECK_SCENE_MAP: Record<string, string> = {
  // DSKP Asas 6 units
  'dskp-s1': 'mother',
  'dskp-s2': 'book',
  'dskp-s3': 'sun',
  'dskp-s4': 'house',
  'dskp-s5': 'computer',
  'dskp-s6': 'heart',
  // Super Minds 1
  'sm1-0': 'hello',
  'sm1-1': 'bag',
  'sm1-2': 'kite',
  'sm1-3': 'frog',
  'sm1-4': 'pizza',
  // Super Minds 2
  'sm2-0': 'clock',
  'sm2-1': 'giraffe',
  'sm2-2': 'shirt',
  'sm2-3': 'bakery',
  'sm2-4': 'bread',
  'sm2-5': 'rain',
  'sm2-6': 'doctor',
  'sm2-7': 'swim',
  'sm2-8': 'beach',
  // Super Minds 3
  'sm3-0': 'balcony',
  'sm3-1': 'maths',
  'sm3-2': 'football',
  'sm3-3': 'noodles',
  'sm3-4': 'jungle',
  'sm3-5': 'bus',
  'sm3-6': 'bank',
  'sm3-7': 'headache',
  'sm3-8': 'birthday',
  // Super Minds 4
  'sm4-0': 'clock',
  'sm4-1': 'karate',
  'sm4-2': 'lightbulb',
  'sm4-3': 'globe',
  'sm4-4': 'passport',
  'sm4-5': 'flag',
  'sm4-6': 'vitamins',
  'sm4-7': 'message',
  'sm4-8': 'rocket',
  // Super Minds 5
  'sm5-0': 'mirror',
  'sm5-1': 'exam',
  'sm5-2': 'microscope',
  'sm5-3': 'hurricane',
  'sm5-4': 'money',
  'sm5-5': 'podcast',
  'sm5-6': 'trophy',
  'sm5-7': 'volunteer',
  'sm5-8': 'architect',
  // Super Minds 6
  'sm6-0': 'brain',
  'sm6-1': 'book',
  'sm6-2': 'robot',
  'sm6-3': 'recycle',
  'sm6-4': 'chip',
  'sm6-5': 'globe',
  'sm6-6': 'crown',
  'sm6-7': 'diamond',
  'sm6-8': 'rocket',
};

export function getDeckPixarArtwork(
  deckId: string,
  year?: number,
  title?: string
): PixarAsset {
  if (DECK_ART_MAP[deckId]) {
    return DECK_ART_MAP[deckId];
  }
  const fallback = (year && YEAR_FALLBACK_ART[year]) || PIXAR_MASCOTS.readingKid;
  const mappedKey = SUPER_MINDS_DECK_SCENE_MAP[deckId];
  if (mappedKey) {
    return {
      src: fallback.src,
      svgKey: mappedKey,
      alt: `Ilustrasi 3D ${title || deckId}`,
    };
  }
  if (title) {
    const resolved = resolveSvgSceneKey(title);
    if (resolved !== '_orb') {
      return {
        src: fallback.src,
        svgKey: resolved,
        alt: `Ilustrasi 3D ${title}`,
      };
    }
  }
  return fallback;
}

export function getWordPixarArtwork(word: VocabWord, deck: Deck): PixarAsset {
  // 1. Dedicated per-word artwork (including Fluent 3D / bespoke SVGs for core DSKP words)
  if (WORD_PIXAR_ART[word.id]) {
    return WORD_PIXAR_ART[word.id];
  }

  // 2. Exact term match to Fluent 3D animations / bespoke SVGs / 3D Pixar JPEGs
  const normalizedTerm = word.word.trim().toLowerCase();
  if (EXACT_WORD_TERM_MAP[normalizedTerm]) {
    return EXACT_WORD_TERM_MAP[normalizedTerm];
  }

  // 3. Bespoke 3D-shaded SVG scene from our scene library
  const wordKey = resolveSvgSceneKey(word.word);
  if (wordKey !== '_orb') {
    return {
      src: '',
      svgKey: wordKey,
      alt: `Ilustrasi 3D ${word.word} (${word.meaning})`,
    };
  }

  const meaningKey = resolveSvgSceneKey(word.meaning);
  if (meaningKey !== '_orb') {
    return {
      src: '',
      svgKey: meaningKey,
      alt: `Ilustrasi 3D ${word.word} (${word.meaning})`,
    };
  }

  const deckKey =
    SUPER_MINDS_DECK_SCENE_MAP[deck.id] ?? resolveSvgSceneKey(deck.title);
  if (deckKey !== '_orb') {
    return {
      src: '',
      svgKey: deckKey,
      alt: `Ilustrasi 3D ${word.word} (${word.meaning})`,
    };
  }

  return {
    src: '',
    svgKey: '_orb',
    alt: `Ilustrasi 3D ${word.word} (${word.meaning})`,
  };
}
