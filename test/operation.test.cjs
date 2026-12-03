const test = require('node:test');
const assert = require('node:assert/strict');
const farm = require('../dist/model.js');

test('a pesagem confirma produção uma única vez', () => {
  const state = farm.seed();
  assert.equal(farm.summary(state).sacks, 470);
  farm.apply(state, 'weigh', { id: 'CG-002', kg: 24000 });
  assert.equal(farm.summary(state).sacks, 870);
  assert.throws(() => farm.apply(state, 'weigh', { id: 'CG-002', kg: 24000 }));
  assert.equal(farm.summary(state).sacks, 870);
});

test('um abastecimento entra na margem pelo custo registrado', () => {
  const state = farm.seed();
  const before = farm.summary(state);
  farm.apply(state, 'fuel', { asset:'C01', field:'T01', person:'Ana Lima', kind:'Diesel', litres:80, price:6.1 });
  const after = farm.summary(state);
  assert.equal(after.fuel - before.fuel, 488);
  assert.equal(before.margin - after.margin, 488);
});

test('tempo até lotar o pulmão reflete o desequilíbrio de vazões', () => {
  const result = farm.simulate({harvest:60,trucks:2,cycle:1,load:20,hours:8,buffer:60});
  assert.equal(result.transport,40);
  assert.equal(result.full,3);
});
