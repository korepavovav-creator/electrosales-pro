function renderCalcsExt(box) {
const c5 = document.createElement('div');
c5.className = 'calc-card';
c5.innerHTML = '<h3>5. Подбор УЗДП (СП 256.1325800)</h3>' +
'<label>Тип объекта и помещения:</label>' +
'<select id="uzObj" onchange="calcUZDP()"><option value="flat">Квартира (спальня, детская, гостиная)</option><option value="wood">Деревянный дом / каркасник / вагон-дом</option><option value="soc">Школа / Детсад / Музей / Архив</option><option value="tech">Техпомещение / Насосная / Вентиляция</option></select>' +
'<label>Номинал защищаемой линии:</label>' +
'<select id="uzIn" onchange="calcUZDP()"><option value="10">10 А (Освещение)</option><option value="16" selected>16 А (Розеточная сеть)</option><option value="25">25 А (Силовая линия)</option></select>' +
'<div class="calc-res" id="resUZDP"></div>';

const c6 = document.createElement('div');
c6.className = 'calc-card';
c6.innerHTML = '<h3>6. Емкость АКБ для ИБП (с учётом Пейкерта)</h3>' +
'<label>Мощность (кВт) и Время автономии (мин):</label>' +
'<div style="display:flex;gap:8px"><input type="number" id="uPwr" value="15" oninput="calcUPS()"><input type="number" id="uTime" value="120" oninput="calcUPS()"></div>' +
'<label>Шина постоянного тока ИБП (В):</label>' +
'<select id="uVdc" onchange="calcUPS()"><option value="384">384 В (32 АКБ по 12 В — пром. ИБП)</option><option value="480">480 В (40 АКБ по 12 В — пром. ИБП)</option><option value="48">48 В (4 АКБ — котельная / АСУ)</option></select>' +
'<div class="calc-res" id="resUPS"></div>';

const c7 = document.createElement('div');
c7.className = 'calc-card';
c7.innerHTML = '<h3>7. Контур заземления (ПУЭ гл. 1.7)</h3>' +
'<label>Грунт и Норма сопротивления (Ом):</label>' +
'<div style="display:flex;gap:8px"><select id="gSoil" onchange="calcGnd()"><option value="40">Суглинок / Чернозем (40 Ом·м)</option><option value="100" selected>Глина / Супесь (100 Ом·м)</option><option value="300">Песок / Щебень (300 Ом·м)</option></select>' +
'<select id="gNorm" onchange="calcGnd()"><option value="4" selected>4 Ом (ТП / Общий контур)</option><option value="10">10 Ом (Повторное / Газ)</option><option value="30">30 Ом (Частный дом)</option></select></div>' +
'<label>Длина одного штыря (м):</label>' +
'<select id="gLen" onchange="calcGnd()"><option value="3" selected>3 метра (стандарт)</option><option value="6">6 метров (глубинный)</option></select>' +
'<div class="calc-res" id="resGnd"></div>';

const c8 = document.createElement('div');
c8.className = 'calc-card';
c8.innerHTML = '<h3>8. Подбор мощности ДГУ (с учётом пусков)</h3>' +
'<label>Базовая нагрузка (кВт) и Крупный двигатель (кВт):</label>' +
'<div style="display:flex;gap:8px"><input type="number" id="dgBase" value="40" oninput="calcDGU()"><input type="number" id="dgMot" value="15" oninput="calcDGU()"></div>' +
'<label>Способ пуска двигателя:</label>' +
'<select id="dgStart" onchange="calcDGU()"><option value="1.6">Частотный преобразователь (ЧРП) — 1.6×Iн</option><option value="2.5">Устройство плавного пуска (УПП) — 2.5×Iн</option><option value="5.5">Прямой пуск (DOL) — 5.5×Iн (низкий cos φ)</option></select>' +
'<div class="calc-res" id="resDGU"></div>';

box.append(c5, c6, c7, c8);
calcUZDP(); calcUPS(); calcGnd(); calcDGU();
}

function calcUZDP() {
const obj = document.getElementById('uzObj').value;
const nom = document.getElementById('uzIn').value;
const req = {
flat: 'РЕКОМЕНДУЕТСЯ / ОБЯЗАТЕЛЬНО по СП 256: УЗДП ' + nom + ' А + УЗО 30 мА (или комбинированный АВДТ+УЗДП).',
wood: 'ОБЯЗАТЕЛЬНО: УЗДП ' + nom + ' А с защитой от перенапряжения (275 В) для деревянных конструкций.',
soc: 'ОБЯЗАТЕЛЬНО по СП 118 / СП 251: УЗДП ' + nom + ' А на групповые розеточные линии.',
tech: 'НЕ ТРЕБУЕТСЯ (в цепях насосов, вентиляции и лифтов УЗДП не ставится во избежание ложных срабатываний).'
};
document.getElementById('resUZDP').innerText = req[obj];
}

function calcUPS() {
const p = parseFloat(document.getElementById('uPwr').value) || 0;
const t = parseFloat(document.getElementById('uTime').value) || 0;
const vdc = parseFloat(document.getElementById('uVdc').value) || 384;
// Поправка Пейкерта на быстрый разряд свинцово-кислотных АКБ: при разряде <=30 мин отдается ~58% ёмкости, при 60 мин ~68%, >=120 мин ~78%
const kPeukert = t <= 30 ? 0.58 : (t <= 60 ? 0.68 : 0.78);
const ah = (p * 1000 * (t / 60)) / (vdc * 0.92 * kPeukert);
document.getElementById('resUPS').innerText = 'Требуемая ёмкость АКБ (С10/С20): ~' + Math.ceil(ah) + ' Ач при шине ' + vdc + ' В\n(Учтён коэфф. отдачи при быстром разряде К=' + kPeukert + ' и КПД инвертора 92%).';
}

function calcGnd() {
const rho = parseFloat(document.getElementById('gSoil').value) || 100;
const norm = parseFloat(document.getElementById('gNorm').value) || 4;
const l = parseFloat(document.getElementById('gLen').value) || 3;
const rOne = (0.366 * rho / l) * (Math.log10(2 * l / 0.018) + 0.5 * Math.log10((4 * (l/2 + 0.7) + l) / (4 * (l/2 + 0.7) - l)));
// Итеративный подбор числа штырей с учётом падения коэффициента использования (экранирования) при росте числа штырей
let n = 1;
while (n < 100) {
  const eta = n === 1 ? 1.0 : (n <= 4 ? 0.82 : (n <= 10 ? 0.70 : 0.60));
  if ((rOne / (n * eta)) <= norm) break;
  n++;
}
document.getElementById('resGnd').innerText = 'Сопротивление 1 электрода: ~' + rOne.toFixed(1) + ' Ом\nПотребуется штырей (по ' + l + ' м): ' + n + ' шт. (с шагом ≥ ' + l + ' м, с учётом экранирования).';
}

function calcDGU() {
const base = parseFloat(document.getElementById('dgBase').value) || 0;
const mot = parseFloat(document.getElementById('dgMot').value) || 0;
const kStart = parseFloat(document.getElementById('dgStart').value) || 1.6;
// При прямом пуске двигателя cos φ падает до 0.4, поэтому полная пусковая мощность (кВА) резко возрастает
const cosStart = kStart > 3 ? 0.45 : 0.8;
const sBase = base / 0.85;
const sMotPeak = (mot * kStart) / cosStart;
const totalKva = (sBase + sMotPeak) * 1.1;
const totalKw = totalKva * 0.8;
document.getElementById('resDGU').innerText = 'Минимальная номинальная мощность ДГУ:\nот ' + Math.ceil(totalKw) + ' кВт (' + Math.ceil(totalKva) + ' кВА) с учётом пусковой реактивной нагрузки.';
}
