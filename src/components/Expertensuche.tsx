import { useEffect, useMemo, useState } from 'react';
import { FILTER, kompetenzText, suche, type Partner } from '../lib/suche';

const kuerzel = (name: string) => {
  const t = name.split(' ').filter((x) => !/\.|MBA|\//.test(x));
  return ((t[0]?.[0] ?? '') + (t.at(-1)?.[0] ?? '')).toUpperCase();
};

export default function Expertensuche({ partner }: { partner: Partner[] }) {
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('');

  useEffect(() => { setText(new URLSearchParams(location.search).get('suche') ?? ''); }, []);

  const liste = useMemo(() => {
    const basis = text.trim() ? suche(partner, text) : partner;
    const f = FILTER.find((x) => x.name === filter);
    return f ? basis.filter((p) => f.muster.test(kompetenzText(p))) : basis;
  }, [partner, text, filter]);

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-xl">
        <label htmlFor="experten-suche" className="mb-1.5 block font-medium">Thema, Branche oder Name</label>
        <input id="experten-suche" type="search" name="suche" value={text} onChange={(e) => setText(e.target.value)} className="feld" />
      </form>

      <fieldset className="mt-8">
        <legend className="mb-2 font-medium">Kompetenz</legend>
        <div className="flex flex-wrap gap-2">
          {['', ...FILTER.map((f) => f.name)].map((n) => (
            <button key={n} type="button" aria-pressed={filter === n} onClick={() => setFilter(n)}
              className="min-h-11 border border-control bg-white px-4 text-[0.9375rem] font-normal text-ink modern:rounded-full hover:border-dark aria-pressed:border-dark aria-pressed:bg-dark aria-pressed:text-white">
              {n || 'Alle'}
            </button>
          ))}
        </div>
      </fieldset>

      <p role="status" className="mt-8 mb-5 text-muted">{liste.length} von {partner.length} Profilen</p>
      {liste.length === 0 && (
        <p>Kein Profil passt zu dieser Auswahl. <button type="button" onClick={() => { setText(''); setFilter(''); }} className="font-medium text-accent underline underline-offset-4">Auswahl zurücksetzen</button></p>
      )}
      <ul className="grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 nav:grid-cols-3 modern:gap-5 modern:border-0 modern:bg-transparent">
        {liste.map((p) => (
          <li key={`${p.name}|${p.rolle}`} className="flex min-w-0 gap-4 bg-white p-6 modern:rounded-3xl modern:bg-tint">
            <span aria-hidden="true" className="grid size-14 flex-none place-items-center rounded-full border border-line bg-paper font-display text-xl text-dark modern:border-0 modern:bg-accent modern:font-medium modern:text-white">{kuerzel(p.name)}</span>
            <div className="min-w-0">
              <h3 className="text-xl">{p.name}</h3>
              <p className="mt-1 text-sm font-medium text-accent">{p.rolle}{p.ort && `, ${p.ort}`}</p>
              <p className="mt-2 text-[0.9375rem] text-muted">{p.schwerpunkt}</p>
              {p.themen.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted">{p.themen.map((t) => <li key={t}>{t}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
