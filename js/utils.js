// utils.js — piccole funzioni condivise tra i moduli

// Formatta una Data come AAAA-MM-GG usando il fuso orario LOCALE del dispositivo — mai UTC.
// È importante vicino alla mezzanotte: l'Italia è avanti rispetto a UTC (1 o 2 ore, a seconda
// della stagione), quindi usare toISOString() (che è sempre in UTC) farebbe risultare "ieri"
// per un'ora o due dopo la mezzanotte locale — esattamente il momento in cui l'Agenda mostra
// il giorno sbagliato se non si sta attenti a questo dettaglio.
function formatDataLocale(d) {
  const anno = d.getFullYear();
  const mese = String(d.getMonth() + 1).padStart(2, '0');
  const giorno = String(d.getDate()).padStart(2, '0');
  return `${anno}-${mese}-${giorno}`;
}

// Trasforma un numero scritto "a mano" nel formato che vuole WhatsApp: solo cifre, con il
// prefisso internazionale e senza "+" né "00". Esempi:
//   "333 123 4567"      → "393331234567"   (cellulare italiano: aggiunge 39)
//   "035 123456"        → "39035123456"    (fisso italiano: lo 0 resta)
//   "+39 333 1234567"   → "393331234567"
//   "0041 79 1234567"   → "41791234567"    (numero estero già col prefisso)
// Restituisce '' se il numero è troppo corto per essere valido.
function numeroPerWhatsApp(testo) {
  let s = String(testo || '').trim();
  const conPiu = s.startsWith('+');
  s = s.replace(/\D/g, '');
  if (!s) return '';
  if (conPiu) {
    // già internazionale: va bene così
  } else if (s.startsWith('00')) {
    s = s.slice(2);
  } else if (s.startsWith('39') && s.length >= 11) {
    // già col prefisso italiano scritto senza "+"
  } else if (s.startsWith('3') || s.startsWith('0')) {
    s = '39' + s; // cellulare (3…) o fisso (0…) italiano
  }
  return s.length >= 8 ? s : '';
}

function fmtDataOggi() {
  return formatDataLocale(new Date());
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

// Ricerca "per parole": ogni parola scritta deve trovarsi da qualche parte nel testo,
// in qualsiasi ordine. Così "Rossi Maria" e "Maria Rossi" trovano lo stesso risultato.
function corrispondeRicerca(testoCompleto, query) {
  if (!query) return true;
  const parole = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const testo = testoCompleto.toLowerCase();
  return parole.every((parola) => testo.includes(parola));
}

function toast(msg, type = 'info') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast toast--${type} toast--visible`;
  clearTimeout(toast._t);
  // I messaggi di errore restano più a lungo (spesso spiegano esattamente cosa correggere,
  // meglio avere tempo di leggerli o fare uno screenshot).
  const durata = type === 'errore' ? 9000 : (msg.length > 60 ? 6000 : 2600);
  toast._t = setTimeout(() => {
    el.classList.remove('toast--visible');
  }, durata);
}

function apriModal(id) {
  document.getElementById(id).classList.add('modal--aperto');
}

function chiudiModal(id) {
  document.getElementById(id).classList.remove('modal--aperto');
}

function initialsOf(nome, cognome) {
  const a = (nome || '').trim()[0] || '';
  const b = (cognome || '').trim()[0] || '';
  return (a + b).toUpperCase() || '?';
}

// Porta in maiuscolo la prima lettera di ogni parola di un nome (il resto in minuscolo) — utile
// perché chi scrive di fretta su un tablet spesso lascia tutto minuscolo o tutto maiuscolo.
// Gestisce anche i nomi composti: spazi ("de rossi" -> "De Rossi"), trattini ("anna-maria" ->
// "Anna-Maria") e apostrofi ("d'angelo" -> "D'Angelo").
function capitalizzaNome(testo) {
  if (!testo) return testo;
  return testo.trim().replace(/\s+/g, ' ').split(' ').map((parola) => parola
    .split('-').map((parte) => parte
      .split("'").map((sotto) => sotto ? sotto.charAt(0).toUpperCase() + sotto.slice(1).toLowerCase() : sotto)
      .join("'"))
    .join('-'))
    .join(' ');
}

// Applica capitalizzaNome quando si lascia il campo (non mentre si scrive, per non
// "combattere" col dito sul tablet mentre il cognome è ancora a metà).
function autoCapitalizzaSuUscita(input) {
  if (!input) return;
  input.addEventListener('blur', () => {
    input.value = capitalizzaNome(input.value);
  });
}
