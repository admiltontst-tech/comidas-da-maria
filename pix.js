// Gera o "Pix copia e cola" (BR Code estático, padrão do Banco Central)
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 .\-]/g, '').toUpperCase().trim();
// nome com no máximo 25 letras: abrevia os nomes do meio (ex.: FRANCISCA DAS C M LOPES)
function nomeCurto(nome) {
  const partes = semAcento(nome).split(/\s+/).filter(Boolean);
  for (let i = partes.length - 2; i > 0 && partes.join(' ').length > 25; i--) partes[i] = partes[i][0];
  return partes.join(' ').slice(0, 25);
}
const campo = (id, valor) => id + String(valor.length).padStart(2, '0') + valor;

function crc16(txt) {
  let crc = 0xffff;
  for (let i = 0; i < txt.length; i++) {
    crc ^= txt.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function pixCopiaECola({ chave, nome, cidade, valor, txid }) {
  if (!chave) return null;
  const conta = campo('00', 'br.gov.bcb.pix') + campo('01', String(chave).trim());
  let p = campo('00', '01') + campo('26', conta) + campo('52', '0000') + campo('53', '986');
  if (valor != null && Number(valor) > 0) p += campo('54', Number(valor).toFixed(2));
  p += campo('58', 'BR') + campo('59', nomeCurto(nome || 'RECEBEDOR')) + campo('60', semAcento(cidade || 'FORTALEZA').slice(0, 15));
  p += campo('62', campo('05', (String(txid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25)) || '***'));
  p += '6304';
  return p + crc16(p);
}

export const _crc16 = crc16;
