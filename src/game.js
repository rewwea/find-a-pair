// Бинарная версия accuracy.wat встроена для запуска без сервера.
function loadAccuracy() {
  const source = 'AGFzbQEAAAABBwFgAn9/AX8DAgEABwwBCGFjY3VyYWN5AAAKHAEaACABRQR/QQAFIABB5ABsIAFBAm5qIAFuCws=';
  try {
    const bytes = Uint8Array.from(atob(source), c => c.charCodeAt(0));
    return new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports.accuracy;
  } catch {
    return (pairs, moves) => moves ? Math.round(pairs * 100 / moves) : 0;
  }
}
const accuracy = loadAccuracy();

const COLUMNS = 4;
const DELAY_MS = 800;

function makeDeck(total) {
  if (![6, 8].includes(total)) throw new RangeError('Выберите 6 или 8 пар');
  const deck = Array.from({ length: total * 2 }, (_, i) => i % total);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function neighbor(position, key, length) {
  const col = position % COLUMNS;
  switch (key) {
    case 'ArrowLeft': return col > 0 ? position - 1 : position;
    case 'ArrowRight': return col < COLUMNS - 1 ? position + 1 : position;
    case 'ArrowUp': return position >= COLUMNS ? position - COLUMNS : position;
    case 'ArrowDown': return position + COLUMNS < length ? position + COLUMNS : position;
    default: return position;
  }
}

class Game {
  constructor(total = 6) {
    this.deck = makeDeck(total);
    this.open = [];
    this.found = new Set();
    this.moves = 0;
  }
  get total() { return this.deck.length / 2; }
  get pairs() { return this.found.size / 2; }
  get won() { return this.found.size === this.deck.length; }
  get locked() { return this.open.length === 2; }

  state(index) {
    if (this.found.has(index)) return 'found';
    return this.open.includes(index) ? 'open' : 'closed';
  }

  select(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.deck.length ||
        this.locked || this.state(index) !== 'closed') return;
    this.open.push(index);
    if (this.open.length === 1) return 'first';

    this.moves++;
    const [a, b] = this.open;
    if (this.deck[a] !== this.deck[b]) return 'miss';
    this.found.add(a).add(b);
    this.open = [];
    return this.won ? 'win' : 'match';
  }

  hideMismatch() {
    if (this.locked) this.open = [];
  }
}

if (typeof module !== 'undefined') module.exports = { Game, accuracy, neighbor, makeDeck };
