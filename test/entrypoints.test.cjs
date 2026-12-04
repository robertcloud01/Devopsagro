const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dist = path.join(__dirname, '../dist');
const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

test('cada rota compartilhada do painel mantém parâmetro e módulo', () => {
  const script = home.match(/<script>([\s\S]*?)<\/script>/)[1];
  const modules = ['central','diretoria','ordens','mapa','frota','equipe','abastecimento','cargas','vistorias','margem','simulador'];
  for (const name of [...modules,'solucoes','caderno','demonstracao','']) {
    let target;
    const location = {hash:'#'+name,search:'?origem=portfolio',replace:next=>{target=next;}};
    vm.runInNewContext(script, {location,window:{addEventListener(){}}});
    assert.equal(target,modules.includes(name)?'operacao.html?origem=portfolio#'+name:undefined);
  }
});
test('fotografias, scripts, estilos e destinos locais da home existem no pacote', () => {
  for (const [,url] of home.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(?:https?:|#|data:)/.test(url)) continue;
    assert.ok(fs.existsSync(path.join(dist,url.split(/[?#]/)[0])),url);
  }
  assert.match(home,/fazenda\.html/);
  assert.match(home,/operacao\.html#frota/);
});
