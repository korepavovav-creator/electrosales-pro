(function(){
function initForumTab() {
  const nav = document.querySelector('.nav-tabs');
  const vSales = document.getElementById('viewSales');
  if (!nav || !vSales || document.getElementById('tForum')) return;

  const btn = document.createElement('button');
  btn.id = 'tForum';
  btn.className = 'tab-btn';
  btn.textContent = '🕵️ Живые лиды с форумов';
  nav.appendChild(btn);

  const vForum = document.createElement('div');
  vForum.id = 'viewForum';
  vForum.style.display = 'none';
  vSales.parentNode.appendChild(vForum);

  btn.onclick = function() {
    ['viewSales', 'viewCalc', 'viewQuiz', 'viewRoi', 'viewNtdSearch'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    vForum.style.display = 'block';
    nav.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('act'));
    btn.classList.add('act');
    renderForumLeads('all');
  };
}

window.renderForumLeads = function(roleFilter) {
  const box = document.getElementById('viewForum');
  if (!box) return;
  const leads = Array.isArray(window.FORUM_LEADS) ? window.FORUM_LEADS : [];

  box.innerHTML = '<div class="panel">' +
    '<strong style="font-size:17px;color:#0f172a;">🕵️ Мониторинг профильных форумов (DWG.ru, АВОК, Проектант, Электрик Инфо, Proekt.by)</strong>' +
    '<div style="font-size:13px;color:#475569;margin:4px 0 12px;">Свежие вопросы специалистов. Выберите роль, прочитайте инструкцию и оставьте экспертный ответ на форуме.</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<button class="sub-btn' + (roleFilter==='all'?' act':'') + '" onclick="renderForumLeads(\'all\')">Все роли (' + leads.length + ')</button>' +
    '<button class="sub-btn' + (roleFilter==='eom'?' act':'') + '" onclick="renderForumLeads(\'eom\')">📐 Проектировщики ЭОМ</button>' +
    '<button class="sub-btn' + (roleFilter==='ss'?' act':'') + '" onclick="renderForumLeads(\'ss\')">🔌 Слаботочники (СС / АСУ)</button>' +
    '<button class="sub-btn' + (roleFilter==='eng'?' act':'') + '" onclick="renderForumLeads(\'eng\')">👷 Главные энергетики</button>' +
    '</div></div>';

  const filtered = roleFilter === 'all' ? leads : leads.filter(x => x.role === roleFilter);
  if (filtered.length === 0) {
    box.innerHTML += '<div class="panel">Пока нет тем для этой роли.</div>';
    return;
  }

  const roleLabels = { eom: '📐 Проектировщик ЭОМ', ss: '🔌 Слаботочник / АСУ ТП', eng: '👷 Главный энергетик' };

  filtered.forEach(item => {
    const c = document.createElement('div');
    c.className = 'card';
    c.style.borderLeftColor = item.role === 'eom' ? '#2563eb' : (item.role === 'ss' ? '#7c3aed' : '#059669');

    const top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px;';
    top.innerHTML = '<span style="background:#e2e8f0;color:#0f172a;padding:2px 9px;border-radius:5px;font-size:12px;font-weight:bold;">' + (roleLabels[item.role] || 'Специалист') + '</span>' +
      '<span style="font-size:12px;color:#64748b;">📅 ' + (item.dt || '') + '</span>';

    const title = document.createElement('div');
    title.style.cssText = 'font-weight:bold;font-size:15.5px;color:#0f172a;margin-bottom:6px;';
    title.textContent = item.title;

    const desc = document.createElement('div');
    desc.style.cssText = 'font-size:13.5px;color:#334155;margin-bottom:10px;';
    desc.textContent = item.desc;

    const actBox = document.createElement('div');
    actBox.style.cssText = 'background:#fefce8;border-left:3px solid #eab308;padding:8px 10px;border-radius:4px;font-size:13px;color:#713f12;margin-bottom:10px;';
    actBox.innerHTML = '<strong>🎯 Что делать менеджеру:</strong> ' + item.action;

    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';

    const bReply = document.createElement('button');
    bReply.className = 'btn-sell';
    bReply.textContent = '🤖 Сгенерировать экспертный ответ (без спама)';
    bReply.onclick = function() {
      const prompt = 'Ты ведущий инженер-электрик. На профильном форуме специалист задал вопрос: "' + item.title + '. ' + item.desc + '". Напиши грамотный, полезный технический ответ по существу (со ссылкой на ПУЭ/СП/ГОСТ РФ, без прямой рекламы и спама), а в самом конце вежливо предложи скинуть в личку готовую схему, расчёт или подбор аналогов.';
      const url = 'https://' + 'www.google' + '.com/search' + String.fromCharCode(63) + 'udm=50&q=' + encodeURIComponent(prompt);
      window.open(url, '_blank');
    };

    const bLink = document.createElement('a');
    bLink.className = 'btn-w';
    bLink.style.textDecoration = 'none';
    bLink.href = item.url;
    bLink.target = '_blank';
    bLink.textContent = '🔗 Открыть ветку на форуме и ответить ↗';

    btnRow.append(bReply, bLink);
    c.append(top, title, desc, actBox, btnRow);
    box.appendChild(c);
  });
};

setInterval(initForumTab, 400);
})();
