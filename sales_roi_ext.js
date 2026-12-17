(function(){
function injectExtraRoi() {
  const viewRoi = document.getElementById('viewRoi');
  if (!viewRoi) return;

  const observer = new MutationObserver(() => {
    const grid = viewRoi.querySelector('.calc-grid');
    if (grid && !document.getElementById('roiCard5')) {
      // 5. Шинопровод против пучков силового кабеля (экономия на СМР)
      const c5 = document.createElement('div');
      c5.id = 'roiCard5';
      c5.className = 'calc-card';
      c5.innerHTML = `
<h3>5. Шинопровод vs Кабель (экономия на монтаже)</h3>
<label>Длина трассы (м) и Стоимость шинопровода с коробками (руб.):</label>
<div style="display:flex;gap:8px">
<input type="number" id="roiBusLen" value="120" oninput="calcRoiBus()">
<input type="number" id="roiBusCost" value="1450000" oninput="calcRoiBus()">
</div>
<label>Стоимость кабеля, лотков и муфт (руб.):</label>
<input type="number" id="roiCabMat" value="1180000" oninput="calcRoiBus()">
<label>Стоимость монтажа кабеля (руб.) и Монтажа шинопровода (руб.):</label>
<div style="display:flex;gap:8px">
<input type="number" id="roiCabMnt" value="480000" oninput="calcRoiBus()">
<input type="number" id="roiBusMnt" value="140000" oninput="calcRoiBus()">
</div>
<div class="calc-res" id="resRoiBus"></div>
<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo('bus')">📥 Выгрузить ТЭО в Word (.doc)</button>`;

      // 6. Защита от простоя конвейера / ЧПУ / ЦОД (ДКИН / ИБП)
      const c6 = document.createElement('div');
      c6.className = 'calc-card';
      c6.innerHTML = `
<h3>6. Защита от простоя линии (ДКИН / пром-ИБП)</h3>
<label>Убыток от 1 часа простоя линии / брака (руб./час):</label>
<input type="number" id="roiStopHour" value="250000" oninput="calcRoiStop()">
<label>Число посадок/отключений в год и Среднее время перезапуска (ч):</label>
<div style="display:flex;gap:8px">
<input type="number" id="roiStopCnt" value="4" oninput="calcRoiStop()">
<input type="number" step="0.5" id="roiStopTime" value="1.5" oninput="calcRoiStop()">
</div>
<label>Бюджет внедрения ДКИН / пром-ИБП с монтажом (руб.):</label>
<input type="number" id="roiStopCost" value="950000" oninput="calcRoiStop()">
<div class="calc-res" id="resRoiStop"></div>
<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo('stop')">📥 Выгрузить ТЭО в Word (.doc)</button>`;

      // 7. Защита компрессоров и насосов (реле контроля фаз / УЗИП)
      const c7 = document.createElement('div');
      c7.className = 'calc-card';
      c7.innerHTML = `
<h3>7. Защита компрессоров/насосов от перекоса фаз</h3>
<label>Стоимость ремонта/замены 1 компрессора или насоса (руб.):</label>
<input type="number" id="roiCompPrice" value="180000" oninput="calcRoiComp()">
<label>Ущерб от порчи продукции / простоя при аварии (руб.):</label>
<input type="number" id="roiCompLoss" value="90000" oninput="calcRoiComp()">
<label>Стоимость щитовой защиты (реле фаз + УЗИП) с монтажом (руб.):</label>
<input type="number" id="roiCompDef" value="35000" oninput="calcRoiComp()">
<div class="calc-res" id="resRoiComp"></div>
<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo('comp')">📥 Выгрузить ТЭО в Word (.doc)</button>`;

      // 8. Замена старых масляных ТП (снижение потерь холостого хода)
      const c8 = document.createElement('div');
      c8.className = 'calc-card';
      c8.innerHTML = `
<h3>8. Замена старого трансформатора (потери х.х. P₀)</h3>
<label>Потери х.х. старого ТМ (кВт) и Нового ТМГ/ТСЛ (кВт):</label>
<div style="display:flex;gap:8px">
<input type="number" step="0.05" id="roiTpOld" value="1.80" oninput="calcRoiTpLoss()">
<input type="number" step="0.05" id="roiTpNew" value="0.75" oninput="calcRoiTpLoss()">
</div>
<label>Тариф (руб./кВт·ч) и Разница в цене модернизации (руб.):</label>
<div style="display:flex;gap:8px">
<input type="number" step="0.1" id="roiTpTar" value="7.5" oninput="calcRoiTpLoss()">
<input type="number" id="roiTpCost" value="320000" oninput="calcRoiTpLoss()">
</div>
<div class="calc-res" id="resRoiTpLoss"></div>
<button class="btn-w" style="margin:8px 0 0 0;width:100%" onclick="dlTeo('tploss')">📥 Выгрузить ТЭО в Word (.doc)</button>`;

      grid.append(c5, c6, c7, c8);
      calcRoiBus(); calcRoiStop(); calcRoiComp(); calcRoiTpLoss();
    }
  });
  observer.observe(viewRoi, { childList: true });
}
window.calcRoiBus = function() {
  const len = parseFloat(document.getElementById('roiBusLen').value) || 0;
  const bCost = parseFloat(document.getElementById('roiBusCost').value) || 0;
  const cMat = parseFloat(document.getElementById('roiCabMat').value) || 0;
  const cMnt = parseFloat(document.getElementById('roiCabMnt').value) || 0;
  const bMnt = parseFloat(document.getElementById('roiBusMnt').value) || 0;

  const totalCab = cMat + cMnt;
  const totalBus = bCost + bMnt;
  const save = totalCab - totalBus;

  const txt = 'Итого кабельная трасса под ключ: ' + Math.round(totalCab).toLocaleString('ru-RU') + ' руб.\n' +
    'Итого шинопровод под ключ: ' + Math.round(totalBus).toLocaleString('ru-RU') + ' руб.\n' +
    (save >= 0
      ? '✅ Прямая экономия на этапе СМР: ' + Math.round(save).toLocaleString('ru-RU') + ' руб. (плюс сокращение сроков монтажа в 3 раза).'
      : 'Переплата за шинопровод: ' + Math.abs(Math.round(save)).toLocaleString('ru-RU') + ' руб. (окупается за счёт компактности и возможности переноса отводов).');

  document.getElementById('resRoiBus').innerText = txt;
  if (window.teoTexts) {
    window.teoTexts.bus = 'ТЭО: СРАВНЕНИЕ МАГИСТРАЛЬНОГО ШИНОПРОВОДА И КАБЕЛЬНОЙ ЛИНИИ (' + len + ' м)\n' + txt;
  }
};

window.calcRoiStop = function() {
  const hrCost = parseFloat(document.getElementById('roiStopHour').value) || 0;
  const cnt = parseFloat(document.getElementById('roiStopCnt').value) || 0;
  const tm = parseFloat(document.getElementById('roiStopTime').value) || 0;
  const inv = parseFloat(document.getElementById('roiStopCost').value) || 0;

  const yearLoss = hrCost * cnt * tm;
  const months = yearLoss > 0 ? (inv / (yearLoss / 12)) : 0;

  const txt = 'Предотвращаемый ущерб от простоев: ' + Math.round(yearLoss).toLocaleString('ru-RU') + ' руб./год\n' +
    'Расчётный срок окупаемости: ' + months.toFixed(1) + ' мес. (система окупается за ' + (inv / Math.max(1, hrCost * tm)).toFixed(1) + ' сбоя в сети).';

  document.getElementById('resRoiStop').innerText = txt;
  if (window.teoTexts) {
    window.teoTexts.stop = 'ТЭО: ЗАЩИТА ПРОИЗВОДСТВА ОТ ПРОВАЛОВ НАПРЯЖЕНИЯ (ДКИН / ПРОМ-ИБП)\n' + txt + '\nФормула: Ущерб_год = N_сбоев × T_перезапуска × C_часа_простоя.';
  }
};

window.calcRoiComp = function() {
  const cPrice = parseFloat(document.getElementById('roiCompPrice').value) || 0;
  const cLoss = parseFloat(document.getElementById('roiCompLoss').value) || 0;
  const defCost = parseFloat(document.getElementById('roiCompDef').value) || 0;

  const oneCrash = cPrice + cLoss;
  const ratio = defCost > 0 ? (oneCrash / defCost) : 0;

  const txt = 'Убыток от 1 аварии (ремонт + порча товара): ' + Math.round(oneCrash).toLocaleString('ru-RU') + ' руб.\n' +
    'Стоимость комплексной защиты: ' + Math.round(defCost).toLocaleString('ru-RU') + ' руб.\n' +
    '✅ Защита дешевле одной аварии в ' + ratio.toFixed(1) + ' раз (окупается при первом же скачке/обрыве нуля).';

  document.getElementById('resRoiComp').innerText = txt;
  if (window.teoTexts) {
    window.teoTexts.comp = 'ТЭО: ЗАЩИТА ХОЛОДИЛЬНОГО И НАСОСНОГО ОБОРУДОВАНИЯ ОТ ПЕРЕКОСА ФАЗ\n' + txt;
  }
};

window.calcRoiTpLoss = function() {
  const pOld = parseFloat(document.getElementById('roiTpOld').value) || 0;
  const pNew = parseFloat(document.getElementById('roiTpNew').value) || 0;
  const tar = parseFloat(document.getElementById('roiTpTar').value) || 0;
  const cost = parseFloat(document.getElementById('roiTpCost').value) || 0;

  // 8760 часов работы трансформатора в год в режиме холостого хода
  const saveKwYear = Math.max(0, (pOld - pNew) * 8760);
  const saveRubYear = saveKwYear * tar;
  const years = saveRubYear > 0 ? (cost / saveRubYear) : 0;

  const txt = 'Снижение потерь х.х.: ' + Math.round(saveKwYear).toLocaleString('ru-RU') + ' кВт·ч/год\n' +
    'Пассивная экономия по счётчику: ' + Math.round(saveRubYear).toLocaleString('ru-RU') + ' руб./год\n' +
    'Срок окупаемости разницы в цене: ' + years.toFixed(1) + ' года (при сроке службы ТП 25–30 лет).';

  document.getElementById('resRoiTpLoss').innerText = txt;
  if (window.teoTexts) {
    window.teoTexts.tploss = 'ТЭО: СНИЖЕНИЕ ПОТЕРЬ ХОЛОСТОГО ХОДА ПРИ ЗАМЕНЕ СИЛОВОГО ТРАНСФОРМАТОРА\n' + txt + '\nФормула: ΔW = (P₀_стар − P₀_нов) × 8760 ч.';
  }
};

setTimeout(injectExtraRoi, 550);
})();
