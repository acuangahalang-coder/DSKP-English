import { useEffect, useState } from 'react';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import { DECK_HUES, DECK_ICONS } from '../data/dskpDecks';
import type { Deck, VocabWord, YearLevel } from '../types/vocab';
import { validateDeckDraft } from '../utils/studyEngine';

interface DeckBuilderViewProps {
  customDecks: Deck[];
  editingDeck: Deck | null;
  activeProfileName: string;
  onSaveDeck: (deck: Deck) => void;
  onImportDecks?: (decks: Deck[]) => void;
  onCancelEdit: () => void;
  onOpenDeck: (deck: Deck) => void;
  onDeleteDeck: (deck: Deck) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

function emptyWordRow(idx: number): VocabWord {
  return {
    id: `cw-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
    word: '',
    meaning: '',
    example: '',
  };
}

export function DeckBuilderView({
  customDecks,
  editingDeck,
  activeProfileName,
  onSaveDeck,
  onImportDecks,
  onCancelEdit,
  onOpenDeck,
  onDeleteDeck,
  onNotify,
}: DeckBuilderViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [year, setYear] = useState<YearLevel>(4);
  const [theme, setTheme] = useState('World of Knowledge');
  const [icon, setIcon] = useState(DECK_ICONS[0]);
  const [hueId, setHueId] = useState(DECK_HUES[0].id);
  const [words, setWords] = useState<VocabWord[]>([emptyWordRow(1), emptyWordRow(2), emptyWordRow(3)]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingDeck) {
      setTitle(editingDeck.title);
      setDescription(editingDeck.description);
      setYear(editingDeck.year);
      setTheme(editingDeck.theme);
      setIcon(editingDeck.icon);
      const matchedHue = DECK_HUES.find((h) => h.gradient === editingDeck.gradient);
      setHueId(matchedHue?.id ?? DECK_HUES[0].id);
      setWords(editingDeck.words.length > 0 ? editingDeck.words : [emptyWordRow(1), emptyWordRow(2)]);
      setErrorMsg(null);
    } else {
      setTitle('');
      setDescription('');
      setYear(4);
      setTheme('World of Knowledge');
      setIcon(DECK_ICONS[0]);
      setHueId(DECK_HUES[0].id);
      setWords([emptyWordRow(1), emptyWordRow(2), emptyWordRow(3)]);
      setErrorMsg(null);
    }
  }, [editingDeck]);

  const selectedHue = DECK_HUES.find((h) => h.id === hueId) ?? DECK_HUES[0];

  const cefrForYear = (y: YearLevel): Deck['cefrLevel'] => {
    if (y === 1) return 'Pre-A1';
    if (y === 2) return 'A1 Low';
    if (y === 3) return 'A1 Mid';
    if (y === 4) return 'A1 High';
    if (y === 5) return 'A2 Low';
    return 'A2 Mid';
  };

  const updateWordField = (idx: number, field: keyof VocabWord, val: string) => {
    setWords((prev) => prev.map((w, i) => (i === idx ? { ...w, [field]: val } : w)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDeckDraft({ title, words });
    if (!check.valid) {
      setErrorMsg(check.error ?? 'Sila semak borang anda.');
      return;
    }

    const cleanWords: VocabWord[] = words
      .filter((w) => w.word.trim().length > 0 && w.meaning.trim().length > 0)
      .map((w) => ({
        id: w.id,
        word: w.word.trim(),
        meaning: w.meaning.trim(),
        example: w.example?.trim() || undefined,
      }));

    const deck: Deck = {
      id: editingDeck ? editingDeck.id : `custom-${Date.now()}`,
      title: title.trim(),
      description:
        description.trim() || `Dek kosa kata khas Tahun ${year} oleh ${activeProfileName}.`,
      year,
      theme: theme.trim() || 'World of Knowledge',
      cefrLevel: cefrForYear(year),
      icon,
      gradient: selectedHue.gradient,
      accent: selectedHue.accent,
      isCustom: true,
      createdBy: activeProfileName,
      words: cleanWords,
    };

    onSaveDeck(deck);
    setErrorMsg(null);
    if (!editingDeck) {
      setTitle('');
      setDescription('');
      setWords([emptyWordRow(1), emptyWordRow(2), emptyWordRow(3)]);
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(customDecks, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dskp-custom-decks.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Dek tersuai dieksport ke JSON.', 'success');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error('Format tidak sah');
        const importedDecks: Deck[] = [];
        for (const item of parsed) {
          if (item && typeof item.title === 'string' && Array.isArray(item.words)) {
            const validWords: VocabWord[] = (item.words as unknown[])
              .filter(
                (w: unknown): w is { id?: string; word: string; meaning: string; example?: string } =>
                  Boolean(
                    w &&
                      typeof (w as { word?: unknown }).word === 'string' &&
                      typeof (w as { meaning?: unknown }).meaning === 'string' &&
                      (w as { word: string }).word.trim().length > 0 &&
                      (w as { meaning: string }).meaning.trim().length > 0
                  )
              )
              .map((w: { id?: string; word: string; meaning: string; example?: string }, idx: number) => ({
                id:
                  typeof w.id === 'string' && w.id.trim().length > 0
                    ? w.id
                    : `cw-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
                word: w.word.trim(),
                meaning: w.meaning.trim(),
                example: typeof w.example === 'string' && w.example.trim() ? w.example.trim() : undefined,
              }));

            if (item.title.trim().length >= 2 && validWords.length >= 2) {
              const rawYear = Number(item.year);
              const validYear: YearLevel =
                rawYear >= 1 && rawYear <= 6 ? (rawYear as YearLevel) : 4;
              const fallbackHue = DECK_HUES[validYear % DECK_HUES.length];
              importedDecks.push({
                id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                title: item.title.trim(),
                description:
                  typeof item.description === 'string' && item.description.trim()
                    ? item.description.trim()
                    : `Dek kosa kata khas Tahun ${validYear} oleh ${activeProfileName}.`,
                year: validYear,
                theme:
                  typeof item.theme === 'string' && item.theme.trim()
                    ? item.theme.trim()
                    : 'World of Knowledge',
                cefrLevel:
                  typeof item.cefrLevel === 'string' && item.cefrLevel.trim()
                    ? item.cefrLevel.trim()
                    : cefrForYear(validYear),
                icon:
                  typeof item.icon === 'string' && item.icon.trim()
                    ? item.icon.trim()
                    : DECK_ICONS[0],
                gradient:
                  typeof item.gradient === 'string' && item.gradient.trim()
                    ? item.gradient
                    : fallbackHue.gradient,
                accent:
                  typeof item.accent === 'string' && item.accent.trim()
                    ? item.accent
                    : fallbackHue.accent,
                isCustom: true,
                createdBy: activeProfileName,
                words: validWords,
              });
            }
          }
        }
        if (importedDecks.length === 0) {
          onNotify('Tiada dek sah ditemui dalam fail JSON.', 'error');
          return;
        }
        if (onImportDecks) {
          onImportDecks(importedDecks);
        } else {
          importedDecks.forEach((d) => onSaveDeck(d));
          onNotify(`${importedDecks.length} dek berjaya diimport.`, 'success');
        }
      } catch {
        onNotify('Fail JSON tidak sah. Sila semak format fail.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-extrabold text-[var(--ink)]">
            {editingDeck ? 'Sunting Dek Kosa Kata' : 'Cipta Dek Kosa Kata'}
          </h1>
          <p className="text-[13.5px] font-semibold text-[var(--mu)]">
            Bina senarai kosa kata sendiri untuk kelas, ulang kaji mingguan, atau latihan khas murid.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {customDecks.length > 0 && (
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-[var(--ink)] shadow-[var(--sh)] hover:bg-[var(--vs)]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Eksport JSON</span>
            </button>
          )}
          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-[var(--ink)] shadow-[var(--sh)] hover:bg-[var(--vs)]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import JSON</span>
            <input type="file" accept="application/json" onChange={handleImportJson} className="sr-only" />
          </label>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[26px] bg-white p-5 md:p-6 shadow-[var(--sh)]"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-extrabold text-[var(--mu)]">
              Tajuk Dek *
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Unit 7 — Helping Out"
              className="h-11 w-full rounded-2xl border-[1.5px] border-[var(--l2)] bg-[var(--s2)] px-4 text-sm font-semibold text-[var(--ink)] focus:border-[var(--vi)] focus:bg-white focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-extrabold text-[var(--mu)]">Tahun</span>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value) as YearLevel)}
                className="h-11 w-full rounded-2xl border-[1.5px] border-[var(--l2)] bg-[var(--s2)] px-3.5 text-sm font-bold text-[var(--ink)] focus:border-[var(--vi)] focus:bg-white focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((y) => (
                  <option key={y} value={y}>
                    Tahun {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-extrabold text-[var(--mu)]">Tema DSKP</span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="h-11 w-full rounded-2xl border-[1.5px] border-[var(--l2)] bg-[var(--s2)] px-3.5 text-sm font-bold text-[var(--ink)] focus:border-[var(--vi)] focus:bg-white focus:outline-none"
              >
                <option value="World of Self, Family and Friends">Self, Family &amp; Friends</option>
                <option value="World of Stories">World of Stories</option>
                <option value="World of Knowledge">World of Knowledge</option>
              </select>
            </label>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-extrabold text-[var(--mu)]">
            Penerangan Ringkas
          </span>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Nyatakan topik atau objektif latihan kosa kata..."
            className="h-11 w-full rounded-2xl border-[1.5px] border-[var(--l2)] bg-[var(--s2)] px-4 text-sm font-semibold text-[var(--ink)] focus:border-[var(--vi)] focus:bg-white focus:outline-none"
          />
        </label>

        {/* Icon & Color Pickers */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <span className="mb-2 block text-xs font-extrabold text-[var(--mu)]">Ikon Dek</span>
            <div className="flex flex-wrap gap-1.5">
              {DECK_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  aria-label={`Pilih ikon ${ic}`}
                  aria-pressed={icon === ic}
                  className={`grid h-10 w-10 place-items-center rounded-2xl text-lg transition-transform hover:scale-105 ${
                    icon === ic
                      ? 'bg-[var(--vs)] ring-2 ring-[var(--vi)]'
                      : 'bg-[var(--s2)] hover:bg-[var(--s3)]'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-extrabold text-[var(--mu)]">Warna Tema</span>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {DECK_HUES.map((hue) => (
                <button
                  key={hue.id}
                  type="button"
                  onClick={() => setHueId(hue.id)}
                  aria-label={`Pilih warna ${hue.label}`}
                  aria-pressed={hueId === hue.id}
                  className={`h-8 w-8 rounded-full border-[3px] border-white transition-transform ${
                    hueId === hue.id
                      ? 'scale-110 ring-2 ring-[var(--ink)]'
                      : 'ring-1 ring-[var(--l2)]'
                  }`}
                  style={{ background: hue.gradient }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Word Rows */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-extrabold text-[var(--mu)]">
              Senarai Perkataan (Minimum 2 perkataan) *
            </span>
            <button
              type="button"
              onClick={() => setWords((prev) => [...prev, emptyWordRow(prev.length + 1)])}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--vs)] px-3.5 text-xs font-extrabold text-[var(--v2)]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Baris</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {words.map((w, idx) => (
              <div
                key={w.id}
                className="flex flex-wrap items-center gap-2 rounded-[20px] bg-[var(--s2)] p-2.5 md:flex-nowrap"
              >
                <span className="tabular-nums grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={w.word}
                  onChange={(e) => updateWordField(idx, 'word', e.target.value)}
                  placeholder="English (cth: recycle)"
                  aria-label={`Perkataan Inggeris ${idx + 1}`}
                  className="h-10 min-w-[140px] flex-1 rounded-xl border border-[var(--l2)] bg-white px-3 text-[13px] font-bold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
                />
                <input
                  type="text"
                  value={w.meaning}
                  onChange={(e) => updateWordField(idx, 'meaning', e.target.value)}
                  placeholder="Maksud BM (cth: kitar semula)"
                  aria-label={`Maksud Bahasa Melayu ${idx + 1}`}
                  className="h-10 min-w-[150px] flex-1 rounded-xl border border-[var(--l2)] bg-white px-3 text-[13px] font-bold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
                />
                <input
                  type="text"
                  value={w.example ?? ''}
                  onChange={(e) => updateWordField(idx, 'example', e.target.value)}
                  placeholder="Ayat contoh (pilihan)"
                  aria-label={`Ayat contoh ${idx + 1}`}
                  className="h-10 min-w-[170px] flex-1 rounded-xl border border-[var(--l2)] bg-white px-3 text-[13px] font-semibold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
                />
                {words.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setWords((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Buang baris ${idx + 1}`}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--rs)] text-[var(--rd)] hover:brightness-95"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl bg-[var(--rs)] px-4 py-2.5 text-xs font-extrabold text-[var(--rd)]"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          {editingDeck && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="h-11 rounded-full bg-[var(--s2)] px-5 text-xs font-extrabold text-[var(--mu)]"
            >
              Batal Suntingan
            </button>
          )}
          <button
            type="submit"
            className="h-11 rounded-full px-6 font-display text-[15px] font-bold text-[var(--pad)] shadow-sm"
            style={{ background: 'var(--gp)' }}
          >
            {editingDeck ? 'Simpan Perubahan' : 'Simpan Dek Baharu'}
          </button>
        </div>
      </form>

      {/* Custom Decks List */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
          Dek Saya ({customDecks.length})
        </h2>
        {customDecks.length === 0 ? (
          <p className="rounded-[26px] bg-white p-5 text-xs font-bold text-[var(--mu)] shadow-[var(--sh)]">
            Belum ada dek tersuai. Gunakan borang di atas untuk membina dek kosa kata anda sendiri.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {customDecks.map((d) => (
              <div
                key={d.id}
                className="flex flex-col gap-3 rounded-[26px] bg-white p-4.5 shadow-[var(--sh)]"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-[15px] text-xl"
                    style={{ backgroundColor: `${d.accent}24` }}
                  >
                    {d.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display truncate text-[16px] font-extrabold text-[var(--ink)]">
                      {d.title}
                    </h3>
                    <p className="text-[11.5px] font-bold text-[var(--mu)]">
                      Tahun {d.year} · {d.words.length} kata
                    </p>
                  </div>
                </div>
                <div className="mt-auto flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenDeck(d)}
                    className="h-9 flex-1 rounded-full bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]"
                  >
                    Buka &amp; Belajar
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDeck(d)}
                    aria-label={`Padam ${d.title}`}
                    className="grid h-9 w-9 place-items-center rounded-full bg-[var(--rs)] text-[var(--rd)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
