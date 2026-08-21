'use strict';

/* =========================================================
   MAGNATA IDLE — dados de configuração
   ========================================================= */

const SAVE_KEY = 'magnata-idle-save-v1';
const COST_GROWTH = 1.15; // custo de cada empresa cresce 15% a cada compra

const BUSINESS_DEFS = [
  { id: 'lemonade', name: 'Barraca de Limonada', icon: '🍋', baseCost: 10, baseIncome: 0.5 },
  { id: 'carwash', name: 'Lava-Rápido', icon: '🚗', baseCost: 100, baseIncome: 4 },
  { id: 'candy', name: 'Loja de Doces', icon: '🍬', baseCost: 1100, baseIncome: 40 },
  { id: 'restaurant', name: 'Restaurante', icon: '🍽️', baseCost: 12000, baseIncome: 400 },
  { id: 'clothing', name: 'Loja de Roupas', icon: '👗', baseCost: 130000, baseIncome: 4000 },
  { id: 'tech', name: 'Startup de Tecnologia', icon: '💻', baseCost: 1400000, baseIncome: 40000 },
  { id: 'factory', name: 'Fábrica', icon: '🏭', baseCost: 20000000, baseIncome: 500000 },
  { id: 'bank', name: 'Banco de Investimentos', icon: '🏦', baseCost: 330000000, baseIncome: 7000000 },
  { id: 'oil', name: 'Empresa Petrolífera', icon: '🛢️', baseCost: 5100000000, baseIncome: 100000000 },
  { id: 'megacorp', name: 'Corporação Multinacional', icon: '🌐', baseCost: 75000000000, baseIncome: 1400000000 },
];

const STOCK_DEFS = [
  { id: 'tec', name: 'TecPrime S.A.', icon: '💾', startPrice: 50, volatility: 0.035, drift: 0.0006 },
  { id: 'bio', name: 'BioSaúde Ltda', icon: '🧬', startPrice: 120, volatility: 0.05, drift: 0.0004 },
  { id: 'ener', name: 'EnergiaViva', icon: '⚡', startPrice: 30, volatility: 0.02, drift: 0.0003 },
  { id: 'banco', name: 'Banco Nacional', icon: '🏛️', startPrice: 200, volatility: 0.018, drift: 0.0005 },
  { id: 'ouro', name: 'Mineradora Ouro', icon: '⛏️', startPrice: 80, volatility: 0.06, drift: 0.0002 },
];

// tipos de efeito: click_add, click_mult, income_mult, unlock_stocks, auto_click, stock_income
const UPGRADE_DEFS = [
  { id: 'click1', name: 'Luvas de Trabalho', icon: '🧤', cost: 50, type: 'click_add', value: 1,
    desc: '+R$1 por clique.' },
  { id: 'click2', name: 'Ferramentas Melhores', icon: '🛠️', cost: 1000, type: 'click_mult', value: 2,
    desc: 'Dobra o valor do clique.' },
  { id: 'stocks_unlock', name: 'Abrir Conta na Bolsa', icon: '📈', cost: 2000, type: 'unlock_stocks', value: 1,
    desc: 'Desbloqueia a aba de investimentos na Bolsa de Valores.' },
  { id: 'income1', name: 'Gestão Eficiente I', icon: '📋', cost: 5000, type: 'income_mult', value: 2,
    desc: 'Dobra a renda de todas as empresas.' },
  { id: 'click3', name: 'Robô Assistente', icon: '🤖', cost: 20000, type: 'click_mult', value: 2,
    desc: 'Dobra o valor do clique novamente.' },
  { id: 'auto_click', name: 'Automação', icon: '⚙️', cost: 100000, type: 'auto_click', value: 1,
    desc: 'Clica automaticamente 1x por segundo.' },
  { id: 'income2', name: 'Gestão Eficiente II', icon: '📊', cost: 500000, type: 'income_mult', value: 2,
    desc: 'Dobra novamente a renda de todas as empresas.' },
  { id: 'stock_income', name: 'Fundo de Dividendos', icon: '💵', cost: 2000000, type: 'stock_income', value: 0.01,
    desc: 'Sua carteira de ações rende 1% ao segundo como renda passiva extra.' },
  { id: 'income3', name: 'Gestão Eficiente III', icon: '🧠', cost: 10000000, type: 'income_mult', value: 3,
    desc: 'Triplica a renda de todas as empresas.' },
  { id: 'click4', name: 'Rede de Contatos', icon: '🤝', cost: 50000000, type: 'click_mult', value: 3,
    desc: 'Triplica o valor do clique.' },
];

/* =========================================================
   Estado do jogo
   ========================================================= */

function freshState() {
  const businesses = {};
  BUSINESS_DEFS.forEach(b => { businesses[b.id] = { owned: 0 }; });

  const stocks = {};
  STOCK_DEFS.forEach(s => { stocks[s.id] = { price: s.startPrice, shares: 0 }; });

  const upgrades = {};
  UPGRADE_DEFS.forEach(u => { upgrades[u.id] = false; });

  return {
    money: 0,
    totalEarned: 0,
    clicks: 0,
    businesses,
    stocks,
    upgrades,
    prestigePoints: 0,
    lastSave: Date.now(),
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    const base = freshState();
    // merge raso para tolerar novos campos adicionados em versões futuras
    const merged = Object.assign(base, parsed);
    merged.businesses = Object.assign(base.businesses, parsed.businesses);
    merged.stocks = Object.assign(base.stocks, parsed.stocks);
    merged.upgrades = Object.assign(base.upgrades, parsed.upgrades);
    return merged;
  } catch (e) {
    console.warn('Falha ao carregar save, iniciando novo jogo.', e);
    return freshState();
  }
}

function saveState(showToast) {
  state.lastSave = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  if (showToast) toast('Jogo salvo!');
}

/* =========================================================
   Cálculos derivados
   ========================================================= */

function businessCost(def, owned) {
  return def.baseCost * Math.pow(COST_GROWTH, owned);
}

function prestigeMultiplier() {
  return 1 + state.prestigePoints * 0.02;
}

function incomeMultiplier() {
  let mult = 1;
  UPGRADE_DEFS.forEach(u => {
    if (u.type === 'income_mult' && state.upgrades[u.id]) mult *= u.value;
  });
  return mult * prestigeMultiplier();
}

function clickValue() {
  let value = 1;
  let mult = 1;
  UPGRADE_DEFS.forEach(u => {
    if (!state.upgrades[u.id]) return;
    if (u.type === 'click_add') value += u.value;
    if (u.type === 'click_mult') mult *= u.value;
  });
  return value * mult * prestigeMultiplier();
}

function hasAutoClick() {
  return UPGRADE_DEFS.some(u => u.type === 'auto_click' && state.upgrades[u.id]);
}

function stockIncomeRate() {
  let rate = 0;
  UPGRADE_DEFS.forEach(u => {
    if (u.type === 'stock_income' && state.upgrades[u.id]) rate += u.value;
  });
  return rate;
}

function stocksUnlocked() {
  return UPGRADE_DEFS.some(u => u.type === 'unlock_stocks' && state.upgrades[u.id]);
}

function businessIncomePerSecond() {
  let total = 0;
  BUSINESS_DEFS.forEach(def => {
    total += def.baseIncome * state.businesses[def.id].owned;
  });
  return total * incomeMultiplier();
}

function portfolioValue() {
  let total = 0;
  STOCK_DEFS.forEach(def => {
    total += state.stocks[def.id].price * state.stocks[def.id].shares;
  });
  return total;
}

function totalIncomePerSecond() {
  return businessIncomePerSecond() + portfolioValue() * stockIncomeRate() + (hasAutoClick() ? clickValue() : 0);
}

function earnMoney(amount) {
  state.money += amount;
  state.totalEarned += amount;
}

/* =========================================================
   Formatação de números
   ========================================================= */

const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

function formatNumber(n) {
  if (n < 1000) return n.toFixed(n < 10 ? 2 : 1).replace(/\.0$/, '');
  let tier = Math.floor(Math.log10(Math.abs(n)) / 3);
  tier = Math.min(tier, SUFFIXES.length - 1);
  const scaled = n / Math.pow(1000, tier);
  return scaled.toFixed(2) + SUFFIXES[tier];
}

function formatMoney(n) {
  return 'R$ ' + formatNumber(n);
}

/* =========================================================
   Renderização
   ========================================================= */

const el = {
  money: document.getElementById('stat-money'),
  income: document.getElementById('stat-income'),
  prestigeWrap: document.getElementById('stat-prestige-wrap'),
  prestige: document.getElementById('stat-prestige'),
  clickBtn: document.getElementById('btn-click'),
  clickValueDisplay: document.getElementById('click-value-display'),
  businessList: document.getElementById('business-list'),
  stockList: document.getElementById('stock-list'),
  stocksLocked: document.getElementById('stocks-locked'),
  stocksWrap: document.getElementById('stocks-wrap'),
  portfolioValue: document.getElementById('portfolio-value'),
  stocksCash: document.getElementById('stocks-cash'),
  upgradeList: document.getElementById('upgrade-list'),
  prestigePanel: document.getElementById('prestige-panel'),
  prestigeInfo: document.getElementById('prestige-info'),
  prestigeBtn: document.getElementById('btn-prestige'),
};

function renderTopbar() {
  el.money.textContent = formatMoney(state.money);
  el.income.textContent = formatMoney(totalIncomePerSecond()) + '/s';
  el.clickValueDisplay.textContent = formatMoney(clickValue());
  if (state.prestigePoints > 0) {
    el.prestigeWrap.hidden = false;
    el.prestige.textContent = 'x' + prestigeMultiplier().toFixed(2);
  }
}

function renderBusinesses() {
  el.businessList.innerHTML = '';
  BUSINESS_DEFS.forEach(def => {
    const owned = state.businesses[def.id].owned;
    const cost = businessCost(def, owned);
    const income = def.baseIncome * incomeMultiplier();
    const affordable = state.money >= cost;

    const card = document.createElement('div');
    card.className = 'card' + (affordable ? ' affordable' : '');
    card.innerHTML = `
      <div class="card-icon">${def.icon}</div>
      <div class="card-info">
        <div class="card-name">${def.name}</div>
        <div class="card-sub">Renda: ${formatMoney(income)}/s cada</div>
        <div class="card-owned">Você possui: ${owned}</div>
      </div>
      <div class="card-actions">
        <button class="buy-btn" data-buy="${def.id}" ${affordable ? '' : 'disabled'}>
          Comprar — ${formatMoney(cost)}
        </button>
      </div>
    `;
    el.businessList.appendChild(card);
  });
}

function renderStocks() {
  const unlocked = stocksUnlocked();
  el.stocksLocked.hidden = unlocked;
  el.stocksWrap.hidden = !unlocked;
  if (!unlocked) return;

  el.portfolioValue.textContent = formatMoney(portfolioValue());
  el.stocksCash.textContent = formatMoney(state.money);

  el.stockList.innerHTML = '';
  STOCK_DEFS.forEach(def => {
    const s = state.stocks[def.id];
    const trendClass = s.price >= (s.prevPrice ?? s.price) ? 'stock-price-up' : 'stock-price-down';
    const held = s.shares;
    const affordable = state.money >= s.price;

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-icon">${def.icon}</div>
      <div class="card-info">
        <div class="card-name">${def.name}</div>
        <div class="card-sub">Preço: <span class="${trendClass}">${formatMoney(s.price)}</span></div>
        <div class="card-owned">Ações em carteira: ${held} (${formatMoney(s.price * held)})</div>
      </div>
      <div class="card-actions">
        <button class="buy-btn" data-buy-stock="${def.id}" ${affordable ? '' : 'disabled'}>Comprar 1</button>
        <button class="sell-btn" data-sell-stock="${def.id}" ${held > 0 ? '' : 'disabled'}>Vender 1</button>
        <button class="sell-btn" data-sell-all-stock="${def.id}" ${held > 0 ? '' : 'disabled'}>Vender tudo</button>
      </div>
    `;
    el.stockList.appendChild(card);
  });
}

function renderUpgrades() {
  el.upgradeList.innerHTML = '';
  UPGRADE_DEFS.forEach(def => {
    const purchased = state.upgrades[def.id];
    const affordable = state.money >= def.cost;

    const card = document.createElement('div');
    card.className = 'card upgrade-card' + (purchased ? ' purchased' : (affordable ? ' affordable' : ''));
    card.innerHTML = `
      <div class="card-icon">${def.icon}</div>
      <div class="card-info">
        <div class="card-name">${def.name}</div>
        <div class="card-sub">${def.desc}</div>
      </div>
      <div class="card-actions">
        <button class="buy-btn" data-buy-upgrade="${def.id}" ${purchased || !affordable ? 'disabled' : ''}>
          ${purchased ? 'Adquirido' : 'Comprar — ' + formatMoney(def.cost)}
        </button>
      </div>
    `;
    el.upgradeList.appendChild(card);
  });
}

function renderPrestige() {
  const eligible = state.totalEarned >= 1000000;
  el.prestigePanel.hidden = !eligible && state.prestigePoints === 0;
  const gain = Math.floor(Math.sqrt(state.totalEarned / 1000000));
  el.prestigeInfo.textContent = gain > 0
    ? `Fundir agora concede +${gain} ponto(s) de Holding (permanente: +${(gain * 2)}% de renda).`
    : 'Acumule pelo menos R$ 1.000.000 em ganhos totais para fundar sua primeira Holding.';
  el.prestigeBtn.disabled = gain <= 0;
}

function renderAll() {
  renderTopbar();
  renderBusinesses();
  renderStocks();
  renderUpgrades();
  renderPrestige();
}

/* =========================================================
   Ações do jogador
   ========================================================= */

function doClick(evt) {
  const amount = clickValue();
  earnMoney(amount);
  spawnFloatingGain(evt, amount);
  renderTopbar();
  renderBusinesses();
}

function buyBusiness(id) {
  const def = BUSINESS_DEFS.find(b => b.id === id);
  const owned = state.businesses[id].owned;
  const cost = businessCost(def, owned);
  if (state.money < cost) return;
  state.money -= cost;
  state.businesses[id].owned += 1;
  renderTopbar();
  renderBusinesses();
}

function buyStock(id) {
  const s = state.stocks[id];
  if (state.money < s.price) return;
  state.money -= s.price;
  s.shares += 1;
  renderTopbar();
  renderStocks();
}

function sellStock(id, all) {
  const s = state.stocks[id];
  if (s.shares <= 0) return;
  const amount = all ? s.shares : 1;
  state.money += s.price * amount;
  s.shares -= amount;
  renderTopbar();
  renderStocks();
}

function buyUpgrade(id) {
  const def = UPGRADE_DEFS.find(u => u.id === id);
  if (state.upgrades[id] || state.money < def.cost) return;
  state.money -= def.cost;
  state.upgrades[id] = true;
  toast(`Melhoria adquirida: ${def.name}`);
  renderAll();
}

function doPrestige() {
  const gain = Math.floor(Math.sqrt(state.totalEarned / 1000000));
  if (gain <= 0) return;
  if (!confirm(`Isso vai reiniciar seu dinheiro, empresas, ações e melhorias em troca de +${gain} ponto(s) permanentes de Holding (+${gain * 2}% de renda para sempre). Continuar?`)) {
    return;
  }
  const newPrestige = state.prestigePoints + gain;
  const fresh = freshState();
  fresh.prestigePoints = newPrestige;
  state = fresh;
  saveState(false);
  toast(`Holding fundada! +${gain} pontos de prestígio.`);
  renderAll();
}

function resetGame() {
  if (!confirm('Tem certeza que deseja apagar TODO o progresso, incluindo pontos de Holding? Essa ação não pode ser desfeita.')) {
    return;
  }
  state = freshState();
  saveState(false);
  renderAll();
  toast('Jogo reiniciado.');
}

/* =========================================================
   Efeitos visuais
   ========================================================= */

function spawnFloatingGain(evt, amount) {
  const span = document.createElement('span');
  span.className = 'floating-gain';
  span.textContent = '+' + formatMoney(amount);
  const rect = el.clickBtn.getBoundingClientRect();
  const x = evt && evt.clientX ? evt.clientX : rect.left + rect.width / 2;
  const y = evt && evt.clientY ? evt.clientY : rect.top;
  span.style.left = x + 'px';
  span.style.top = y + 'px';
  document.body.appendChild(span);
  setTimeout(() => span.remove(), 800);
}

function toast(msg) {
  const container = document.getElementById('toast-container');
  const div = document.createElement('div');
  div.className = 'toast';
  div.textContent = msg;
  container.appendChild(div);
  setTimeout(() => div.remove(), 3500);
}

/* =========================================================
   Ganhos offline
   ========================================================= */

function applyOfflineEarnings() {
  const elapsedMs = Date.now() - (state.lastSave || Date.now());
  const elapsedSec = Math.min(elapsedMs / 1000, 8 * 3600); // limite de 8 horas
  if (elapsedSec < 5) return;
  const income = totalIncomePerSecond();
  if (income <= 0) return;
  const earned = income * elapsedSec;
  earnMoney(earned);
  toast(`Enquanto você esteve fora, sua empresa rendeu ${formatMoney(earned)}!`);
}

/* =========================================================
   Loop do jogo
   ========================================================= */

function tick() {
  // renda passiva das empresas + dividendos da carteira de ações
  const passive = businessIncomePerSecond() + portfolioValue() * stockIncomeRate();
  if (passive > 0) earnMoney(passive);

  // clique automático
  if (hasAutoClick()) earnMoney(clickValue());

  // flutuação da bolsa de valores
  if (stocksUnlocked()) {
    STOCK_DEFS.forEach(def => {
      const s = state.stocks[def.id];
      s.prevPrice = s.price;
      const shock = (Math.random() - 0.5) * 2 * def.volatility;
      s.price = Math.max(0.5, s.price * (1 + def.drift + shock));
    });
  }

  renderAll();
}

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });
}

function setupEvents() {
  el.clickBtn.addEventListener('click', doClick);

  el.businessList.addEventListener('click', e => {
    const id = e.target.dataset.buy;
    if (id) buyBusiness(id);
  });

  el.stockList.addEventListener('click', e => {
    if (e.target.dataset.buyStock) buyStock(e.target.dataset.buyStock);
    if (e.target.dataset.sellStock) sellStock(e.target.dataset.sellStock, false);
    if (e.target.dataset.sellAllStock) sellStock(e.target.dataset.sellAllStock, true);
  });

  el.upgradeList.addEventListener('click', e => {
    const id = e.target.dataset.buyUpgrade;
    if (id) buyUpgrade(id);
  });

  el.prestigeBtn.addEventListener('click', doPrestige);

  document.getElementById('btn-save').addEventListener('click', () => saveState(true));
  document.getElementById('btn-reset').addEventListener('click', resetGame);

  window.addEventListener('beforeunload', () => saveState(false));
}

function init() {
  setupTabs();
  setupEvents();
  applyOfflineEarnings();
  renderAll();
  setInterval(tick, 1000);
  setInterval(() => saveState(false), 10000);
}

init();
