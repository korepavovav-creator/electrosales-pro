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
  intro.innerHTML = '<strong style="font-size:17px;color:#0f172a;">📊 Честное технико-экономическое обоснование (ТЭО) для главного энергетика и финдиректора</strong>' +
    '<div style="font-size:13.5px;color:#475569;margin-top:4px;">Все расчёты учитывают затраты на монтаж, КПД оборудования и реальные правила тарифообразования РФ (без завышенных обещаний).</div>';
  box.appendChild(intro);

  const grid = document.createElement('div');
  grid.className = 'calc-grid';

  // 1. Окупаемость УКРМ / УКРМФ по платежке за реактивку
  const c1 = document.createElement('div');
  c1.className = 'calc-card';
  c1.innerHTML = `
<h3>1. Окупаемость УКРМ по счетам за реактивку</h3>
<label>Надбавка (штраф) за реактивку в счёте (руб./мес):</label>
<input type="number" id="roiUkrmBill" value="45000" oninput="calcRoiUkrm()">
<label>Цена установки УКРМ/УКРМФ с НДС (руб.):</label>
<input type="number" id="roiUkrmCost" value="280000" oninput="calcRoiUkrm()">
<label>Затраты на монтаж и ПНР (% от цены шкафа):</label>
<input type="number" id="roiUkrmMnt" value="15" oninput="calcRoiUkrm()">
<div class="calc-res" id="resRoiUkrm"></div>
<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo('ukrm')">📥 Выгрузить ТЭО в Word (.doc)</button>`;

  // 2. Высвобождение мощности ТП (CAPEX вместо покупки кВт у сетей)
  const c2 = document.createElement('div');
  c2.className = 'calc-card';
  c2.innerHTML = `
<h3>2. Разгрузка ТП (вместо покупки кВт у сетей)</h3>
<label>Мощность трансформатора ТП (кВА):</label>
<select id="roiTpS" onchange="calcRoiCapex()">
<option value="400">400 кВА</option>
<option value="630" selected>630 кВА</option>
<option value="1000">1000 кВА</option>
<option value="1600">1600 кВА</option>
</select>
<label>Текущий cos φ и Целевой cos φ (после УКРМ):</label>
<div style="display:flex;gap:8px">
<input type="number" step="0.01" id="roiCos1" value="0.72" oninput="calcRoiCapex()">
<input type="number" step="0.01" id="roiCos2" value="0.95" oninput="calcRoiCapex()">
</div>
<label>Ставка техприсоединения 1 кВт у сетей (руб.) и Цена УКРМ под ключ (руб.):</label>
<div style="display:flex;gap:8px">
<input type="number" id="roiNetPrice" value="22000" oninput="calcRoiCapex()">
<input type="number" id="roiCapUkrm" value="380000" oninput="calcRoiCapex()">
</div>
<div class="calc-res" id="resRoiCapex"></div>
<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo('capex')">📥 Выгрузить ТЭО в Word (.doc)</button>`;

  // 3. Модернизация освещения на LED (с учетом потерь в ПРА 15%)
  const c3 = document.createElement('div');
  c3.className = 'calc-card';
  c3.innerHTML = `
<h3>3. Замена старых светильников на LED</h3>
<label>Кол-во светильников (шт.) и Часов работы в сутки:</label>
<div style="display:flex;gap:8px">
<input type="number" id="roiLedCnt" value="100" oninput="calcRoiLed()">
<input type="number" id="roiLedHrs" value="12" oninput="calcRoiLed()">
</div>
<label>Мощность старой лампы (Вт) и Нового LED (Вт):</label>
<div style="display:flex;gap:8px">
<input type="number" id="roiLedOld" value="250" oninput="calcRoiLed()">
<input type="number" id="roiLedNew" value="100" oninput="calcRoiLed()">
</div>
<label>Тариф (руб./кВт·ч) и Бюджет проекта с монтажом (руб.):</label>
<div style="display:flex;gap:8px">
<input type="number" step="0.1" id="roiLedTar" value="7.5" oninput="calcRoiLed()">
<input type="number" id="roiLedCost" value="650000" oninput="calcRoiLed()">
</div>
<div class="calc-res" id="resRoiLed"></div>
<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo('led')">📥 Выгрузить ТЭО в Word (.doc)</button>`;

  // 4. ЧРП на насосах и вентиляторах (кубический закон)
  const c4 = document.createElement('div');
  c4.className = 'calc-card';
  c4.innerHTML = `
<h3>4. Экономия от ЧРП на насосах / вентиляторах</h3>
<label>Мощность двигателя (кВт) и Часов работы в год:</label>
<div style="display:flex;gap:8px">
<input type="number" id="roiVfdP" value="30" oninput="calcRoiVfd()">
<input type="number" id="roiVfdH" value="6000" oninput="calcRoiVfd()">
</div>
<label>Снижение оборотов от номинала (зажата задвижка, %):</label>
<select id="roiVfdDrop" onchange="calcRoiVfd()">
<option value="15">На 15% (85% оборотов — консервативно)</option>
<option value="20" selected>На 20% (80% оборотов — типовой режим)</option>
<option value="25">На 25% (75% оборотов — сильный дроссель)</option>
</select>
<label>Тариф (руб./кВт·ч) и Цена шкафа с ЧРП и монтажом (руб.):</label>
<div style="display:flex;gap:8px">
<input type="number" step="0.1" id="roiVfdTar" value="7.5" oninput="calcRoiVfd()">
<input type="number" id="roiVfdCost" value="240000" oninput="calcRoiVfd()">
</div>
<div class="calc-res" id="resRoiVfd"></div>
<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo('vfd')">📥 Выгрузить ТЭО в Word (.doc)</button>`;

  grid.append(c1, c2, c3, c4);
  box.appendChild(grid);
  calcRoiUkrm(); calcRoiCapex(); calcRoiLed(); calcRoiVfd();
}
window.teoTexts = {};

window.calcRoiUkrm = function() {
  const bill = parseFloat(document.getElementById('roiUkrmBill').value) || 0;
  const cost = parseFloat(document.getElementById('roiUkrmCost').value) || 0;
  const mnt = parseFloat(document.getElementById('roiUkrmMnt').value) || 0;
  const totalInv = cost * (1 + mnt / 100);
  // Консервативно снимаем 90% надбавки (оставляя безопасный запас до tg φ = 0.35)
  const saveMonth = bill * 0.90;
  const months = saveMonth > 0 ? (totalInv / saveMonth) : 0;
  const txt = 'Бюджет с монтажом: ' + Math.round(totalInv).toLocaleString('ru-RU') + ' руб.\n' +
    'Подтверждённая экономия: ~' + Math.round(saveMonth).toLocaleString('ru-RU') + ' руб./мес.\n' +
    'Срок окупаемости: ' + months.toFixed(1) + ' мес. (чистая экономия за 3 года: ' + Math.round(saveMonth * 36 - totalInv).toLocaleString('ru-RU') + ' руб.).';
  document.getElementById('resRoiUkrm').innerText = txt;
  window.teoTexts.ukrm = 'ТЭО: ВНЕДРЕНИЕ УСТАНОВКИ КОМПЕНСАЦИИ РЕАКТИВНОЙ МОЩНОСТИ (УКРМ)\n' + txt + '\nОснование: Приказ Минэнерго РФ № 380 (снижение tg φ до нормативного значения ≤ 0.35).';
};

window.calcRoiCapex = function() {
  const s = parseFloat(document.getElementById('roiTpS').value) || 630;
  const c1 = parseFloat(document.getElementById('roiCos1').value) || 0.72;
  const c2 = parseFloat(document.getElementById('roiCos2').value) || 0.95;
  const netP = parseFloat(document.getElementById('roiNetPrice').value) || 22000;
  const ukrmP = parseFloat(document.getElementById('roiCapUkrm').value) || 380000;
  // Физический прирост активной мощности ТП: ΔP = S * (cos2 - cos1)
  const freeKw = Math.max(0, s * (c2 - c1));
  const netCost = freeKw * netP;
  const diff = netCost - ukrmP;
  const txt = 'Высвобождаемая активная мощность ТП: +' + freeKw.toFixed(1) + ' кВт\n' +
    'Покупка этих кВт у сетей: ~' + Math.round(netCost).toLocaleString('ru-RU') + ' руб.\n' +
    'Прямая экономия бюджета (CAPEX): ' + Math.round(diff).toLocaleString('ru-RU') + ' руб. (срок реализации 2–3 недели вместо 6 мес.).';
  document.getElementById('resRoiCapex').innerText = txt;
  window.teoTexts.capex = 'ТЭО: ВЫСВОБОЖДЕНИЕ МОЩНОСТИ ТРАНСФОРМАТОРА (' + s + ' кВА) БЕЗ ПОКУПКИ ТУ\n' + txt + '\nФормула: ΔP = S_тп × (cos φ₂ − cos φ₁).';
};

window.calcRoiLed = function() {
  const cnt = parseFloat(document.getElementById('roiLedCnt').value) || 0;
  const hrs = parseFloat(document.getElementById('roiLedHrs').value) || 0;
  const pOld = parseFloat(document.getElementById('roiLedOld').value) || 0;
  const pNew = parseFloat(document.getElementById('roiLedNew').value) || 0;
  const tar = parseFloat(document.getElementById('roiLedTar').value) || 0;
  const cost = parseFloat(document.getElementById('roiLedCost').value) || 0;
  // Учитываем +15% потерь в дросселе (ПРА) старых ламп ДРЛ/ДНаТ/ЛСП
  const realOldW = pOld * 1.15;
  const saveKwYear = ((realOldW - pNew) * cnt * hrs * 365) / 1000;
  const saveRubYear = saveKwYear * tar;
  const months = saveRubYear > 0 ? (cost / (saveRubYear / 12)) : 0;
  const txt = 'Экономия э/э (с учётом потерь ПРА 15%): ' + Math.round(saveKwYear).toLocaleString('ru-RU') + ' кВт·ч/год\n' +
    'Прямая экономия по счётчику: ' + Math.round(saveRubYear).toLocaleString('ru-RU') + ' руб./год\n' +
    'Срок окупаемости: ' + months.toFixed(1) + ' мес. (+ снижение затрат на замену ламп).';
  document.getElementById('resRoiLed').innerText = txt;
  window.teoTexts.led = 'ТЭО: МОДЕРНИЗАЦИЯ ОСВЕЩЕНИЯ НА LED (' + cnt + ' шт.)\n' + txt;
};

window.calcRoiVfd = function() {
  const p = parseFloat(document.getElementById('roiVfdP').value) || 0;
  const h = parseFloat(document.getElementById('roiVfdH').value) || 0;
  const drop = parseFloat(document.getElementById('roiVfdDrop').value) || 20;
  const tar = parseFloat(document.getElementById('roiVfdTar').value) || 0;
  const cost = parseFloat(document.getElementById('roiVfdCost').value) || 0;
  // Кубический закон для центробежных механизмов: P2 = P1 * (1 - drop/100)^3, с поправкой на КПД ЧРП (0.97) и коэфф. загрузки (0.8)
  const ratio = 1 - (drop / 100);
  const pAfter = (p * Math.pow(ratio, 3)) / 0.97;
  const saveKwYear = Math.max(0, (p - pAfter) * 0.8 * h);
  const saveRubYear = saveKwYear * tar;
  const months = saveRubYear > 0 ? (cost / (saveRubYear / 12)) : 0;
  const txt = 'Экономия э/э (по кубическому закону): ' + Math.round(saveKwYear).toLocaleString('ru-RU') + ' кВт·ч/год\n' +
    'Экономия в деньгах: ' + Math.round(saveRubYear).toLocaleString('ru-RU') + ' руб./год\n' +
    'Срок окупаемости: ' + months.toFixed(1) + ' мес. (+ защита от гидроударов и пусковых токов).';
  document.getElementById('resRoiVfd').innerText = txt;
  window.teoTexts.vfd = 'ТЭО: ВНЕДРЕНИЕ ЧРП НА НАСОСНО-ВЕНТИЛЯЦИОННОМ ОБОРУДОВАНИИ (' + p + ' кВт)\n' + txt;
};

window.dlTeo = function(key) {
  const content = window.teoTexts[key] || '';
  const fullDoc = 'ТЕХНИКО-ЭКОНОМИЧЕСКОЕ ОБОСНОВАНИЕ (РАСЧЁТ ОКУПАЕМОСТИ)\n==========================================================\n\n' +
    content + '\n\n==========================================================\n' +
    'Примечание: Расчёт выполнен по консервативной методике с учётом фактических потерь и затрат на монтаж.';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff', fullDoc], { type: 'application/msword' }));
  a.download = 'TEO_Okupaemost_' + key + '.doc';
  a.click();
};

setTimeout(initRoiTab, 450);
})();
