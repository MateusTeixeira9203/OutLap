(() => {
  /* Número do WhatsApp com país e DDD (ex.: 55 + DDD + número). Vazio: o botão fica "WhatsApp em breve". */
  const WHATSAPP_NUMBER = '';
  const WHATSAPP_MESSAGE = 'Olá! Vim pelo site da Outlab e quero conversar sobre um projeto.';

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
  const hasObserver = 'IntersectionObserver' in window;
  const revealItems = [...document.querySelectorAll('.reveal')];
  const lumeAreas = [...document.querySelectorAll('[data-lume]')];
  let revealObserver;

  /* Tudo que se move é ligado aqui e desligado quando a pessoa pede menos movimento. */
  const setupMotion = () => {
    revealObserver?.disconnect();

    if (still.matches || !hasObserver) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      lumeAreas.forEach((area) => area.classList.remove('is-lit'));
      return;
    }

    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -40px' });
    revealItems
      .filter((item) => !item.classList.contains('is-visible'))
      .forEach((item) => revealObserver.observe(item));
  };

  /* Botão do menu: só aparece depois que o topo (com a faixa) sai inteiro da tela. */
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero');
  const rail = document.querySelector('.tracado');
  if (header && hero && hasObserver) {
    new IntersectionObserver((entries) => {
      const past = !entries.at(-1).isIntersecting;
      header.classList.toggle('is-past', past);
      rail?.classList.toggle('is-on', past);
    }).observe(hero);
  }

  /* O traçado: o quanto da página já foi percorrido, com uma marca por seção (só no computador, com movimento). */
  const railMedia = window.matchMedia('(min-width: 1201px) and (prefers-reduced-motion: no-preference)');
  const railSections = [...document.querySelectorAll('main > section:not(.hero)')];
  let railTicks = [];
  let railFrame = 0;
  const railMax = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const paintRail = () => {
    railFrame = 0;
    const p = Math.min(1, Math.max(0, window.scrollY / railMax()));
    rail.style.setProperty('--p', p.toFixed(4));
    railTicks.forEach((tick) => tick.classList.toggle('is-passed', Number(tick.dataset.t) <= p + 0.001));
  };
  const measureRail = () => {
    if (!rail || !railMedia.matches) return;
    const max = railMax();
    if (!railTicks.length) {
      railTicks = railSections.map(() => rail.appendChild(document.createElement('i')));
      railTicks.forEach((tick) => { tick.className = 'tracado-tick'; });
    }
    railSections.forEach((section, index) => {
      const t = Math.min(1, section.offsetTop / max);
      railTicks[index].dataset.t = t;
      railTicks[index].style.setProperty('--t', t.toFixed(4));
    });
    paintRail();
  };
  if (rail) {
    window.addEventListener('scroll', () => {
      if (railMedia.matches && !railFrame) railFrame = window.requestAnimationFrame(paintRail);
    }, { passive: true });
    window.addEventListener('resize', measureRail);
    window.addEventListener('load', measureRail);
    railMedia.addEventListener('change', measureRail);
    measureRail();
  }

  /* Faixa: o botão pausa e continua; a escolha vale até o próximo clique. */
  const ticker = document.querySelector('.ticker');
  const tickerToggle = document.querySelector('.ticker-toggle');
  tickerToggle?.addEventListener('click', () => {
    const paused = ticker.classList.toggle('is-paused');
    tickerToggle.setAttribute('aria-label', paused ? 'Continuar a faixa' : 'Pausar a faixa');
  });

  /* Contato: com o número preenchido, o botão desativado vira link para a conversa. */
  const whatsapp = document.querySelector('[data-whatsapp]');
  const digits = WHATSAPP_NUMBER.replace(/\D/g, '');
  if (whatsapp && digits) {
    const link = document.createElement('a');
    link.className = 'button button-large button-lime';
    link.href = `https://wa.me/${digits}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Chamar no WhatsApp';
    whatsapp.replaceWith(link);
  }

  /* Luz limão que acompanha o cursor, sempre atrás do texto (só no computador). */
  lumeAreas.forEach((area) => {
    let frame = 0;
    area.addEventListener('pointermove', (event) => {
      if (still.matches || !mouse.matches || event.pointerType !== 'mouse') return;
      const { clientX, clientY } = event;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const rect = area.getBoundingClientRect();
        area.style.setProperty('--mx', `${clientX - rect.left}px`);
        area.style.setProperty('--my', `${clientY - rect.top}px`);
        area.classList.add('is-lit');
      });
    });
    area.addEventListener('pointerleave', () => {
      window.cancelAnimationFrame(frame);
      area.classList.remove('is-lit');
    });
  });

  /* Menu do celular: fecha ao escolher um item ou com Esc. */
  const menu = document.querySelector('.menu');
  menu?.addEventListener('click', (event) => { if (event.target.closest('a')) menu.open = false; });
  menu?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });

  still.addEventListener('change', setupMotion);
  setupMotion();
})();
