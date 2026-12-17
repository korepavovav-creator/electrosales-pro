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
    const txt = 'ТЕХНИКО-ЭКОНОМИЧЕСКОЕ ОБОСНОВАНИЕ\n====================================\n\n' + (window.teoTexts[key] || '');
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
  box.innerHTML = '<div class="panel"><strong style="font-size:17px">📊 Инженерное ТЭО (Обоснование бюджета для ЛПР)</strong></div>';
  const g = document.createElement('div');
  g.className = 'calc-grid';

  addCard(g, '1. Окупаемость УКРМ (Приказ № 380)',
    '<label>Потребление (кВт·ч/мес) и Тариф передачи (руб.):</label>' +
    '<div style="display:flex;gap:6px"><input type="number" id="rUkW" value="180000" oninput="cR1()"><input type="number" step="0.1" id="rUkTar" value="2.9" oninput="cR1()"></div>' +
    '<label>Фактический cos φ (норматив ≥ 0.94 / tg φ ≤ 0.35):</label>' +
    '<input type="number" step="0.01" id="rUkCos" value="0.75" oninput="cR1()">' +
    '<label>Бюджет УКРМ с монтажом и ПНР (руб.):</label>' +
    '<input type="number" id="rUkCost" value="360000" oninput="cR1()">', 'resR1', 'ukrm');

  addCard(g, '2. Разгрузка ТП вместо покупки кВт у сетей',
    '<label>Мощность ТП (кВА) и Кз по СП 256:</label>' +
    '<div style="display:flex;gap:6px"><select id="rTpS" onchange="cR2()"><option value="400">400 кВА</option><option value="630" selected>630 кВА</option><option value="1000">1000 кВА</option><option value="1600">1600 кВА</option></select>' +
    '<select id="rTpKz" onchange="cR2()"><option value="0.70" selected>2 ТП (Кз=0.70)</option><option value="0.85">1 ТП (Кз=0.85)</option></select></div>' +
    '<label>Текущий и Целевой cos φ:</label>' +
    '<div style="display:flex;gap:6px"><input type="number" step="0.01" id="rTpC1" value="0.72" oninput="cR2()"><input type="number" step="0.01" id="rTpC2" value="0.95" oninput="cR2()"></div>' +
    '<label>Ставка ТУ сетей (руб./кВт) и Цена УКРМ (руб.):</label>' +
    '<div style="display:flex;gap:6px"><input type="number" id="rTpNet" value="25000" oninput="cR2()"><input type="number" id="rTpCost" value="390000" oninput="cR2()"></div>', 'resR2', 'capex');

  addCard(g, '3. Шинопровод vs Кабель (ПУЭ + смета СМР)',
    '<label>Номинальный ток In (А) и Материал:</label>' +
    '<div style="display:flex;gap:6px"><select id="rBusI" onchange="cR3()"><option value="400">400 А</option><option value="800">800 А</option><option value="1600" selected>1600 А</option><option value="2500">2500 А</option><option value="3200">3200 А</option></select>' +
    '<select id="rBusMat" onchange="cR3()"><option value="al" selected>Алюминий (Al)</option><option value="cu">Медь (Cu)</option></select></div>' +
    '<label>Длина трассы (м) и Кол-во отводов (шт.):</label>' +
    '<div style="display:flex;gap:6px"><input type="number" id="rBusL" value="100" oninput="cR3()"><input type="number" id="rBusTap" value="8" oninput="cR3()"></div>', 'resR3', 'bus');

  addCard(g, '4. ЧРП на насосах/вентиляторах (учёт напора)',
    '<label>Мощность (кВт) и Часов работы в год:</label>' +
    '<div style="display:flex;gap:6px"><input type="number" id="rVfdP" value="37" oninput="cR4()"><input type="number" id="rVfdH" value="6500" oninput="cR4()"></div>' +
    '<label>Сеть и Снижение оборотов:</label>' +
    '<div style="display:flex;gap:6px"><select id="rVfdType" onchange="cR4()"><option value="dyn">Вентиляция (Hст≈0)</option><option value="stat" selected>Насос (Hст≈40%)</option></select>' +
    '<select id="rVfdDrop" onchange="cR4()"><option value="15">-15%</option><option value="20" selected>-20%</option></select></div>' +
    '<label>Тариф (руб.) и Цена шкафа ЧРП с СМР (руб.):</label>' +
    '<div style="display:flex;gap:6px"><input type="number" step="0.1" id="rVfdTar" value="7.5" oninput="cR4()"><input type="number" id="rVfdCost" value="280000" oninput="cR4()"></div>', 'resR4', 'vfd');

  box.appendChild(g);
  window.teoTexts = {};
  cR1(); cR2(); cR3(); cR4();
  if (typeof renderExtraRoiCards === 'function') renderExtraRoiCards(g);
}

window.cR1 = function() {
  const w = +document.getElementById('rUkW').value || 0;
  const tar = +document.getElementById('rUkTar').value || 0;
  const cos = Math.min(0.99, Math.max(0.4, +document.getElementById('rUkCos').value || 0.75));
  const cost = +document.getElementById('rUkCost').value || 0;
  const tg = Math.tan(Math.acos(cos));
  const dtg = Math.max(0, tg - 0.35);
  const kvar = Math.ceil((w / 500) * dtg);
  const save = w * tar * 0.5 * dtg;
  const t = 'Мощность УКРМ: ~' + kvar + ' кВАр (tg φ с ' + tg.toFixed(2) + ' до 0.35)\n' +
    'Экономия (Приказ № 380): ~' + Math.round(save).toLocaleString('ru-RU') + ' руб./мес.\n' +
    (dtg > 0 ? 'Окупаемость: ' + (cost / save).toFixed(1) + ' мес.' : '✅ Надбавки нет.');
  document.getElementById('resR1').innerText = t;
  window.teoTexts.ukrm = 'ОКУПАЕМОСТЬ УКРМ:\n' + t;
};

window.cR2 = function() {
  const s = +document.getElementById('rTpS').value || 630;
  const kz = +document.getElementById('rTpKz').value || 0.7;
  const c1 = +document.getElementById('rTpC1').value || 0.72;
  const c2 = +document.getElementById('rTpC2').value || 0.95;
  const net = +document.getElementById('rTpNet').value || 25000;
  const cost = +document.getElementById('rTpCost').value || 390000;
  const kw = Math.max(0, s * kz * (c2 - c1));
  const diff = kw * net - cost;
  const t = 'Высвобождаемая мощность (Кз=' + kz + '): +' + kw.toFixed(1) + ' кВт\n' +
    'Экономия CAPEX на ТУ сетей: ' + Math.round(diff).toLocaleString('ru-RU') + ' руб.';
  document.getElementById('resR2').innerText = t;
  window.teoTexts.capex = 'РАЗГРУЗКА ТП:\n' + t;
};

window.cR3 = function() {
  const i = +document.getElementById('rBusI').value || 1600;
  const mat = document.getElementById('rBusMat').value;
  const len = +document.getElementById('rBusL').value || 100;
  const taps = +document.getElementById('rBusTap').value || 0;

  let nCab = 1, cabDesc = '', pCabM = 0;
  if (i <= 400) {
    cabDesc = mat === 'cu' ? '1 × (4×185 мм²)' : '1 × (4×240 мм²)';
    pCabM = mat === 'cu' ? 9800 : 3900;
  } else {
    const kg = i <= 800 ? 0.85 : 0.75;
    nCab = Math.max(2, Math.ceil(i / ((mat === 'cu' ? 430 : 340) * kg)));
    cabDesc = nCab + ' × (4×240 мм²), ПУЭ Кп=' + kg;
    pCabM = mat === 'cu' ? 13500 : 4800;
  }

  // Реальная смета материалов + СМР
  const cabMat = len * (nCab * pCabM + Math.ceil(nCab / 2) * 2400) + taps * (i <= 400 ? 18000 : 42000);
  const cabWork = len * nCab * 3200 + nCab * 5000;
  const cabTotal = cabMat + cabWork;

  const bAl = { 400: 15500, 800: 21000, 1600: 32000, 2500: 46000, 3200: 61000 };
  const busMat = len * ((bAl[i] || 32000) * (mat === 'cu' ? 1.55 : 1.0)) + taps * (i <= 400 ? 17000 : 28000);
  const busWork = len * 2200;
  const busTotal = busMat + busWork;

  const daysSaved = Math.max(2, Math.round((len * nCab) / 25));
  const diff = cabTotal - busTotal;

  let verdict = '';
  if (i <= 400 && taps < 6) {
    verdict = '⚠️ На 400 А кабель дешевле на ' + Math.abs(Math.round(diff)).toLocaleString('ru-RU') + ' руб. ШП оправдан только при частой перестановке станков.';
  } else if (diff >= 0) {
    verdict = '✅ За счёт экономии на лотках и СМР (' + Math.round(cabWork - busWork).toLocaleString('ru-RU') + ' руб.) ШП выгоднее под ключ на ' + Math.round(diff).toLocaleString('ru-RU') + ' руб.';
  } else {
    verdict = 'ℹ️ ШП дороже на ' + Math.abs(Math.round(diff)).toLocaleString('ru-RU') + ' руб., но экономит ~' + daysSaved + ' дн. монтажа, 70% места в шахте и затраты при переносе нагрузки.';
  }

  const t = 'На ' + i + ' А (' + (mat === 'cu' ? 'Медь' : 'Алюминий') + '): ' + cabDesc + '\n' +
    'Кабель под ключ: ~' + Math.round(cabTotal).toLocaleString('ru-RU') + ' руб. (в т.ч. СМР ' + Math.round(cabWork).toLocaleString('ru-RU') + ' руб.)\n' +
    'Шинопровод под ключ: ~' + Math.round(busTotal).toLocaleString('ru-RU') + ' руб. (в т.ч. СМР ' + Math.round(busWork).toLocaleString('ru-RU') + ' руб.)\n' + verdict;

  document.getElementById('resR3').innerText = t;
  window.teoTexts.bus = 'СРАВНЕНИЕ ШИНОПРОВОДА И КАБЕЛЯ:\n' + t;
};


window.cR4 = function() {
  const p = +document.getElementById('rVfdP').value || 0;
  const h = +document.getElementById('rVfdH').value || 0;
  const tp = document.getElementById('rVfdType').value;
  const r = 1 - (+document.getElementById('rVfdDrop').value || 20) / 100;
  const tar = +document.getElementById('rVfdTar').value || 0;
  const cost = +document.getElementById('rVfdCost').value || 0;
  const pr = tp === 'dyn' ? Math.pow(r, 3) : (0.4 * r + 0.6 * Math.pow(r, 3));
  const kw = Math.max(0, (p - (p * pr) / 0.97) * 0.85 * h);
  const rub = kw * tar;
  const t = 'Экономия э/э: ' + Math.round(kw).toLocaleString('ru-RU') + ' кВт·ч/год (' + Math.round(rub).toLocaleString('ru-RU') + ' руб./год)\n' +
    'Окупаемость: ' + (rub > 0 ? (cost / (rub / 12)).toFixed(1) : 0) + ' мес.';
  document.getElementById('resR4').innerText = t;
  window.teoTexts.vfd = 'ОКУПАЕМОСТЬ ЧРП:\n' + t;
};

setInterval(initRoi, 400);
})();
