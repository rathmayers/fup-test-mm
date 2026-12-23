/** Zentrale Angaben. Alles, was auf mehreren Seiten steht, wird hier gepflegt. */
export const site = {
  name: 'F&P Executive Solutions AG',
  strasse: 'Am Kaiserkai 69',
  plz: '20457',
  ort: 'Hamburg',
  telefon: '+49 40 800084592',
  telefonLink: 'tel:+4940800084592',
  email: 'kontakt@fup-ag.com',
  register: 'Amtsgericht Hamburg HRB 162517',
  gruendung: '2009',
  /** Solange true: noindex auf allen Seiten und Hinweis „Entwurf“. */
  entwurf: true,
  /** Gestaltung: 'kupfer' (Entwurf fup2), 'klassisch' (nah an fup-ag.com) oder 'modern' (Weiterentwicklung von klassisch). */
  ci: 'kupfer' as 'kupfer' | 'klassisch' | 'modern',
  staedte: ['Hamburg', 'Berlin', 'Düsseldorf', 'Köln', 'Leipzig', 'Frankfurt a. Main', 'Karlsruhe / Ettlingen', 'Stuttgart', 'Freiburg', 'Nürnberg', 'München'],
  social: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/fischer-&-partner-executive-solutions' },
    { name: 'Instagram', url: 'https://www.instagram.com/fup_ag/' },
    { name: 'YouTube', url: 'https://www.youtube.com/channel/UCEJOW2jqtXzxrDrLcwMl72A' },
  ],
};

export const hauptmenue = [
  { titel: 'Leistungen', url: '/leistungen/' },
  { titel: 'Branchen', url: '/branchen/' },
  { titel: 'Experten', url: '/experten/' },
  { titel: 'Über F&P', url: '/ueber-uns/' },
];

export const nebenmenue = [
  { titel: 'Partner werden', url: '/partner-werden/' },
  { titel: 'Für Vermittler', url: '/vermittler/' },
];
