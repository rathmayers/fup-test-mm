import { useCallback, useEffect, useRef, useState } from 'react';
import { suche, type Partner } from '../lib/suche';

const BEISPIELE = ['Interim CFO ab sofort', 'Restrukturierung Automotive-Zulieferer', 'NIS2 bis zum Sommer umsetzen'];
interface Eintrag { frage: string; anzahl: number; treffer: Partner[] }

/**
 * Öffnet sich über jedes Element mit [data-reinhold] und über das Suchfeld [data-reinhold-form].
 * Ohne JavaScript führen diese Elemente zur Kontakt- bzw. Expertenseite.
 */
export default function Reinhold() {
  const dialog = useRef<HTMLDialogElement>(null);
  const feld = useRef<HTMLInputElement>(null);
  const ende = useRef<HTMLLIElement>(null);
  const daten = useRef<Partner[] | null>(null);
  const [verlauf, setVerlauf] = useState<Eintrag[]>([]);
  const [fehler, setFehler] = useState(false);

  const fragen = useCallback(async (roh: string) => {
    const frage = roh.trim();
    if (!frage) return;
    try {
      if (!daten.current) {
        const antwort = await fetch('/daten.json');
        if (!antwort.ok) throw new Error(String(antwort.status));
        daten.current = await antwort.json();
      }
      const treffer = suche(daten.current!, frage);
      setFehler(false);
      setVerlauf((v) => [...v, { frage, anzahl: treffer.length, treffer: treffer.slice(0, 3) }]);
    } catch {
      setFehler(true);
    }
  }, []);

  const oeffnen = useCallback((frage = '') => {
    if (!dialog.current?.open) dialog.current?.showModal();
    feld.current?.focus();
    void fragen(frage);
  }, [fragen]);

  useEffect(() => {
    const klick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const ziel = (e.target as Element).closest<HTMLElement>('[data-reinhold]');
      if (!ziel) return;
      e.preventDefault();
      oeffnen(ziel.dataset.reinhold);
    };
    const absenden = (e: SubmitEvent) => {
      const f = e.target as HTMLFormElement;
      if (!f.matches('[data-reinhold-form]')) return;
      e.preventDefault();
      oeffnen(String(new FormData(f).get('suche') ?? ''));
    };
    document.addEventListener('click', klick);
    document.addEventListener('submit', absenden);
    document.documentElement.dataset.reinholdBereit = '';
    return () => { document.removeEventListener('click', klick); document.removeEventListener('submit', absenden); };
  }, [oeffnen]);

  useEffect(() => { ende.current?.scrollIntoView({ block: 'start' }); }, [verlauf]);

  /** Das Anliegen wandert über sessionStorage ins Formular, nicht über die Adresse. */
  const merken = (frage: string) => { try { sessionStorage.setItem('anliegen', frage); } catch { /* ohne Übernahme weiter */ } };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="reinhold-titel"
      onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
      className="auf-hell m-0 ml-auto h-dvh max-h-none w-full max-w-[28rem] border-0 border-t-4 border-accent bg-paper p-0 text-ink backdrop:bg-dark/70 modern:overflow-hidden modern:border-t-0 modern:sm:rounded-3xl sm:mt-auto sm:mr-6 sm:mb-6 sm:h-[min(43rem,calc(100dvh-3rem))]"
    >
      <div className="flex h-full flex-col">
        <div className="auf-dunkel flex items-center gap-3 bg-dark px-5 py-4 text-white">
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-dark-3 font-display text-lg text-accent-light">R</span>
          <div>
            <h2 id="reinhold-titel" className="text-xl">Reinhold</h2>
            <p className="text-sm text-soft">Suche in den Profilen von F&amp;P</p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Schließen" className="ml-auto grid size-11 place-items-center text-2xl text-soft hover:text-white">
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5" tabIndex={0} role="region" aria-label="Verlauf">
          <p className="border border-line bg-white p-4 text-base modern:rounded-2xl">
            Beschreiben Sie Ihr Anliegen in einem Satz. Ich zeige Ihnen, wer bei F&amp;P dazu Erfahrung hat.
          </p>
          {verlauf.length === 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {BEISPIELE.map((b) => (
                <li key={b}><button type="button" onClick={() => void fragen(b)} className="min-h-11 border border-accent bg-white px-3 py-2 text-left text-sm font-normal text-accent hover:bg-accent hover:text-white modern:rounded-full modern:px-4">{b}</button></li>
              ))}
            </ul>
          )}
          <ol aria-live="polite" className="mt-4 space-y-4">
            {verlauf.map((e, i) => (
              <li key={i} ref={i === verlauf.length - 1 ? ende : undefined} className="space-y-3">
                <p className="ml-auto w-fit max-w-[88%] bg-dark px-4 py-3 text-base text-white modern:rounded-2xl"><span className="sr-only">Ihre Frage: </span>{e.frage}</p>
                <div className="border border-line bg-white p-4 text-base modern:rounded-2xl">
                  {e.anzahl === 0 ? (
                    <p>Dazu finde ich keinen eindeutigen Treffer. Schreiben Sie uns, wir melden uns persönlich.</p>
                  ) : (
                    <>
                      <p>{e.anzahl === 1 ? 'Ein Profil passt dazu:' : `${e.anzahl} Profile passen dazu. Am nächsten dran:`}</p>
                      <ul className="mt-3">
                        {e.treffer.map((p) => (
                          <li key={`${p.name}|${p.rolle}`} className="border-t border-line py-3">
                            <span className="block font-medium">{p.name}</span>
                            <span className="block text-sm text-muted">{p.rolle}{p.ort && `, ${p.ort}`}</span>
                            <span className="block text-sm text-muted">{p.schwerpunkt}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <a href="/kontakt/" onClick={() => merken(e.frage)} className="knopf">Kontakt aufnehmen</a>
                    {e.anzahl > 3 && <a href={`/experten/?suche=${encodeURIComponent(e.frage)}`} className="py-2 font-medium text-accent underline underline-offset-4">Alle {e.anzahl} ansehen</a>}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          {fehler && <p role="alert" className="mt-4 text-error">Die Suche ist gerade nicht erreichbar. Bitte nutzen Sie das Kontaktformular.</p>}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); const f = feld.current!; void fragen(f.value); f.value = ''; }}
          className="border-t border-line bg-white p-4"
        >
          <label htmlFor="reinhold-frage" className="mb-1.5 block text-sm font-medium">Ihr Anliegen in einem Satz</label>
          <div className="flex gap-2">
            <input ref={feld} id="reinhold-frage" autoComplete="off" className="feld min-w-0 flex-1" />
            <button className="knopf">Suchen</button>
          </div>
          <p className="mt-2 text-sm text-muted">Stichwortsuche, keine KI.</p>
        </form>
      </div>
    </dialog>
  );
}
