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
  intro.innerHTML = '<strong style="font-size:17px;color:#0f172a;">📊 Инженерное ТЭО (Технико-экономическое обоснование)</strong>' +
    '<div style="font-size:13.5px;color:#475569;margin-top:4px;">Расчёты построены на физических параметрах сети (токи, cos φ, статический напор, потери х.х. и к.з., ПРА) и методике Приказа Минэнерго № 380.</div>';
  box.appendChild(intro);

  const grid = document.createElement('div');
  grid.className = 'calc-grid';

  const c1 = document.createElement('div');
  c1.className = 'calc-card';
  c1.innerHTML = '<h3>1. Окупаемость УКРМ (Приказ Минэнерго № 380)</h3>' +
    '<label>Активное потребление (кВт·ч/мес) и Тариф на передачу (руб./кВт·ч):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rUkW" value="150000" oninput="calcRoi1()"><input type="number" step="0.1" id="rUkTar" value="2.8" oninput="calcRoi1()"></div>' +
    '<label>Фактический cos φ (по счёту, норматив 0.94 / tg φ ≤ 0.35):</label>' +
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
    '<label>Бюджет шинопровода под ключ (руб.) и Кабеля с лотками и СМР (руб.):</label>' +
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

  const c5 = document.createElement('div');
  c5.className = 'calc-card';
  c5.innerHTML = '<h3>5. Модернизация освещения на LED (учёт ПРА)</h3>' +
    '<label>Кол-во светильников (шт.) и Часов работы в сутки:</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rLedN" value="120" oninput="calcRoi5()"><input type="number" id="rLedH" value="12" oninput="calcRoi5()"></div>' +
    '<label>Мощность старой лампы (Вт) и Нового LED (Вт):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rLedOld" value="250" oninput="calcRoi5()"><input type="number" id="rLedNew" value="100" oninput="calcRoi5()"></div>' +
    '<label>Тариф (руб./кВт·ч) и Бюджет с монтажом (руб.):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" step="0.1" id="rLedTar" value="7.5" oninput="calcRoi5()"><input type="number" id="rLedCost" value="720000" oninput="calcRoi5()"></div>' +
    '<div class="calc-res" id="resRoi5"></div>' +
    '<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo(\'led\')">📥 Выгрузить ТЭО в Word (.doc)</button>';

  const c6 = document.createElement('div');
  c6.className = 'calc-card';
  c6.innerHTML = '<h3>6. Замена старого ТМ на энергоэффективный ТМГ</h3>' +
    '<label>Потери х.х. P₀: старый / новый ТП (кВт):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" step="0.05" id="rTpP0Old" value="1.80" oninput="calcRoi6()"><input type="number" step="0.05" id="rTpP0New" value="0.75" oninput="calcRoi6()"></div>' +
    '<label>Потери к.з. Pк: старый / новый (кВт) и Загрузка Кз:</label>' +
    '<div style="display:flex;gap:6px"><input type="number" step="0.1" id="rTpPkOld" value="7.6" oninput="calcRoi6()"><input type="number" step="0.1" id="rTpPkNew" value="5.4" oninput="calcRoi6()"><input type="number" step="0.05" id="rTpLoad" value="0.65" oninput="calcRoi6()"></div>' +
    '<label>Тариф (руб./кВт·ч) и Разница в цене ТП (руб.):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" step="0.1" id="rTpTar" value="7.5" oninput="calcRoi6()"><input type="number" id="rTpDiff" value="350000" oninput="calcRoi6()"></div>' +
    '<div class="calc-res" id="resRoi6"></div>' +
    '<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo(\'tploss\')">📥 Выгрузить ТЭО в Word (.doc)</button>';

  const c7 = document.createElement('div');
  c7.className = 'calc-card';
  c7.innerHTML = '<h3>7. Защита от простоя конвейера / ЧПУ / ЦОД</h3>' +
    '<label>Убыток от 1 часа простоя и брака сырья (руб./час):</label>' +
    '<input type="number" id="rStHr" value="250000" oninput="calcRoi7()">' +
    '<label>Число сбоев в год и Время перезапуска линии (ч):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rStCnt" value="4" oninput="calcRoi7()"><input type="number" step="0.5" id="rStTm" value="1.5" oninput="calcRoi7()"></div>' +
    '<label>Бюджет ДКИН / пром-ИБП под ключ (руб.):</label>' +
    '<input type="number" id="rStCost" value="950000" oninput="calcRoi7()">' +
    '<div class="calc-res" id="resRoi7"></div>' +
    '<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo(\'stop\')">📥 Выгрузить ТЭО в Word (.doc)</button>';

  const c8 = document.createElement('div');
  c8.className = 'calc-card';
  c8.innerHTML = '<h3>8. Защита компрессоров/насосов от аварий сети</h3>' +
    '<label>Стоимость замены 1 компрессора/насоса (руб.):</label>' +
    '<input type="number" id="rCpP" value="180000" oninput="calcRoi8()">' +
    '<label>Ущерб от порчи товара / простоя при аварии (руб.):</label>' +
    '<input type="number" id="rCpL" value="90000" oninput="calcRoi8()">' +
    '<label>Цена щитовой защиты (реле фаз + УЗИП) с СМР (руб.):</label>' +
    '<input type="number" id="rCpD" value="35000" oninput="calcRoi8()">' +
    '<div class="calc-res" id="resRoi8"></div>' +
    '<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo(\'comp\')">📥 Выгрузить ТЭО в Word (.doc)</button>';

  grid.append(c1, c2, c3, c4, c5, c6, c7, c8);
  box.appendChild(grid);
  calcRoi1(); calcRoi2(); calcRoi3(); calcRoi4(); calcRoi5(); calcRoi6(); calcRoi7(); calcRoi8();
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
  const txt = 'Фактический tg φ = ' + tgFact.toFixed(2) + ' (превышение нормы 0.35 на ' + deltaTg.toFixed(2) + ')\n' +
    'Повышающая надбавка к тарифу передачи: +' + (kNadb * 100).toFixed(1) + '% (~' + Math.round(saveMonth).toLocaleString('ru-RU') + ' руб./мес.)\n' +
    (deltaTg > 0 ? 'Срок окупаемости УКРМ: ' + months.toFixed(1) + ' мес.' : '✅ Надбавки нет (cos φ в норме ≥ 0.94).');
  document.getElementById('resRoi1').innerText = txt;
  window.teoTexts.ukrm = 'ТЭО: КОМПЕНСАЦИЯ РЕАКТИВНОЙ МОЩНОСТИ ПО ПРИКАЗУ МИНЭНЕРГО № 380\n' + txt;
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
  const txt = 'Реально высвобождаемая мощность (при Кз=' + kz + '): +' + freeKw.toFixed(1) + ' кВт\n' +
    'Покупка этих кВт по ставке ТУ сетей: ~' + Math.round(netCost).toLocaleString('ru-RU') + ' руб.\n' +
    'Чистая экономия CAPEX: ' + Math.round(diff).toLocaleString('ru-RU') + ' руб. (срок 2–3 недели вместо 6 мес.).';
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
  let note = '';
  if (curr <= 400) {
    note = '⚠️ При токе ' + curr + ' А (1 кабель на фазу) кабель дешевле шинопровода. ШП выгоден только при большом числе отводов.';
  } else {
    note = (diff >= 0
      ? '✅ На токе ' + curr + ' А (' + nCables + ' параллельных кабеля на фазу) шинопровод дешевле под ключ на ' + Math.round(diff).toLocaleString('ru-RU') + ' руб. и монтируется в 3 раза быстрее.'
      : 'Разница в цене: ' + Math.abs(Math.round(diff)).toLocaleString('ru-RU') + ' руб. (компенсируется экономией места в шахте и скоростью монтажа ' + nCables + ' ниток).');
  }
  const txt = 'Эквивалент трассы на ' + curr + ' А: ' + nCables + ' × (4×240 мм²) на фазу (' + (nCables * 4) + ' кабелей в пучке)\n' + note;
  document.getElementById('resRoi3').innerText = txt;
  window.teoTexts.bus = 'ТЭО: ШИНОПРОВОД ' + curr + ' А ПРОТИВ КАБЕЛЬНОЙ ЛИНИИ (' + len + ' м)\n' + txt;
};

window.calcRoi4 = function() {
  const p = parseFloat(document.getElementById('rVfdP').value) || 0;
  const h = parseFloat(document.getElementById('rVfdH').value) || 0;
  const type = document.getElementById('rVfdType').value;
  const drop = parseFloat(document.getElementById('rVfdDrop').value) || 20;
  const tar = parseFloat(document.getElementById('rVfdTar').value) || 0;
  const cost = parseFloat(document.getElementById('rVfdCost').value) || 0;
  const ratio = 1 - (drop / 100);
  const pRatio = type === 'dyn' ? Math.pow(ratio, 3) : (0.4 * ratio + 0.6 * Math.pow(ratio, 3));
  const pAfter = (p * pRatio) / 0.97;
  const saveKw = Math.max(0, (p - pAfter) * 0.85 * h);
  const saveRub = saveKw * tar;
  const months = saveRub > 0 ? (cost / (saveRub / 12)) : 0;
  const txt = 'Экономия э/э (с учётом КПД ЧРП и типа напора): ' + Math.round(saveKw).toLocaleString('ru-RU') + ' кВт·ч/год\n' +
    'Экономия в деньгах: ' + Math.round(saveRub).toLocaleString('ru-RU') + ' руб./год\n' +
    'Реальный срок окупаемости: ' + months.toFixed(1) + ' мес.';
  document.getElementById('resRoi4').innerText = txt;
  window.teoTexts.vfd = 'ТЭО: ВНЕДРЕНИЕ ЧРП НА ' + p + ' кВт (' + (type === 'dyn' ? 'вентиляция' : 'насос с противодавлением') + ')\n' + txt;
};

window.calcRoi5 = function() {
  const cnt = parseFloat(document.getElementById('rLedN').value) || 0;
  const hrs = parseFloat(document.getElementById('rLedH').value) || 0;
  const pOld = parseFloat(document.getElementById('rLedOld').value) || 0;
  const pNew = parseFloat(document.getElementById('rLedNew').value) || 0;
  const tar = parseFloat(document.getElementById('rLedTar').value) || 0;
  const cost = parseFloat(document.getElementById('rLedCost').value) || 0;
  const saveKw = (((pOld * 1.15) - pNew) * cnt * hrs * 365) / 1000;
  const saveRub = saveKw * tar;
  const months = saveRub > 0 ? (cost / (saveRub / 12)) : 0;
  const txt = 'Экономия (с учётом +15% потерь в дросселе ПРА): ' + Math.round(saveKw).toLocaleString('ru-RU') + ' кВт·ч/год\n' +
    'Прямая экономия по счётчику: ' + Math.round(saveRub).toLocaleString('ru-RU') + ' руб./год\n' +
    'Срок окупаемости с монтажом: ' + months.toFixed(1) + ' мес.';
  document.getElementById('resRoi5').innerText = txt;
  window.teoTexts.led = 'ТЭО: ЗАМЕНА ОСВЕЩЕНИЯ НА LED (' + cnt + ' шт.) С УЧЁТОМ ПОТЕРЬ В ПРА\n' + txt;
};

window.calcRoi6 = function() {
  const p0Old = parseFloat(document.getElementById('rTpP0Old').value) || 0;
  const p0New = parseFloat(document.getElementById('rTpP0New').value) || 0;
  const pkOld = parseFloat(document.getElementById('rTpPkOld').value) || 0;
  const pkNew = parseFloat(document.getElementById('rTpPkNew').value) || 0;
  const kz = parseFloat(document.getElementById('rTpLoad').value) || 0.65;
  const tar = parseFloat(document.getElementById('rTpTar').value) || 0;
  const diff = parseFloat(document.getElementById('rTpDiff').value) || 0;
  const deltaP = Math.max(0, (p0Old - p0New) + (pkOld - pkNew) * kz * kz);
  const saveKw = deltaP * 8760;
  const saveRub = saveKw * tar;
  const years = saveRub > 0 ? (diff / saveRub) : 0;
  const txt = 'Снижение потерь (х.х. P₀ + нагрузочных Pк·Кз²): ' + deltaP.toFixed(2) + ' кВт (' + Math.round(saveKw).toLocaleString('ru-RU') + ' кВт·ч/год)\n' +
    'Пассивная экономия по счётчику: ' + Math.round(saveRub).toLocaleString('ru-RU') + ' руб./год\n' +
    'Окупаемость разницы в цене: ' + years.toFixed(1) + ' года (ресурс ТП 25–30 лет).';
  document.getElementById('resRoi6').innerText = txt;
  window.teoTexts.tploss = 'ТЭО: ЗАМЕНА СИЛОВОГО ТРАНСФОРМАТОРА (СНИЖЕНИЕ ПОТЕРЬ P₀ И Pк)\n' + txt;
};

window.calcRoi7 = function() {
  const hr = parseFloat(document.getElementById('rStHr').value) || 0;
  const cnt = parseFloat(document.getElementById('rStCnt').value) || 0;
  const tm = parseFloat(document.getElementById('rStTm').value) || 0;
  const cost = parseFloat(document.getElementById('rStCost').value) || 0;
  const lossYear = hr * cnt * tm;
  const months = lossYear > 0 ? (cost / (lossYear / 12)) : 0;
  const txt = 'Предотвращаемый ущерб от простоев: ' + Math.round(lossYear).toLocaleString('ru-RU') + ' руб./год\n' +
    'Срок окупаемости: ' + months.toFixed(1) + ' мес. (система окупается за ' + (cost / Math.max(1, hr * tm)).toFixed(1) + ' сбоя в сети).';
  document.getElementById('resRoi7').innerText = txt;
  window.teoTexts.stop = 'ТЭО: ЗАЩИТА ПРОИЗВОДСТВА ОТ ПРОВАЛОВ НАПРЯЖЕНИЯ (ДКИН / ПРОМ-ИБП)\n' + txt;
};

window.calcRoi8 = function() {
  const p = parseFloat(document.getElementById('rCpP').value) || 0;
  const l = parseFloat(document.getElementById('rCpL').value) || 0;
  const d = parseFloat(document.getElementById('rCpD').value) || 0;
  const crash = p + l;
  const ratio = d > 0 ? (crash / d) : 0;
  const txt = 'Убыток от 1 аварии (ремонт + порча товара): ' + Math.round(crash).toLocaleString('ru-RU') + ' руб.\n' +
    '✅ Комплексная защита дешевле одной аварии в ' + ratio.toFixed(1) + ' раз (окупается при первом же перекосе фаз).';
  document.getElementById('resRoi8').innerText = txt;
  window.teoTexts.comp = 'ТЭО: ЗАЩИТА ХОЛОДИЛЬНОГО И НАСОСНОГО ОБОРУДОВАНИЯ ОТ ПЕРЕКОСА ФАЗ\n' + txt;
};

window.dlTeo = function(key) {
  const content = window.teoTexts[key] || '';
  const fullDoc = 'ТЕХНИКО-ЭКОНОМИЧЕСКОЕ ОБОСНОВАНИЕ (РАСЧЁТ ОКУПАЕМОСТИ)\n==========================================================\n\n' +
    content + '\n\n==========================================================\n' +
    'Методика: Учтены физические потери, коэффициенты загрузки и действующие правила расчётов РФ.';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff', fullDoc], { type: 'application/msword' }));
  a.download = 'TEO_Inzhenernoe_' + key + '.doc';
  a.click();
};

setTimeout(initRoiTab, 450);
})();
