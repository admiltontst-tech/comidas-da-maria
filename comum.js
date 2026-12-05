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

export const numeroPedido = (id) => String(id).replace(/-/g, '').slice(0, 6).toUpperCase();

export const urlArte = (path) => path ? sb.storage.from('maria-arte').getPublicUrl(path).data.publicUrl : null;

// soDoDia: só o que foi marcado para vender hoje (página do cliente)
export async function carregarTudo(soDoDia = false) {
  const [c, i] = await Promise.all([
    sb.from('maria_config').select('*').eq('id', 1).single(),
    sb.from('maria_itens').select('*').order('ordem').order('nome'),
  ]);
  if (c.error) throw c.error;
  if (i.error) throw i.error;
  if (!soDoDia) return { cfg: c.data, itens: i.data };
  const dia = i.data.filter((x) => x.no_dia !== false);
  const ids = new Set(dia.map((x) => x.id));
  return { cfg: c.data, itens: dia.filter((x) => x.categoria !== 'sabor' || ids.has(x.pai)) };
}

// Chama "aoMudar" sempre que algo mudar no banco (tempo real) e quando a tela volta a aparecer
export function escutarMudancas(aoMudar, tabelas = ['maria_itens', 'maria_config']) {
  let ch = sb.channel('maria-' + Math.random().toString(36).slice(2));
  for (const t of tabelas) ch = ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, (p) => aoMudar(p));
  ch.subscribe();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) aoMudar(); });
  setInterval(() => aoMudar(), 60000);
  return ch;
}

export const porCategoria = (itens, cat) => itens.filter((i) => i.categoria === cat);
export const saboresDe = (itens, id) => itens.filter((i) => i.categoria === 'sabor' && i.pai === id);

export const ICONES = {
  sacola: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  zap: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/></svg>',
  moto: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M8.5 17h7M15 7h3l2.5 7M5.5 14l3-6h4"/></svg>',
  cartao: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/></svg>',
  fone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  coracao: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  anexo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  lixo: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  sino: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>',
};

// Banner + barra fixos no topo: banner grande no início, faixa fina ao rolar
export function topoFixo() {
  const topo = document.getElementById('topo'), espaco = document.getElementById('topo-espaco');
  if (!topo || !espaco) return;
  const barra = topo.querySelector('.barra');
  let compacto = false;
  const medir = () => {
    espaco.style.setProperty('--barra-h', barra.offsetHeight + 'px');
    document.documentElement.style.setProperty('--topo-h', topo.offsetHeight + 'px');
  };
  const aoRolar = () => {
    const y = window.scrollY;
    const novo = compacto ? y > 20 : y > 90; // folga para não ficar piscando
    if (novo !== compacto) { compacto = novo; topo.classList.toggle('compacto', compacto); }
  };
  window.addEventListener('scroll', aoRolar, { passive: true });
  window.addEventListener('resize', medir);
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(topo);
  else topo.addEventListener('transitionend', medir);
  medir(); aoRolar();
}
