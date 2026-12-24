const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Game, accuracy, makeDeck, neighbor } = require('../src/game.js');

test('В обоих режимах каждый рисунок встречается два раза', () => {
  for (const n of [6, 8]) {
    const deck = makeDeck(n);
    assert.equal(deck.length, n * 2);
    for (let id = 0; id < n; id++) assert.equal(deck.filter(x => x === id).length, 2);
  }
  assert.throws(() => makeDeck(7), RangeError);
});

test('Некорректный ввод и повторное нажатие не расходуют ход', () => {
  const game = new Game();
  for (const id of [-1, 12, NaN, 0.5, '0']) assert.equal(game.select(id), undefined);
  assert.equal(game.select(0), 'first');
  assert.equal(game.select(0), undefined);
  assert.deepEqual(game.open, [0]);
  assert.equal(game.moves, 0);
});

test('При ошибке третья карточка заблокирована до конца паузы', () => {
  const game = new Game();
  game.deck.sort();
  game.select(0);
  assert.equal(game.select(2), 'miss');
  assert.equal(game.select(1), undefined);
  assert.deepEqual(game.open, [0, 2]);
  game.hideMismatch();
  assert.equal(game.state(0), 'closed');
  assert.equal(game.select(1), 'first');
  assert.equal(game.moves, 1);
});

test('Найденную пару нельзя засчитать повторно', () => {
  const game = new Game();
  game.deck.sort();
  game.select(0);
  assert.equal(game.select(1), 'match');
  assert.equal(game.state(0), 'found');
  assert.equal(game.select(0), undefined);
  assert.equal(game.pairs, 1);
});

test('В обоих режимах победа наступает на последней паре', () => {
  for (const n of [6, 8]) {
    const game = new Game(n);
    game.deck.sort();
    for (let i = 0; i < game.deck.length; i += 2) {
      assert.equal(game.won, false);
      game.select(i);
      assert.equal(game.select(i + 1), i === 2 * n - 2 ? 'win' : 'match');
    }
    assert.equal(game.won, true);
    assert.equal(game.moves, n);
  }
});

test('Точность до старта и округление процента', () => {
  for (const [a, b, expected] of [[0, 0, 0], [1, 8, 13], [6, 7, 86], [8, 8, 100]]) {
    assert.equal(accuracy(a, b), expected);
  }
});

test('Стрелки не пересекают границы ряда и поля', () => {
  assert.equal(neighbor(0, 'ArrowRight', 12), 1);
  assert.equal(neighbor(3, 'ArrowRight', 12), 3);
  assert.equal(neighbor(4, 'ArrowLeft', 12), 4);
  assert.equal(neighbor(3, 'ArrowDown', 12), 7);
  assert.equal(neighbor(3, 'ArrowUp', 12), 3);
  assert.equal(neighbor(11, 'ArrowDown', 12), 11);
  assert.equal(neighbor(11, 'ArrowDown', 16), 15);
});
