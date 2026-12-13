(() => {
  /* Número do WhatsApp com país e DDD (ex.: 55 + DDD + número). Vazio: o botão fica "WhatsApp em breve". */
  const WHATSAPP_NUMBER = '';
  const WHATSAPP_MESSAGE = 'Olá! Vim pelo site da Outlab e quero conversar sobre um projeto.';

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasObserver = 'IntersectionObserver' in window;
  const revealItems = [...document.querySelectorAll('.reveal')];
  let revealObserver;

  /* Cada bloco aparece quando entra na tela; com menos movimento (ou sem suporte), tudo já aparece de uma vez. */
  const setupMotion = () => {
    revealObserver?.disconnect();

    if (still.matches || !hasObserver) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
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
  if (header && hero && hasObserver) {
    new IntersectionObserver((entries) => {
      header.classList.toggle('is-past', !entries.at(-1).isIntersecting);
    }).observe(hero);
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
