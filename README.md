# Comidas Caseiras da Maria

Cardápio online com pedido pelo WhatsApp.

- `index.html` — página do cliente: monta o pratinho, anexa comprovante do Pix e envia o pedido pelo WhatsApp (o pedido também fica salvo no painel)
- `painel.html` — painel da cozinha: loja aberta/fechada, pedidos (com comprovante e status), "Tem"/"Acabou", preços, arte do status, avisos no celular
- `sw.js` + `manifest.json` — avisos (push) de pedido novo no celular do painel
- Supabase: tabelas `maria_*`, buckets `maria-comprovantes` (privado) e `maria-arte`, função `maria-notificar`

Site estático: publicar na Vercel com Framework Preset "Other", sem build.
