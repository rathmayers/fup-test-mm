import partner from '../data/partner.json';
/** Wird erst geladen, wenn jemand Reinhold öffnet. */
export const GET = () => new Response(JSON.stringify(partner), { headers: { 'Content-Type': 'application/json' } });
