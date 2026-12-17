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
  box.innerHTML = '<div class="panel"><strong style="font-size:17px">📊 Инженерное ТЭО (Обоснование бюджета для ЛПР)</strong><div style="font-size:13px;color:#475569;margin-top:4px">Учтены физика сети, коэффициенты загрузки, потери х.х./к.з. и Приказ Минэнерго № 380.</div></div>';
  const g = document.createElement('div');
  g.className = 'calc-grid';

  addCard(g, '1. Окупаемость УКРМ (Приказ № 380)',
    '<label>Потребление (кВт·ч/мес) и Тариф передачи (руб.):</label><div style="display:flex;gap:6px"><input type="number" id="rUkW" value="150000" oninput="cR1()"><input type="number" step="0.1" id="rUkTar" value="2.8" oninput="cR1()"></div>' +
    '<label>Фактический cos φ (норма ≥ 0.94 / tg φ ≤ 0.35):</label><input type="number" step="0.01" id="rUkCos" value="0.76" oninput="cR1()">' +
    '<label>Цена УКРМ с монтажом и ПНР (руб.):</label><input type="number" id="rUkCost" value="340000" oninput="cR1()">', 'resR1', 'ukrm');

  addCard(g, '2. Разгрузка ТП вместо покупки кВт у сетей',
    '<label>Мощность ТП (кВА) и Кз по СП 256:</label><div style="display:flex;gap:6px"><select id="rTpS" onchange="cR2()"><option value="400">400 кВА</option><option value="630" selected>630 кВА</option><option value="1000">1000 кВА</option><option value="1600">1600 кВА</option></select><select id="rTpKz" onchange="cR2()"><option value="0.70" selected>2 ТП (Кз=0.7)</option><option value="0.85">1 ТП (Кз=0.85)</option></select></div>' +
    '<label>Текущий и Целевой cos φ:</label><div style="display:flex;gap:6px"><input type="number" step="0.01" id="rTpC1" value="0.72" oninput="cR2()"><input type="number" step="0.01" id="rTpC2" value="0.95" oninput="cR2()"></div>' +
    '<label>Ставка ТУ сетей (руб./кВт) и Цена УКРМ (руб.):</label><div style="display:flex;gap:6px"><input type="number" id="rTpNet" value="25000" oninput="cR2()"><input type="number" id="rTpCost" value="390000" oninput="cR2()"></div>', 'resR2', 'capex');

  addCard(g, '3. Шинопровод vs Кабель (по току In)',
    '<label>Номинальный ток In (А) и Длина (м):</label><div style="display:flex;gap:6px"><select id="rBusI" onchange="cR3()"><option value="400">400 А (1 каб/ф)</option><option value="800">800 А (2 каб/ф)</option><option value="1600" selected>1600 А (4×240/ф)</option><option value="2500">2500 А (6×240/ф)</option><option value="3200">3200 А (8×240/ф)</option></select><input type="number" id="rBusL" value="100" oninput="cR3()"></div>' +
    '<label>Бюджет ШП (руб.) и Кабеля с СМР (руб.):</label><div style="display:flex;gap:6px"><input type="number" id="rBusP1" value="1650000" oninput="cR3()"><input type="number" id="rBusP2" value="1890000" oninput="cR3()"></div>', 'resR3', 'bus');

  addCard(g, '4. ЧРП на насосах/вентиляторах (учёт напора)',
    '<label>Мощность (кВт) и Часов работы в год:</label><div style="display:flex;gap:6px"><input type="number" id="rVfdP" value="37" oninput="cR4()"><input type="number" id="rVfdH" value="6500" oninput="cR4()"></div>' +
    '<label>Сеть и Снижение оборотов:</label><div style="display:flex;gap:6px"><select id="rVfdType" onchange="cR4()"><option value="dyn">Вентиляция (Hст≈0)</option><option value="stat" selected>Насос (Hст≈40%)</option></select><select id="rVfdDrop" onchange="cR4()"><option value="15">-15%</option><option value="20" selected>-20%</option></select></div>' +
    '<label>Тариф (руб.) и Цена шкафа ЧРП с СМР (руб.):</label><div style="display:flex;gap:6px"><input type="number" step="0.1" id="rVfdTar" value="7.5" oninput="cR4()"><input type="number" id="rVfdCost" value="280000" oninput="cR4()"></div>', 'resR4', 'vfd');

  box.appendChild(g);
  window.teoTexts = {};
  cR1(); cR2(); cR3(); cR4();
  if (typeof renderExtraRoiCards === 'function') renderExtraRoiCards(g);
}

window.cR1 = function() {
  const w = +document.getElementById('rUkW').value || 0, tar = +document.getElementById('rUkTar').value || 0;
  const cos = Math.min(0.99, Math.max(0.4, +document.getElementById('rUkCos').value || 0.76)), cost = +document.getElementById('rUkCost').value || 0;
  const dtg = Math.max(0, Math.tan(Math.acos(cos)) - 0.35), save = w * tar * 0.5 * dtg;
  const t = 'Превышение tg φ: +' + dtg.toFixed(2) + ' • Надбавка: +' + (50 * dtg).toFixed(1) + '% (~' + Math.round(save).toLocaleString('ru-RU') + ' руб./мес.)\n' + (dtg > 0 ? 'Срок окупаемости УКРМ: ' + (cost / save).toFixed(1) + ' мес.' : '✅ Надбавки нет.');
  document.getElementById('resR1').innerText = t; window.teoTexts.ukrm = 'ОКУПАЕМОСТЬ УКРМ:\n' + t;
};

window.cR2 = function() {
  const s = +document.getElementById('rTpS').value || 630, kz = +document.getElementById('rTpKz').value || 0.7;
  const c1 = +document.getElementById('rTpC1').value || 0.72, c2 = +document.getElementById('rTpC2').value || 0.95;
  const net = +document.getElementById('rTpNet').value || 25000, cost = +document.getElementById('rTpCost').value || 390000;
  const kw = Math.max(0, s * kz * (c2 - c1)), diff = kw * net - cost;
  const t = 'Высвобождаемая мощность (Кз=' + kz + '): +' + kw.toFixed(1) + ' кВт\nЭкономия на ТУ сетей: ' + Math.round(diff).toLocaleString('ru-RU') + ' руб.';
  document.getElementById('resR2').innerText = t; window.teoTexts.capex = 'РАЗГРУЗКА ТП:\n' + t;
};

window.cR3 = function() {
  const i = +document.getElementById('rBusI').value || 1600, p1 = +document.getElementById('rBusP1').value || 0, p2 = +document.getElementById('rBusP2').value || 0;
  const n = Math.max(1, Math.round(i / 400)), d = p2 - p1;
  const t = 'Эквивалент на ' + i + ' А: ' + n + ' × (4×240 мм²) на фазу\n' + (i <= 400 ? '⚠️ На 400 А кабель дешевле.' : (d >= 0 ? '✅ ШП дешевле под ключ на ' + Math.round(d).toLocaleString('ru-RU') + ' руб.' : 'Разница: ' + Math.abs(Math.round(d)).toLocaleString('ru-RU') + ' руб.'));
  document.getElementById('resR3').innerText = t; window.teoTexts.bus = 'ШИНОПРОВОД VS КАБЕЛЬ:\n' + t;
};

window.cR4 = function() {
  const p = +document.getElementById('rVfdP').value || 0, h = +document.getElementById('rVfdH').value || 0;
  const tp = document.getElementById('rVfdType').value, r = 1 - (+document.getElementById('rVfdDrop').value || 20) / 100;
  const tar = +document.getElementById('rVfdTar').value || 0, cost = +document.getElementById('rVfdCost').value || 0;
  const pr = tp === 'dyn' ? Math.pow(r, 3) : (0.4 * r + 0.6 * Math.pow(r, 3));
  const kw = Math.max(0, (p - (p * pr) / 0.97) * 0.85 * h), rub = kw * tar;
  const t = 'Экономия: ' + Math.round(kw).toLocaleString('ru-RU') + ' кВт·ч/год (' + Math.round(rub).toLocaleString('ru-RU') + ' руб./год)\nОкупаемость: ' + (rub > 0 ? (cost / (rub / 12)).toFixed(1) : 0) + ' мес.';
  document.getElementById('resR4').innerText = t; window.teoTexts.vfd = 'ОКУПАЕМОСТЬ ЧРП:\n' + t;
};

setInterval(initRoi, 400);
})();
