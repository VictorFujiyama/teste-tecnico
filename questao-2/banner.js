/*
 * Banner flutuante GPT - adunit /8804/teste/qa1
 * Basta incluir este arquivo em qualquer página HTML.
 */
(function () {
  'use strict';

  const GPT_URL = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js';
  const AD_UNIT = '/8804/teste/qa1';
  const DIV_ID = 'banner-gpt-qa1';
  const REFRESH_MS = 30000;
  const DESKTOP_MIN_WIDTH = 768;
  const DESKTOP_SIZE = [728, 90];
  const MOBILE_SIZE = [300, 250];

  // is-desktop / is-mobile: a classe acompanha o tamanho do anúncio na tela.
  // margin, padding e border zerados para o CSS da página não deslocar o banner.
  // Sem anúncio, a área vazia não bloqueia cliques; só o iframe recebe.
  const CSS = `
    #${DIV_ID} {
      position: fixed;
      z-index: 2147483000;
      margin: 0;
      padding: 0;
      border: 0;
      pointer-events: none;
    }
    #${DIV_ID} iframe {
      pointer-events: auto;
    }
    #${DIV_ID}.is-desktop {
      right: 0;
      bottom: 0;
      left: 0;
      margin: 0 auto;
      width: ${DESKTOP_SIZE[0]}px;
      height: ${DESKTOP_SIZE[1]}px;
    }
    #${DIV_ID}.is-mobile {
      right: 20px;
      bottom: 20px;
      width: ${MOBILE_SIZE[0]}px;
      height: ${MOBILE_SIZE[1]}px;
    }
  `;

  function injectStyle() {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function createContainer() {
    const div = document.createElement('div');
    div.id = DIV_ID;
    // Antes do primeiro anúncio, usa o mesmo breakpoint do sizeMapping.
    const isDesktop = window.matchMedia(`(min-width: ${DESKTOP_MIN_WIDTH}px)`).matches;
    div.className = isDesktop ? 'is-desktop' : 'is-mobile';
    document.body.appendChild(div);
  }

  function loadGpt() {
    // Não injeta de novo se a página já tiver o gpt.js.
    if (document.querySelector('script[src*="/tag/js/gpt.js"]')) {
      return;
    }
    const script = document.createElement('script');
    script.async = true;
    script.src = GPT_URL;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
  }

  function defineAndShowBanner() {
    const mapping = googletag.sizeMapping()
      .addSize([DESKTOP_MIN_WIDTH, 0], DESKTOP_SIZE)
      .addSize([0, 0], MOBILE_SIZE)
      .build();

    const slot = googletag.defineSlot(AD_UNIT, [DESKTOP_SIZE, MOBILE_SIZE], DIV_ID);

    // defineSlot devolve null se o div já pertence a outro slot.
    if (!slot) {
      return;
    }

    slot.defineSizeMapping(mapping).addService(googletag.pubads());

    // Ajusta a posição ao tamanho do anúncio que chegou.
    googletag.pubads().addEventListener('slotRenderEnded', (event) => {
      if (event.slot !== slot || event.isEmpty) {
        return;
      }
      const isDesktop = event.size[0] === DESKTOP_SIZE[0];
      document.getElementById(DIV_ID).className = isDesktop ? 'is-desktop' : 'is-mobile';
    });

    googletag.enableServices();
    googletag.display(DIV_ID);

    // Refresh só deste slot, pela API da GPT.
    setInterval(() => {
      googletag.pubads().refresh([slot]);
    }, REFRESH_MS);
  }

  function init() {
    // Se o script foi incluído duas vezes, a segunda execução para aqui.
    if (document.getElementById(DIV_ID)) {
      return;
    }

    injectStyle();
    createContainer();

    // A fila precisa existir antes do push, mesmo com a GPT ainda baixando.
    window.googletag = window.googletag || { cmd: [] };
    loadGpt();
    googletag.cmd.push(defineAndShowBanner);
  }

  // Incluído no <head>, o body ainda não existe.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
