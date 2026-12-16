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
        let importedCount = 0;
        for (const item of parsed) {
          if (item && typeof item.title === 'string' && Array.isArray(item.words) && item.words.length >= 2) {
            onSaveDeck({
              ...item,
              id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              isCustom: true,
              createdBy: activeProfileName,
            });
            importedCount += 1;
          }
        }
        onNotify(`${importedCount} dek berjaya diimport.`, 'success');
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
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--l2)] bg-white px-3.5 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--vs)]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Eksport JSON</span>
            </button>
          )}
          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--l2)] bg-white px-3.5 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--vs)]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import JSON</span>
            <input type="file" accept="application/json" onChange={handleImportJson} className="sr-only" />
          </label>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[24px] border-[1.5px] border-[var(--ln)] bg-white p-5 md:p-6 shadow-[var(--sh)]"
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
              className="h-[42px] w-full rounded-[13px] border-[1.5px] border-[var(--l2)] bg-white px-3.5 text-sm font-semibold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-extrabold text-[var(--mu)]">Tahun</span>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value) as YearLevel)}
                className="h-[42px] w-full rounded-[13px] border-[1.5px] border-[var(--l2)] bg-white px-3 text-sm font-bold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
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
                className="h-[42px] w-full rounded-[13px] border-[1.5px] border-[var(--l2)] bg-white px-3 text-sm font-bold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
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
            className="h-[42px] w-full rounded-[13px] border-[1.5px] border-[var(--l2)] bg-white px-3.5 text-sm font-semibold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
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
                  className={`grid h-10 w-10 place-items-center rounded-xl border-2 text-lg transition-colors ${
                    icon === ic
                      ? 'border-[var(--vi)] bg-[var(--vs)]'
                      : 'border-[var(--ln)] bg-white hover:border-[#D9C6F5]'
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
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--vs)] px-3 text-xs font-extrabold text-[var(--v2)]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Baris</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {words.map((w, idx) => (
              <div
                key={w.id}
                className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--ln)] bg-[var(--bg)]/50 p-2.5 md:flex-nowrap"
              >
                <span className="tabular-nums grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]">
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
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--rs)] text-[var(--rd)] hover:brightness-95"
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
            className="rounded-xl border border-[var(--re)]/30 bg-[var(--rs)] px-4 py-2.5 text-xs font-extrabold text-[var(--rd)]"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          {editingDeck && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="h-11 rounded-xl border border-[var(--l2)] bg-white px-5 text-xs font-extrabold text-[var(--mu)]"
            >
              Batal Suntingan
            </button>
          )}
          <button
            type="submit"
            className="h-11 rounded-xl px-6 text-sm font-extrabold text-white shadow-[var(--sh)]"
            style={{ background: 'var(--g)' }}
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
          <p className="rounded-2xl border border-[var(--ln)] bg-white p-5 text-xs font-bold text-[var(--mu)]">
            Belum ada dek tersuai. Gunakan borang di atas untuk membina dek kosa kata anda sendiri.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {customDecks.map((d) => (
              <div
                key={d.id}
                className="flex flex-col gap-2.5 rounded-2xl border border-[var(--ln)] bg-white p-4 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl text-white"
                    style={{ background: d.gradient }}
                  >
                    {d.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display truncate text-[15.5px] font-extrabold text-[var(--ink)]">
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
                    className="h-9 flex-1 rounded-xl bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]"
                  >
                    Buka &amp; Belajar
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDeck(d)}
                    aria-label={`Padam ${d.title}`}
                    className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--rs)] text-[var(--rd)]"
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
