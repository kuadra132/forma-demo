(() => {
  const id = name => document.getElementById(name);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.22,.68,.15,1)';
  const duration = ms => reduced.matches ? 0 : ms;
  const format = new Intl.NumberFormat('ru-RU');
  function initializeCalculator() {
    const area = id('fe-area');
    const slider = id('fe-slider');
    const total = id('fe-total');
    const options = {
      1500: 'Расстановка мебели и планировочное решение с учётом привычек и функций помещений.',
      3000: 'Планировка, концепция материалов и визуальное решение интерьера.',
      5000: 'Концепция, рабочие чертежи и спецификации материалов для реализации.'
    };
    let amountMotion;
    function calculate() {
      const size = area.valueAsNumber;
      const valid = Number.isInteger(size) && size >= 20 && size <= 500;
      area.setAttribute('aria-invalid', String(!valid));
      id('fe-area-error').textContent = valid ? '' : 'Введите целое число от 20 до 500 м².';
      const rate = Number(document.querySelector('input[name="fe-package"]:checked').value);
      const factor = Number(id('fe-object').value);
      const support = id('fe-support').checked;
      id('fe-package-info').textContent = options[rate];
      let newAmount = '—';
      let formula = 'Укажите корректную площадь';
      if (valid) {
        slider.value = size;
        const sum = Math.round(size * rate * factor + (support ? size * 800 : 0));
        newAmount = format.format(sum) + ' ₽';
        formula = format.format(size) + ' м² × ' + format.format(rate) + ' ₽/м² × ' + format.format(factor);
        if (support) formula += ' + ' + format.format(size * 800) + ' ₽ за сопровождение';
      }
      id('fe-formula').textContent = formula;
      if (total.textContent !== newAmount) {
        total.textContent = newAmount;
        amountMotion?.cancel();
        if (!reduced.matches) amountMotion = total.animate([{opacity:.58,transform:'translateY(2px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:ease});
      }
    }
    document.querySelector('.fe-controls').addEventListener('input', event => {
      if (event.target === slider) area.value = slider.value;
      calculate();
    });
    calculate();
  }
  if (id('fe-area')) initializeCalculator();

  document.querySelectorAll('.fe-questions details').forEach(details => {
    const summary = details.querySelector('summary');
    const content = summary.nextElementSibling;
    let motion;
    let expanded = details.open;
    summary.addEventListener('click', event => {
      event.preventDefault();
      const start = details.open ? content.getBoundingClientRect().height : 0;
      const opacity = details.open ? getComputedStyle(content).opacity : 0;
      motion?.cancel();
      expanded = !expanded;
      if (reduced.matches) {
        details.open = expanded;
        return;
      }
      details.open = true;
      const end = expanded ? content.scrollHeight : 0;
      motion = content.animate([{height:start+'px',opacity},{height:end+'px',opacity:expanded?1:0}],{duration:duration(340),easing:ease});
      motion.onfinish = () => { details.open = expanded; };
    });
  });

  const wizard = id('fe-wizard');
  if (!wizard) return;
  const params = new URLSearchParams(location.search);
  const prefill = () => {
    const objectKey = params.get('object');
    const serviceKey = params.get('service');
    const object = [...wizard.querySelectorAll('[data-object]')].find(input => input.dataset.object === objectKey);
    const service = [...wizard.querySelectorAll('[data-service-key]')].find(input => input.dataset.serviceKey === serviceKey);
    if (object) object.checked = true;
    if (service) service.checked = true;
  };
  prefill();
  const stack = wizard.querySelector('.fe-pages');
  const pages = [...stack.querySelectorAll('[data-page]')];
  const titles = ['Объект','Состав работ','Пожелания','Готово'];
  const message = id('fe-form-error');
  const next = id('fe-next');
  let page = 0;
  let animations = [];
  function problem(control, text) {
    message.textContent = text;
    control.setAttribute('aria-invalid','true');
    control.setAttribute('aria-describedby','fe-form-error');
    control.focus({preventScroll:true});
    return false;
  }
  function clearError() {
    wizard.querySelectorAll('[aria-invalid]').forEach(control => {
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
    });
    message.textContent = '';
  }
  function validPage() {
    const mandatory = pages[page].querySelectorAll('[required]');
    for (const control of mandatory) {
      if (!control.checkValidity()) {
        const text = control.type === 'radio' ? 'Выберите тип объекта.' : control.type === 'number' ? 'Укажите целую площадь от 1 до 100 000 м².' : 'Выберите вариант из списка.';
        return problem(control, text);
      }
    }
    if (page === 1 && !wizard.querySelector('[name="fe-service"]:checked')) {
      return problem(wizard.querySelector('[name="fe-service"]'), 'Выберите хотя бы одну услугу.');
    }
    return true;
  }
  function switchPage(to) {
    clearError();
    const startHeight = stack.getBoundingClientRect().height;
    animations.forEach(animation => animation.cancel());
    animations = [];
    const previous = pages[page];
    const incoming = pages[to];
    pages.forEach((panel, i) => {
      panel.hidden = i !== to;
      panel.inert = i !== to;
      if (panel.tagName === 'FIELDSET') panel.disabled = i !== to;
      panel.style.cssText = '';
    });
    if (!reduced.matches) {
      const height = incoming.getBoundingClientRect().height;
      previous.hidden = false;
      previous.style.cssText = 'position:absolute;inset:0 0 auto;pointer-events:none';
      const direction = to > page ? 1 : -1;
      const outgoingMotion = previous.animate([{opacity:1},{opacity:0,transform:'translateX('+(-5*direction)+'px)'}],{duration:duration(140),fill:'forwards',easing:ease});
      outgoingMotion.onfinish = () => {
        previous.hidden = true;
        previous.style.cssText = '';
        outgoingMotion.cancel();
      };
      const incomingMotion = incoming.animate([{opacity:0,transform:'translateX('+(7*direction)+'px)'},{opacity:1,transform:'none'}],{duration:duration(320),easing:ease});
      const heightMotion = stack.animate([{height:startHeight+'px'},{height:height+'px'}],{duration:duration(320),easing:ease});
      animations.push(outgoingMotion,incomingMotion,heightMotion);
    }
    page = to;
    id('fe-step-caption').textContent = page === 3 ? 'Бриф завершён' : 'Шаг '+(page+1)+' из 3';
    id('fe-step-name').textContent = titles[page];
    document.querySelector('.fe-meter i').style.transform = 'scaleX('+Math.min((page+1)/3,1)+')';
    id('fe-back').hidden = page === 0 || page === 3;
    next.firstChild.textContent = (page === 3 ? 'Начать заново' : page === 2 ? 'Завершить' : 'Далее')+' ';
    const focusTarget = incoming.querySelector('legend') || incoming;
    focusTarget.tabIndex = -1;
    focusTarget.focus();
  }
  wizard.addEventListener('input',clearError);
  id('fe-back').addEventListener('click',() => {if (page > 0) switchPage(page-1)});
  wizard.addEventListener('submit', event => {
    event.preventDefault();
    if (page === 3) {
      wizard.reset();
      prefill();
      switchPage(0);
      return;
    }
    if (!validPage()) return;
    if (page === 2) {
      const kind = wizard.querySelector('[name="fe-kind"]:checked').value;
      const services = [...wizard.querySelectorAll('[name="fe-service"]:checked')].map(input=>input.value.toLowerCase());
      id('fe-recap').textContent = kind+', '+format.format(id('fe-brief-area').valueAsNumber)+' м². В составе работ — '+services.join(', ')+'. Стиль — '+id('fe-style').value.toLowerCase()+'. Приоритет — '+id('fe-priority').value.toLowerCase()+'. Бюджет — '+id('fe-budget').value.toLowerCase()+'.';
    }
    switchPage(page+1);
  });
})();
