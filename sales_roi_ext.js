window.renderExtraRoiCards = function(grid) {
  function makeCard(title, fieldsHtml, resId, teoKey) {
    const c = document.createElement('div');
    c.className = 'calc-card';
    const h = document.createElement('h3');
    h.textContent = title;
    const body = document.createElement('div');
    body.innerHTML = fieldsHtml;
    const res = document.createElement('div');
    res.className = 'calc-res';
    res.id = resId;
    const btn = document.createElement('button');
    btn.className = 'btn-w';
    btn.style.cssText = 'margin:8px 0 0 0;width:100%';
    btn.textContent = '📥 Выгрузить ТЭО в Word (.doc)';
    btn.onclick = function() { if (window.dlTeo) window.dlTeo(teoKey); };
    c.append(h, body, res, btn);
    return c;
  }

  const f5 = '<label>Кол-во светильников (шт.) и Часов работы в сутки:</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rLedN" value="120" oninput="calcRoi5()"><input type="number" id="rLedH" value="12" oninput="calcRoi5()"></div>' +
    '<label>Мощность старой лампы (Вт) и Нового LED (Вт):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rLedOld" value="250" oninput="calcRoi5()"><input type="number" id="rLedNew" value="100" oninput="calcRoi5()"></div>' +
    '<label>Тариф (руб./кВт·ч) и Бюджет с монтажом (руб.):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" step="0.1" id="rLedTar" value="7.5" oninput="calcRoi5()"><input type="number" id="rLedCost" value="720000" oninput="calcRoi5()"></div>';

  const f6 = '<label>Потери х.х. P₀: старый / новый ТП (кВт):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" step="0.05" id="rTpP0Old" value="1.80" oninput="calcRoi6()"><input type="number" step="0.05" id="rTpP0New" value="0.75" oninput="calcRoi6()"></div>' +
    '<label>Потери к.з. Pк: старый / новый (кВт) и Загрузка Кз:</label>' +
    '<div style="display:flex;gap:6px"><input type="number" step="0.1" id="rTpPkOld" value="7.6" oninput="calcRoi6()"><input type="number" step="0.1" id="rTpPkNew" value="5.4" oninput="calcRoi6()"><input type="number" step="0.05" id="rTpLoad" value="0.65" oninput="calcRoi6()"></div>' +
    '<label>Тариф (руб./кВт·ч) и Разница в цене ТП (руб.):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" step="0.1" id="rTpTar" value="7.5" oninput="calcRoi6()"><input type="number" id="rTpDiff" value="350000" oninput="calcRoi6()"></div>';

  const f7 = '<label>Убыток от 1 часа простоя и брака сырья (руб./час):</label>' +
    '<input type="number" id="rStHr" value="250000" oninput="calcRoi7()">' +
    '<label>Число сбоев в год и Время перезапуска линии (ч):</label>' +
    '<div style="display:flex;gap:8px"><input type="number" id="rStCnt" value="4" oninput="calcRoi7()"><input type="number" step="0.5" id="rStTm" value="1.5" oninput="calcRoi7()"></div>' +
    '<label>Бюджет ДКИН / пром-ИБП под ключ (руб.):</label>' +
    '<input type="number" id="rStCost" value="950000" oninput="calcRoi7()">';

  const f8 = '<label>Стоимость замены 1 компрессора/насоса (руб.):</label>' +
    '<input type="number" id="rCpP" value="180000" oninput="calcRoi8()">' +
    '<label>Ущерб от порчи товара / простоя при аварии (руб.):</label>' +
    '<input type="number" id="rCpL" value="90000" oninput="calcRoi8()">' +
    '<label>Цена щитовой защиты (реле фаз + УЗИП) с СМР (руб.):</label>' +
    '<input type="number" id="rCpD" value="35000" oninput="calcRoi8()">';

  grid.append(
    makeCard('5. Модернизация освещения на LED (учёт ПРА)', f5, 'resRoi5', 'led'),
    makeCard('6. Замена старого ТМ на энергоэффективный ТМГ', f6, 'resRoi6', 'tploss'),
    makeCard('7. Защита от простоя конвейера / ЧПУ / ЦОД', f7, 'resRoi7', 'stop'),
    makeCard('8. Защита компрессоров/насосов от аварий сети', f8, 'resRoi8', 'comp')
  );
  calcRoi5(); calcRoi6(); calcRoi7(); calcRoi8();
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
  const txt = 'Экономия (с учётом +15% потерь в дросселе ПРА): ' + Math.round(saveKw).toLocaleString('ru-RU') + ' кВт·ч/год\nЭкономия по счётчику: ' + Math.round(saveRub).toLocaleString('ru-RU') + ' руб./год\nСрок окупаемости: ' + months.toFixed(1) + ' мес.';
  document.getElementById('resRoi5').innerText = txt;
  if (window.teoTexts) window.teoTexts.led = 'ТЭО: ЗАМЕНА ОСВЕЩЕНИЯ НА LED (' + cnt + ' шт.)\n' + txt;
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
  const txt = 'Снижение потерь (P₀ + Pк·Кз²): ' + deltaP.toFixed(2) + ' кВт (' + Math.round(saveKw).toLocaleString('ru-RU') + ' кВт·ч/год)\nЭкономия: ' + Math.round(saveRub).toLocaleString('ru-RU') + ' руб./год • Окупаемость: ' + years.toFixed(1) + ' года.';
  document.getElementById('resRoi6').innerText = txt;
  if (window.teoTexts) window.teoTexts.tploss = 'ТЭО: ЗАМЕНА ТРАНСФОРМАТОРА (СНИЖЕНИЕ ПОТЕРЬ P₀ И Pк)\n' + txt;
};

window.calcRoi7 = function() {
  const hr = parseFloat(document.getElementById('rStHr').value) || 0;
  const cnt = parseFloat(document.getElementById('rStCnt').value) || 0;
  const tm = parseFloat(document.getElementById('rStTm').value) || 0;
  const cost = parseFloat(document.getElementById('rStCost').value) || 0;
  const lossYear = hr * cnt * tm;
  const months = lossYear > 0 ? (cost / (lossYear / 12)) : 0;
  const txt = 'Предотвращаемый ущерб: ' + Math.round(lossYear).toLocaleString('ru-RU') + ' руб./год\nОкупаемость: ' + months.toFixed(1) + ' мес. (за ' + (cost / Math.max(1, hr * tm)).toFixed(1) + ' сбоя).';
  document.getElementById('resRoi7').innerText = txt;
  if (window.teoTexts) window.teoTexts.stop = 'ТЭО: ЗАЩИТА ОТ ПРОВАЛОВ НАПРЯЖЕНИЯ\n' + txt;
};

window.calcRoi8 = function() {
  const p = parseFloat(document.getElementById('rCpP').value) || 0;
  const l = parseFloat(document.getElementById('rCpL').value) || 0;
  const d = parseFloat(document.getElementById('rCpD').value) || 0;
  const crash = p + l;
  const ratio = d > 0 ? (crash / d) : 0;
  const txt = 'Убыток от 1 аварии: ' + Math.round(crash).toLocaleString('ru-RU') + ' руб.\n✅ Защита дешевле одной аварии в ' + ratio.toFixed(1) + ' раз.';
  document.getElementById('resRoi8').innerText = txt;
  if (window.teoTexts) window.teoTexts.comp = 'ТЭО: ЗАЩИТА ОТ ПЕРЕКОСА ФАЗ\n' + txt;
};
