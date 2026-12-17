(function(){
function initRoi() {
  const nav = document.querySelector('.nav-tabs');
  const vCalc = document.getElementById('viewCalc');
  if (!nav || !vCalc || document.getElementById('tRoi')) return;

  const btn = document.createElement('button');
  btn.id = 'tRoi';
  btn.className = 'tab-btn';
  btn.textContent = '💰 Обоснование бюджета (ТЭО)';
  nav.appendChild(btn);

  const vRoi = document.createElement('div');
  vRoi.id = 'viewRoi';
  vRoi.style.display = 'none';
  vCalc.parentNode.appendChild(vRoi);

  btn.onclick = function() {
    ['viewSales', 'viewCalc', 'viewQuiz'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    vRoi.style.display = 'block';
    nav.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('act'));
    btn.classList.add('act');
    drawRoi();
  };
}

function addCard(grid, title, html, resId, key) {
  const c = document.createElement('div');
  c.className = 'calc-card';
  c.innerHTML = '<h3>' + title + '</h3>' + html + '<div class="calc-res" id="' + resId + '"></div>';
  const b = document.createElement('button');
  b.className = 'btn-w';
  b.style.cssText = 'margin:8px 0 0 0;width:100%';
  b.textContent = '📥 Выгрузить ТЭО в Word (.doc)';
  b.onclick = function() {
    const txt = 'ИНЖЕНЕРНОЕ ТЕХНИКО-ЭКОНОМИЧЕСКОЕ ОБОСНОВАНИЕ\n==================================================\n\n' + (window.teoTexts[key] || '');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff', txt], { type: 'application/msword' }));
    a.download = 'TEO_' + key + '.doc';
    a.click();
  };
  c.appendChild(b);
  grid.appendChild(c);
}

function drawRoi() {
  const box = document.getElementById('viewRoi');
  if (!box) return;
  box.innerHTML = '<div class="panel"><strong style="font-size:17px">📊 Инженерное ТЭО (Обоснование бюджета для энергетика и финдиректора)</strong><div style="font-size:13px;color:#475569;margin-top:4px">Расчёты учитывают коэффициенты пучковой прокладки ПУЭ, паспортные потери ТП, статический напор и Приказ Минэнерго № 380.</div></div>';
  const g = document.createElement('div');
  g.className = 'calc-grid';

  addCard(g, '1. Окупаемость УКРМ (Приказ Минэнерго № 380)',
    '<label>Потребление (кВт·ч/мес) и Тариф передачи (руб.):</label><div style="display:flex;gap:6px"><input type="number" id="rUkW" value="180000" oninput="cR1()"><input type="number" step="0.1" id="rUkTar" value="2.9" oninput="cR1()"></div>' +
    '<label>Фактический cos φ (норматив ≥ 0.94 / tg φ ≤ 0.35):</label><input type="number" step="0.01" id="rUkCos" value="0.75" oninput="cR1()">' +
    '<label>Бюджет УКРМ/УКРМФ с монтажом и ПНР (руб.):</label><input type="number" id="rUkCost" value="360000" oninput="cR1()">', 'resR1', 'ukrm');

  addCard(g, '2. Разгрузка ТП вместо покупки кВт у сетей',
    '<label>Мощность ТП (кВА) и Кз по СП 256:</label><div style="display:flex;gap:6px"><select id="rTpS" onchange="cR2()"><option value="400">400 кВА</option><option value="630" selected>630 кВА</option><option value="1000">1000 кВА</option><option value="1600">1600 кВА</option></select><select id="rTpKz" onchange="cR2()"><option value="0.70" selected>2 ТП (Кз=0.70)</option><option value="0.85">1 ТП (Кз=0.85)</option></select></div>' +
    '<label>Текущий и Целевой cos φ:</label><div style="display:flex;gap:6px"><input type="number" step="0.01" id="rTpC1" value="0.72" oninput="cR2()"><input type="number" step="0.01" id="rTpC2" value="0.95" oninput="cR2()"></div>' +
    '<label>Ставка ТУ сетей (руб./кВт) и Цена УКРМ с СМР (руб.):</label><div style="display:flex;gap:6px"><input type="number" id="rTpNet" value="25000" oninput="cR2()"><input type="number" id="rTpCost" value="390000" oninput="cR2()"></div>', 'resR2', 'capex');

  addCard(g, '3. Шинопровод vs Кабель (ПУЭ + потери нагрева)',
    '<label>Номинальный ток In (А) и Материал:</label><div style="display:flex;gap:6px"><select id="rBusI" onchange="cR3()"><option value="400">400 А</option><option value="800">800 А</option><option value="1600" selected>1600 А</option><option value="2500">2500 А</option><option value="3200">3200 А</option></select><select id="rBusMat" onchange="cR3()"><option value="al" selected>Алюминий (Al)</option><option value="cu">Медь (Cu)</option></select></div>' +
    '<label>Длина трассы (м) и Кол-во отводов/коробок (шт.):</label><div style="display:flex;gap:6px"><input type="number" id="rBusL" value="100" oninput="cR3()"><input type="number" id="rBusTap" value="8" oninput="cR3()"></div>', 'resR3', 'bus');

  addCard(g, '4. ЧРП на насосах/вентиляторах (учёт напора)',
    '<label>Мощность (кВт) и Часов работы в год:</label><div style="display:flex;gap:6px"><input type="number" id="rVfdP" value="37" oninput="cR4()"><input type="number" id="rVfdH" value="6500" oninput="cR4()"></div>' +
    '<label>Характер сети и Снижение оборотов:</label><div style="display:flex;gap:6px"><select id="rVfdType" onchange="cR4()"><option value="dyn">Вентиляция (Hст≈0)</option><option value="stat" selected>Насос (Hст≈40%)</option></select><select id="rVfdDrop" onchange="cR4()"><option value="15">-15%</option><option value="20" selected>-20%</option></select></div>' +
    '<label>Тариф (руб.) и Цена шкафа ЧРП с СМР (руб.):</label><div style="display:flex;gap:6px"><input type="number" step="0.1" id="rVfdTar" value="7.5" oninput="cR4()"><input type="number" id="rVfdCost" value="280000" oninput="cR4()"></div>', 'resR4', 'vfd');

  box.appendChild(g);
  window.teoTexts = {};
  cR1(); cR2(); cR3(); cR4();
  if (typeof renderExtraRoiCards === 'function') renderExtraRoiCards(g);
}

window.cR1 = function() {
  const w = +document.getElementById('rUkW').value || 0, tar = +document.getElementById('rUkTar').value || 0;
  const cos = Math.min(0.99, Math.max(0.4, +document.getElementById('rUkCos').value || 0.75)), cost = +document.getElementById('rUkCost').value || 0;
  const tgFact = Math.tan(Math.acos(cos)), dtg = Math.max(0, tgFact - 0.35);
  const pAvg = w / 500; // Оценочная средняя активная мощность при 500 ч/мес
  const needKvar = Math.ceil(pAvg * dtg);
  const save = w * tar * 0.5 * dtg;
  const t = 'Расчётная мощность УКРМ: ~' + needKvar + ' кВАр (tg φ снижается с ' + tgFact.toFixed(2) + ' до 0.35)\n' +
    'Экономия на надбавке (Приказ № 380): ~' + Math.round(save).toLocaleString('ru-RU') + ' руб./мес.\n' +
    (dtg > 0 ? 'Срок окупаемости: ' + (cost / save).toFixed(1) + ' мес.' : '✅ Надбавки нет (cos φ ≥ 0.94).');
  document.getElementById('resR1').innerText = t; window.teoTexts.ukrm = 'ОКУПАЕМОСТЬ УКРМ:\n' + t;
};

window.cR2 = function() {
  const s = +document.getElementById('rTpS').value || 630, kz = +document.getElementById('rTpKz').value || 0.7;
  const c1 = +document.getElementById('rTpC1').value || 0.72, c2 = +document.getElementById('rTpC2').value || 0.95;
  const net = +document.getElementById('rTpNet').value || 25000, cost = +document.getElementById('rTpCost').value || 390000;
  const kw = Math.max(0, s * kz * (c2 - c1)), diff = kw * net - cost;
  const t = 'Высвобождаемая мощность ТП (при Кз=' + kz + '): +' + kw.toFixed(1) + ' кВт\n' +
    'Покупка этих кВт у сетей: ' + Math.round(kw * net).toLocaleString('ru-RU') + ' руб.\n' +
    'Чистая экономия CAPEX: ' + Math.round(diff).toLocaleString('ru-RU') + ' руб.';
  document.getElementById('resR2').innerText = t; window.teoTexts.capex = 'РАЗГРУЗКА ТП:\n' + t;
};

window.cR3 = function() {
  const i = +document.getElementById('rBusI').value || 1600;
  const mat = document.getElementById('rBusMat').value;
  const len = +document.getElementById('rBusL').value || 100;
  const taps = +document.getElementById('rBusTap').value || 0;

  // Учитываем коэффициент снижения тока при пучковой прокладке кабелей в лотке (ПУЭ табл. 1.3.26: ~0.75 для пучка)
  const kGroup = i <= 400 ? 1.0 : (i <= 800 ? 0.85 : 0.75);
  const oneCabAmp = (mat === 'cu' ? 430 : 335) * kGroup;
  const nCables = Math.max(1, Math.ceil(i / oneCabAmp));

  // Цена 1 м кабеля 4х240 (Al ~ 4800 руб/м, Cu ~ 13500 руб/м) + лоток (2400 руб/м за ярус) + СМР (3200 руб/м за нитку) + опрессовка концов (4500 руб/нитку)
  const cabMeterPrice = mat === 'cu' ? 13500 : 4800;
  const cabTotal = len * (nCables * cabMeterPrice + nCables * 3200 + Math.ceil(nCables / 2) * 2400) + (nCables * 4500) + (taps * 38000);

  // Смета шинопровода с СМР и отводными коробками
  const busPricesAl = { 400: 14500, 800: 19500, 1600: 29500, 2500: 43000, 3200: 56000 };
  const busMeterPrice = (busPricesAl[i] || 29500) * (mat === 'cu' ? 1.55 : 1.0);
  const busTotal = len * (busMeterPrice + 2600) + (taps * 25000);

  const diff = cabTotal - busTotal;
  const t = 'На ток ' + i + ' А (ПУЭ с Кп=' + kGroup + '): нужно ' + nCables + ' ниток (4×240 мм²) в параллель\n' +
    'Смета кабеля с лотками и СМР: ~' + Math.round(cabTotal).toLocaleString('ru-RU') + ' руб.\n' +
    'Смета шинопровода (' + (mat === 'cu' ? 'Cu' : 'Al') + ') с коробками: ~' + Math.round(busTotal).toLocaleString('ru-RU') + ' руб.\n' +
    (diff >= 0 ? '✅ Экономия с шинопроводом: ' + Math.round(diff).toLocaleString('ru-RU') + ' руб.' : '⚠️ На данном токе/материале кабель дешевле на ' + Math.abs(Math.round(diff)).toLocaleString('ru-RU') + ' руб.');
  document.getElementById('resR3').innerText = t; window.teoTexts.bus = 'ШИНОПРОВОД VS КАБЕЛЬ:\n' + t;
};

window.cR4 = function() {
  const p = +document.getElementById('rVfdP').value || 0, h = +document.getElementById('rVfdH').value || 0;
  const tp = document.getElementById('rVfdType').value, r = 1 - (+document.getElementById('rVfdDrop').value || 20) / 100;
  const tar = +document.getElementById('rVfdTar').value || 0, cost = +document.getElementById('rVfdCost').value || 0;
  const pr = tp === 'dyn' ? Math.pow(r, 3) : (0.4 * r + 0.6 * Math.pow(r, 3));
  const kw = Math.max(0, (p - (p * pr) / 0.97) * 0.85 * h), rub = kw * tar;
  const t = 'Экономия э/э: ' + Math.round(kw).toLocaleString('ru-RU') + ' кВт·ч/год (' + Math.round(rub).toLocaleString('ru-RU') + ' руб./год)\n' +
