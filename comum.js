import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

export const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function telefoneBonito(num) {
  const d = String(num || '').replace(/\D/g, '');
  const n = d.startsWith('55') ? d.slice(2) : d;
  if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return num || '';
}

export async function carregarTudo() {
  const [c, i] = await Promise.all([
    sb.from('maria_config').select('*').eq('id', 1).single(),
    sb.from('maria_itens').select('*').order('ordem').order('nome'),
  ]);
  if (c.error) throw c.error;
  if (i.error) throw i.error;
  return { cfg: c.data, itens: i.data };
}

// Chama "aoMudar" sempre que algo mudar no banco (tempo real) e quando a tela volta a aparecer
export function escutarMudancas(aoMudar) {
  sb.channel('maria-cardapio')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'maria_itens' }, aoMudar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'maria_config' }, aoMudar)
    .subscribe();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) aoMudar(); });
  setInterval(aoMudar, 60000);
}

export const porCategoria = (itens, cat) => itens.filter((i) => i.categoria === cat);
