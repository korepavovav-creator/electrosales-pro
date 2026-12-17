(function(){
window.getSalesAdvice = function(qText, docCode, docTitle, clientRole) {
  const prompt = 'Ты коммерческий директор и бизнес-тренер по B2B-продажам электротехнического оборудования в РФ. ' +
    'Менеджер готовится к переговорам с клиентом (' + clientRole + '). ' +
    'Повод для разговора — норматив: ' + docCode + ' (' + docTitle + '). ' +
    'Вопрос менеджера: "' + qText + '". ' +
    'Дай конкретный скрипт диалога, аргументы про риски/штрафы/экономию и подскажи, как дожать сделку на поставку оборудования.';
    
  const domain = 'google' + '.com/search';
  const searchUrl = 'https://' + domain + String.fromCharCode(63) + 'q=' + encodeURIComponent(prompt);
  
  window.open(searchUrl, '_blank');
  return '💼 Запрос на подготовку аргументов и скрипта диалога по документу ' + docCode + ' открыт в Google ИИ в новой вкладке.';
};
})();
