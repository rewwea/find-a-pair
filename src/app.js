const byId = id => document.getElementById(id);
const board = byId('board');
const levels = document.querySelectorAll('#level button');
const messages = {
  start: 'Открывайте по две карточки и найдите все пары.',
  first: 'Первая карточка открыта. Найдите для неё пару.',
  miss: 'Картинки разные. Запомните их расположение.',
  again: 'Попробуйте ещё раз. Выберите две карточки.',
  match: 'Пара найдена! Откройте следующие две карточки.',
  win: 'Все пары найдены! Попробуйте улучшить результат.'
};
let game, timer;

function updateCard(card, index) {
  const type = game.state(index);
  const visible = type !== 'closed';
  // Во время паузы закрытые карточки остаются на месте, но временно недоступны.
  const disabled = String(visible || game.locked);
  if (card.getAttribute('aria-disabled') !== disabled) {
    card.setAttribute('aria-disabled', disabled);
  }
  if (card.classList.contains(type)) return;
  const [name, picture] = images[game.deck[index]];
  card.className = 'card ' + type;
  card.setAttribute('aria-label', 'Карточка ' + (index + 1) + ', ' +
    (visible ? name : 'закрыта') + (type === 'found' ? ', пара найдена' : ''));
  card.innerHTML = '<svg aria-hidden="true" viewBox="0 0 100 100">' +
    (visible ? picture : back) + '</svg>';
}

function render(result) {
  byId('status').textContent = game.won && game.moves === game.total
    ? 'Все пары найдены без ошибок!' : messages[result];
  byId('pairs').textContent = game.pairs + ' / ' + game.total;
  byId('moves').textContent = game.moves;
  byId('rate').textContent = accuracy(game.pairs, game.moves) + '%';
  byId('restart').querySelector('span').textContent = game.won ? 'Ещё раз' : 'Новая игра';
  Array.from(board.children).forEach(updateCard);
}

function choose(index) {
  const result = game.select(index);
  if (!result) return;
  render(result);
  if (result === 'miss') {
    timer = setTimeout(() => {
      game.hideMismatch();
      render('again');
    }, DELAY_MS);
  }
}

function restart(total) {
  clearTimeout(timer);
  game = new Game(total);
  for (const button of levels) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.pairs) === total));
  }
  const cards = game.deck.map((_, index) => {
    const card = document.createElement('button');
    card.addEventListener('click', () => choose(index));
    card.addEventListener('keydown', event => {
      if (!event.key.startsWith('Arrow')) return;
      event.preventDefault();
      board.children[neighbor(index, event.key, game.deck.length)].focus();
    });
    return card;
  });
  board.replaceChildren(...cards);
  render('start');
}

levels.forEach(button => button.addEventListener('click', () => {
  const total = Number(button.dataset.pairs);
  if (total !== game.total) restart(total);
}));
byId('restart').addEventListener('click', () => restart(game.total));
document.addEventListener('keydown', event => {
  if (event.key === 'F2' && !event.repeat) {
    event.preventDefault();
    restart(game.total);
    board.firstElementChild.focus();
  }
});
restart(6);
