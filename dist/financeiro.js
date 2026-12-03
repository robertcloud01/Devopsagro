'use strict';
class FarmMarginScenario extends HTMLElement {
  connectedCallback() {
    const base = Farm.summary(state);
    const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const format = value => money.format(value);
    this.innerHTML = `<section class="scenario-panel"><h2>Cenários de margem</h2><p>Compare preço de venda, frete e combustível para a produção já pesada. Os valores registrados são preservados.</p><form>
      <label>Preço por saca (R$)<input type="number" name="price" min="0" max="99999" step="0.01" value="112" required></label>
      <label>Frete por tonelada (R$)<input type="number" name="freight" min="0" max="99999" step="0.01" value="46" required></label>
      <label>Variação do combustível (%)<input type="number" name="fuel" min="-100" max="1000" step="0.1" value="0" required></label>
      <button class="ghost" type="reset">Restaurar premissas</button></form>
      <div class="scenario-results" aria-live="polite"></div></section>`;
    const form = this.querySelector('form');
    const result = this.querySelector('.scenario-results');
    const render = () => {
      if (!form.checkValidity()) { result.textContent = 'Confira os três valores para calcular o cenário.'; return; }
      const price = form.elements.price.valueAsNumber;
      const freight = form.elements.freight.valueAsNumber;
      const fuel = form.elements.fuel.valueAsNumber;
      const projected = base.sacks * price - base.kg / 1000 * freight - base.fuel * (1 + fuel / 100) - base.labour - base.service - base.other;
      const cards = [['Margem atual',base.margin],['Margem no cenário',projected],['Variação',projected-base.margin]];
      result.innerHTML = cards.map(([name,value]) => '<div><small>'+name+'</small><strong>'+format(value)+'</strong></div>').join('');
    };
    form.addEventListener('input',render);
    form.addEventListener('reset',() => queueMicrotask(render));
    form.addEventListener('submit',e => e.preventDefault());
    render();
  }
}
customElements.define('farm-margin-scenario',FarmMarginScenario);
