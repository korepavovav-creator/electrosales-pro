(function(){
function initRoiTab() {
  const nav = document.querySelector('.nav-tabs');
  const viewCalc = document.getElementById('viewCalc');
  if (!nav || !viewCalc || document.getElementById('tRoi')) return;

  const btn = document.createElement('button');
  btn.id = 'tRoi';
  btn.className = 'tab-btn';
  btn.textContent = '💰 Обоснование бюджета (ТЭО)';
  nav.appendChild(btn);

  const viewRoi = document.createElement('div');
  viewRoi.id = 'viewRoi';
  viewRoi.style.display = 'none';
  viewCalc.parentNode.appendChild(viewRoi);

  btn.onclick = () => {
    ['viewSales', 'viewCalc', 'viewQuiz'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    viewRoi.style.display = 'block';
    nav.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('act'));
    btn.classList.add('act');
    renderRoiPage();
  };
}

function renderRoiPage() {
  const box = document.getElementById('viewRoi');
  if (!box) return;
  box.innerHTML = '';

  const intro = document.createElement('div');
  intro.className = 'panel';
  intro.innerHTML = '<strong style="font-size:17px;color:#0f172a;">📊 Инженерное ТЭО (Технико-экономическое обоснование)</strong><div style="font-size:13.5px;color:#475569;margin-top:4px;">Расчёты построены на физических параметрах сети и методике Приказа Минэнерго № 380.</div>';
  box.appendChild(intro);

  const grid = document.createElement('div');
  grid.id = 'roiGridMain';
  grid.className = 'calc-grid';

  const c1 = document.createElement('div');
  c1.className = 'calc-card';
  c1.innerHTML = '<h3>1. Окупаемость УКРМ (Приказ Минэнерго № 380)</h3>' +
    '<label>Активное потребление (кВт·ч/мес) и Тариф передачи (руб./кВт·ч):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rUkW" value="150000" oninput="calcRoi1()"><input type="number" step="0.1" id="rUkTar" value="2.8" oninput="calcRoi1()"></div>' +
    '<label>Фактический cos φ (норматив ≥ 0.94 / tg φ ≤ 0.35):</label>' +
    '<input type="number" step="0.01" id="rUkCos" value="0.76" oninput="calcRoi1()">' +
    '<label>Цена УКРМ/УКРМФ с монтажом и ПНР (руб.):</label>' +
    '<input type="number" id="rUkCost" value="340000" oninput="calcRoi1()">' +
    '<div class="calc-res" id="resRoi1"></div>' +
    '<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo(\'ukrm\')">📥 Выгрузить ТЭО в Word (.doc)</button>';

  const c2 = document.createElement('div');
  c2.className = 'calc-card';
  c2.innerHTML = '<h3>2. Разгрузка ТП вместо покупки кВт у сетей</h3>' +
    '<label>Мощность ТП (кВА) и Режим резервирования (Кз по СП 256):</label>' +
    '<div style="display:flex;gap:8px"><select id="rTpS" onchange="calcRoi2()"><option value="400">400 кВА</option><option value="630" selected>630 кВА</option><option value="1000">1000 кВА</option><option value="1600">1600 кВА</option></select>' +
    '<select id="rTpKz" onchange="calcRoi2()"><option value="0.70" selected>2 ТП (Кз = 0.70)</option><option value="0.85">1 ТП (Кз = 0.85)</option></select></div>' +
    '<label>Текущий cos φ и Целевой cos φ (после УКРМ):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" step="0.01" id="rTpC1" value="0.72" oninput="calcRoi2()"><input type="number" step="0.01" id="rTpC2" value="0.95" oninput="calcRoi2()"></div>' +
    '<label>Ставка ТУ у сетей (руб./кВт) и Цена УКРМ под ключ (руб.):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rTpNet" value="25000" oninput="calcRoi2()"><input type="number" id="rTpCost" value="390000" oninput="calcRoi2()"></div>' +
    '<div class="calc-res" id="resRoi2"></div>' +
    '<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo(\'capex\')">📥 Выгрузить ТЭО в Word (.doc)</button>';

  const c3 = document.createElement('div');
  c3.className = 'calc-card';
  c3.innerHTML = '<h3>3. Шинопровод vs Кабель (по току линии In)</h3>' +
    '<label>Номинальный ток линии In (А) и Длина трассы (м):</label>' +
    '<div style="display:flex;gap:8px"><select id="rBusI" onchange="calcRoi3()">' +
    '<option value="400">400 А (1 кабель на фазу)</option><option value="800">800 А (2 кабеля на фазу)</option>' +
    '<option value="1600" selected>1600 А (4 кабеля 240 мм²/фазу)</option><option value="2500">2500 А (6 кабелей 240 мм²/фазу)</option><option value="3200">3200 А (8 кабелей 240 мм²/фазу)</option>' +
    '</select><input type="number" id="rBusL" value="100" oninput="calcRoi3()"></div>' +
    '<label>Бюджет шинопровода под ключ (руб.) и Кабеля с СМР (руб.):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rBusP1" value="1650000" oninput="calcRoi3()"><input type="number" id="rBusP2" value="1890000" oninput="calcRoi3()"></div>' +
    '<div class="calc-res" id="resRoi3"></div>' +
    '<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo(\'bus\')">📥 Выгрузить ТЭО в Word (.doc)</button>';

  const c4 = document.createElement('div');
  c4.className = 'calc-card';
  c4.innerHTML = '<h3>4. ЧРП на насосах / вентиляторах (учёт напора)</h3>' +
    '<label>Мощность двигателя (кВт) и Часов работы в год:</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rVfdP" value="37" oninput="calcRoi4()"><input type="number" id="rVfdH" value="6500" oninput="calcRoi4()"></div>' +
    '<label>Характер сети и Снижение оборотов (%):</label>' +
    '<div style="display:flex;gap:6px"><select id="rVfdType" onchange="calcRoi4()"><option value="dyn">Вентиляция / циркуляция (Hст ≈ 0)</option><option value="stat" selected>Насос с противодавлением (Hст ≈ 40%)</option></select>' +
    '<select id="rVfdDrop" onchange="calcRoi4()"><option value="15">-15% оборотов</option><option value="20" selected>-20% оборотов</option></select></div>' +
    '<label>Тариф (руб./кВт·ч) и Цена шкафа с ЧРП и СМР (руб.):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" step="0.1" id="rVfdTar" value="7.5" oninput="calcRoi4()"><input type="number" id="rVfdCost" value="280000" oninput="calcRoi4()"></div>' +
    '<div class="calc-res" id="resRoi4"></div>' +
    '<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo(\'vfd\')">📥 Выгрузить ТЭО в Word (.doc)</button>';

  grid.append(c1, c2, c3, c4);
  box.appendChild(grid);
  calcRoi1(); calcRoi2(); calcRoi3(); calcRoi4();
  if (typeof renderExtraRoiCards === 'function') renderExtraRoiCards(grid);
}

window.teoTexts = {};

window.calcRoi1 = function() {
  const w = parseFloat(document.getElementById('rUkW').value) || 0;
  const tar = parseFloat(document.getElementById('rUkTar').value) || 0;
  const cos = Math.min(0.99, Math.max(0.4, parseFloat(document.getElementById('rUkCos').value) || 0.76));
  const cost = parseFloat(document.getElementById('rUkCost').value) || 0;
  const tgFact = Math.tan(Math.acos(cos));
  const deltaTg = Math.max(0, tgFact - 0.35);
  const kNadb = 0.5 * deltaTg;
  const saveMonth = w * tar * kNadb;
  const months = saveMonth > 0 ? (cost / saveMonth) : 0;
  const txt = 'Фактический tg φ = ' + tgFact.toFixed(2) + ' (превышение нормы 0.35 на ' + deltaTg.toFixed(2) + ')\nПовышающая надбавка к тарифу передачи: +' + (kNadb * 100).toFixed(1) + '% (~' + Math.round(saveMonth).toLocaleString('ru-RU') + ' руб./мес.)\n' + (deltaTg > 0 ? 'Срок окупаемости УКРМ: ' + months.toFixed(1) + ' мес.' : '✅ Надбавки нет (cos φ ≥ 0.94).');
  document.getElementById('resRoi1').innerText = txt;
  window.teoTexts.ukrm = 'ТЭО: КОМПЕНСАЦИЯ РЕАКТИВНОЙ МОЩНОСТИ (ПРИКАЗ МИНЭНЕРГО № 380)\n' + txt;
};

window.calcRoi2 = function() {
  const s = parseFloat(document.getElementById('rTpS').value) || 630;
  const kz = parseFloat(document.getElementById('rTpKz').value) || 0.70;
  const c1 = parseFloat(document.getElementById('rTpC1').value) || 0.72;
  const c2 = parseFloat(document.getElementById('rTpC2').value) || 0.95;
  const net = parseFloat(document.getElementById('rTpNet').value) || 25000;
  const cost = parseFloat(document.getElementById('rTpCost').value) || 390000;
  const freeKw = Math.max(0, s * kz * (c2 - c1));
  const netCost = freeKw * net;
  const diff = netCost - cost;
  const txt = 'Высвобождаемая мощность (при Кз=' + kz + '): +' + freeKw.toFixed(1) + ' кВт\nПокупка этих кВт по ставке ТУ сетей: ~' + Math.round(netCost).toLocaleString('ru-RU') + ' руб.\nЧистая экономия CAPEX: ' + Math.round(diff).toLocaleString('ru-RU') + ' руб.';
  document.getElementById('resRoi2').innerText = txt;
  window.teoTexts.capex = 'ТЭО: ВЫСВОБОЖДЕНИЕ МОЩНОСТИ ТП (' + s + ' кВА) С УЧЁТОМ Кз = ' + kz + '\n' + txt;
};

window.calcRoi3 = function() {
  const curr = parseInt(document.getElementById('rBusI').value, 10) || 1600;
  const len = parseFloat(document.getElementById('rBusL').value) || 100;
  const pBus = parseFloat(document.getElementById('rBusP1').value) || 0;
  const pCab = parseFloat(document.getElementById('rBusP2').value) || 0;
  const nCables = Math.max(1, Math.round(curr / 400));
  const diff = pCab - pBus;
  const note = curr <= 400 ? '⚠️ При токе ' + curr + ' А кабель дешевле шинопровода.' : (diff >= 0 ? '✅ На токе ' + curr + ' А (' + nCables + ' ниток/фазу) ШП дешевле под ключ на ' + Math.round(diff).toLocaleString('ru-RU') + ' руб.' : 'Разница: ' + Math.abs(Math.round(diff)).toLocaleString('ru-RU') + ' руб.');
  const txt = 'Эквивалент на ' + curr + ' А: ' + nCables + ' × (4×240 мм²) на фазу\n' + note;
  document.getElementById('resRoi3').innerText = txt;
  window.teoTexts.bus = 'ТЭО: ШИНОПРОВОД ' + curr + ' А ПРОТИВ КАБЕЛЯ (' + len + ' м)\n' + txt;
};

window.calcRoi4 = function() {
  const p = parseFloat(document.getElementById('rVfdP').value) || 0;
  const h = parseFloat(document.getElementById('rVfdH').value) || 0;
  const type = document.getElementById('rVfdType').value;
  const drop = parseFloat(document.getElementById('rVfdDrop').value) || 20;
  const tar = parseFloat(document.getElementById('rVfdTar').value) || 0;
