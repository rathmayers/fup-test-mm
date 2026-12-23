/**
 * Stichwortsuche über die Partnerprofile. Keine KI, kein Server:
 * läuft vollständig im Browser. Grundlage ist die Logik aus dem Entwurf.
 */
export interface Partner {
  name: string;
  rolle: string;
  ort: string;
  schwerpunkt: string;
  themen: string[];
  kompetenzen: string;
  branchen: string;
  profil: string;
}

export const norm = (s: string) =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');

/** Begriffe aus der Kundensprache -> Begriffe aus den Profilen */
const SYNONYME: Record<string, string> = {
  cfo: 'finance finanz controlling', finanz: 'finance controlling', controlling: 'finance', buchhalt: 'finance rechnungswesen',
  ceo: 'general management geschaeftsfuehr', geschaeftsfuehr: 'general management', coo: 'operations produktion supply',
  cto: 'it digital technolog', cio: 'it digital', cdo: 'digital transformation', chro: 'human resources personal',
  sanier: 'restrukturierung sanierung turnaround krise', restruktur: 'restrukturierung sanierung turnaround',
  turnaround: 'restrukturierung sanierung', krise: 'restrukturierung sanierung', insolvenz: 'restrukturierung sanierung',
  digital: 'digitale transformation it', ki: 'kuenstliche intelligenz digital ai', ai: 'kuenstliche intelligenz digital',
  nis2: 'nis2 informationssicherheit cyber it', cyber: 'informationssicherheit it nis2', sicherheit: 'informationssicherheit nis2',
  einkauf: 'supply procurement', logistik: 'supply chain', lieferkette: 'supply chain', produktion: 'operations',
  personal: 'human resources hr', hr: 'human resources', vertrieb: 'sales', sales: 'vertrieb', marketing: 'marke',
  esg: 'nachhaltigkeit', csrd: 'esg nachhaltigkeit', nachhaltig: 'esg nachhaltigkeit',
  automotive: 'mobility automobil', zulieferer: 'automotive', automobil: 'automotive',
  'private equity': 'beteiligung', carve: 'm&a private equity', 'm&a': 'private equity', beteiligung: 'private equity',
  lebensmittel: 'food', food: 'lebensmittel', handel: 'retail einzelhandel', retail: 'handel', konsum: 'konsumgueter consumer',
  energie: 'energiewirtschaft solar', solar: 'energie', maschinenbau: 'maschinen anlagenbau', pharma: 'healthcare life sciences',
  klinik: 'healthcare', krankenhaus: 'healthcare', health: 'healthcare', verpackung: 'papier', papier: 'verpackung',
  pmi: 'post merger integration m&a', hospitality: 'hotel gastronomie tourismus',
};

const STOPP = new Set(
  ('wir brauchen suche suchen einen eine einer eines fuer unser unsere unseren haben gibt es ab sofort bitte mit und oder der die das den dem des ' +
    'ein im in zum zur von bis noch auch ist sind wer kann koennen jemand dazu ihr ihre nach mehr hat erfahrung sommer interim manager umsetzen ' +
    'einfuehren faellt kurzfristig aus wollen experte experten').split(' '),
);

/** Kurze Begriffe (it, hr, ki) zählen nur als ganzes Wort, sonst trifft „it“ jedes „mit“. */
const enthaelt = (text: string, begriff: string) =>
  begriff.length > 3
    ? text.includes(begriff)
    : new RegExp(`(^|[^a-z0-9])${begriff.replace(/[^a-z0-9&]/g, '')}([^a-z0-9]|$)`).test(text);

export function begriffe(frage: string): string[] {
  const text = norm(frage);
  const woerter = text.replace(/[^a-z0-9& ]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOPP.has(w));
  const alle = [...woerter];
  for (const [k, v] of Object.entries(SYNONYME)) if (enthaelt(text, k)) alle.push(...v.split(' '));
  return [...new Set(alle)].filter((w) => w.length > 2 || ['it', 'hr', 'ki'].includes(w));
}

export function suche(partner: Partner[], frage: string): Partner[] {
  const bs = begriffe(frage);
  if (!bs.length) return [];
  return partner
    .map((p) => {
      const felder: [string, number][] = [
        [norm(p.name), 8], [norm(p.kompetenzen + ' ' + p.themen.join(' ')), 5], [norm(p.branchen), 5], [norm(p.schwerpunkt), 4], [norm(p.profil), 1],
      ];
      let punkte = 0;
      for (const b of bs) for (const [t, g] of felder) if (enthaelt(t, b)) punkte += g;
      return { p, punkte };
    })
    .filter((x) => x.punkte >= 5)
    .sort((a, b) => b.punkte - a.punkte)
    .map((x) => x.p);
}

/** Themenfilter der Expertenseite: geprüft wird nur, was die Partner als Kompetenz angeben. */
export const FILTER: { name: string; muster: RegExp }[] = [
  { name: 'Finance', muster: /financ|finanz|controlling|treasury|rechnungswesen/ },
  { name: 'Restrukturierung', muster: /restruktur|restructur|sanierung|turnaround/ },
  { name: 'Transformation', muster: /transformation|change/ },
  { name: 'Digitalisierung', muster: /digital|automatisierung|kuenstliche intelligenz/ },
  { name: 'Vertrieb', muster: /vertrieb|sales/ },
  { name: 'Marketing', muster: /marketing|marke[n ]|brand/ },
  { name: 'Supply Chain', muster: /supply|logisti|scm/ },
  { name: 'Human Resources', muster: /human resources|personal|(^|[^a-z])hr([^a-z]|$)/ },
  { name: 'Einkauf', muster: /einkauf|procurement|beschaffung/ },
  { name: 'IT', muster: /(^|[^a-z])(it|erp|sap|isms|itil|cyber\w*)([^a-z]|$)|informationssicherheit|information security/ },
];
export const kompetenzText = (p: Partner) => norm(`${p.schwerpunkt} ${p.themen.join(' ')} ${p.kompetenzen}`);
