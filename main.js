(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const IG = 'eu_samuelalmeida';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mobile = () => innerWidth <= 760;

  /* ---------- as 5 áreas (texto do post "O raio-x do negócio") ---------- */
  const AREAS = [
    { t: 'Oferta e proposta de valor', c: 'Oferta',
      p: 'O que você vende resolve um problema real? A promessa é clara ou genérica? Se a oferta é fraca, não tem criativo que salve.',
      q: 'Se a oferta é fraca, marketing só entrega mais gente descobrindo que ela é fraca.',
      perg: ['O cliente sente dor suficiente para pagar?', 'A sua promessa é clara ou genérica?'],
      dica: 'Antes da próxima campanha, vale revisar a oferta e a promessa.' },
    { t: 'Produto e entrega', c: 'Produto e entrega',
      p: 'Qualidade consistente. Prazo cumprido. Experiência alinhada à promessa. E reparação não escala.',
      q: 'Se o produto falha, o marketing paga a conta duas vezes: primeiro para atrair, depois para reparar.',
      perg: ['O prazo prometido é o prazo cumprido?', 'A experiência entrega o que a propaganda promete?'],
      dica: 'Antes de atrair mais gente, vale olhar prazo e experiência de entrega.' },
    { t: 'Precificação e margem', c: 'Preço e margem',
      p: 'Preço errado mata negócio de dois jeitos: muito alto, repele; muito baixo, atrai cliente que não sustenta operação. E margem apertada não sobrevive a CAC competitivo.',
      q: 'Se a conta não fecha na planilha, não adianta fechar na venda.',
      perg: ['Sua margem aguenta o custo de aquisição de hoje?', 'Você sabe quanto cada canal deixa no caixa, e não só no faturamento?'],
      dica: 'Antes de colocar mais mídia, vale olhar a margem por canal.' },
    { t: 'Processo comercial', c: 'Comercial',
      p: 'Se o time não converte, pode ser treinamento, incentivo ou follow-up. Mas, na maioria das vezes, é falta de alinhamento entre o que marketing promete e o que vendas entrega.',
      q: 'Lead qualificado não é lead que clicou. É lead que comprou.',
      perg: ['Quantos leads viram venda de verdade?', 'Marketing e vendas falam a mesma língua?'],
      dica: 'Vale alinhar o que o marketing promete com o que vendas entrega.' },
    { t: 'Retenção e experiência', c: 'Retenção',
      p: 'Se a recompra é baixa, o suporte é lento e o pós-venda não existe, você está enchendo um balde furado. E marketing, por melhor que seja, só enche mais rápido.',
      q: 'Cliente que compra uma vez e some é dívida, não ativo.',
      perg: ['Quantos clientes voltam a comprar?', 'Existe pós-venda ou só venda?'],
      dica: 'Antes de encher mais o balde, vale tapar os furos do pós-venda.' }
  ];

  /* ---------- Direct com mensagem pronta ---------- */
  const toast = $('#toast');
  let toastT = 0;
  const avisa = (txt) => {
    toast.textContent = txt; toast.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { toast.hidden = true; }, 4200);
  };
  const direct = async (msg) => {
    try { await navigator.clipboard.writeText(msg); avisa('Mensagem copiada. Cole no Direct do Samuel.'); }
    catch (e) { avisa('Abrindo o Direct do Samuel.'); }
    window.open(`https://ig.me/m/${IG}`, '_blank', 'noopener');
  };
  $$('[data-dm]').forEach(b => b.addEventListener('click', () => direct(b.dataset.dm)));

  /* ---------- intro: o scanner (uma vez por sessão, ?intro repete) ---------- */
  const intro = $('#intro');
  let seen = false;
  try { seen = sessionStorage.getItem('sa-intro') === '1'; } catch (e) {}
  const startHero = () => $('.hero').classList.add('on');
  if (!reduce && (!seen || location.search.includes('intro'))) {
    document.documentElement.classList.add('intro-on');
    const scan = $('#introScan'), pct = $('#introPct'), bar = $('#introBar'), areas = $$('.intro-areas span');
    const dur = 2400, t0 = performance.now();
    let done = false;
    const end = () => {
      if (done) return; done = true;
      intro.classList.add('out');
      try { sessionStorage.setItem('sa-intro', '1'); } catch (e) {}
      setTimeout(() => { document.documentElement.classList.remove('intro-on'); startHero(); }, 550);
    };
    const tick = (t) => {
      if (done) return;
      const k = clamp((t - t0) / dur), e = 1 - Math.pow(1 - k, 2);
      scan.style.transform = `translateY(${e * innerHeight}px)`;
      pct.textContent = String(Math.round(e * 100)).padStart(3, '0');
      bar.style.width = e * 100 + '%';
      if (e > .35) intro.classList.add('lit');
      areas.forEach((a, i) => a.classList.toggle('ok', e >= (i + 1) / 5.2));
      if (k < 1) requestAnimationFrame(tick); else setTimeout(end, 350);
    };
    requestAnimationFrame(tick);
    intro.addEventListener('click', end);
    addEventListener('keydown', end, { once: true });
  } else startHero();

  /* ---------- header ---------- */
  const hd = $('#hd'), nav = $('#nav'), burger = $('#burger');
  const fecha = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('a', nav).forEach(a => a.addEventListener('click', fecha));

  /* ---------- hero: scanner na janela ---------- */
  const janela = $('.janela'), leituras = $$('.leitura'), marcas = [14, 34, 63, 80];
  const video = $('#heroVideo');
  if (video && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { if (en.isIntersecting) video.play().catch(() => {}); else video.pause(); }).observe(video);
  }

  /* ---------- manifesto: palavra por palavra ---------- */
  const frase = $('#frase');
  frase.innerHTML = frase.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span> `).join('');
  const palavras = $$('.w', frase);

  /* ---------- raio-x preso ---------- */
  const rx = $('#raio-x'), verts = $$('.vert'), espScan = $('#espScan'), area = $('#area'), progI = $$('#prog i');
  const aN = $('#areaN'), aT = $('#areaT'), aP = $('#areaP'), aQ = $('#areaQ'), aPerg = $('#areaPerg');
  [aN, aT, aP, aQ, aPerg].forEach(el => el.classList.add('troca'));
  let atual = -1, trocaT = 0;
  const pinta = (i) => {
    const a = AREAS[i];
    aN.textContent = String(i + 1).padStart(2, '0');
    aT.textContent = a.t; aP.textContent = a.p; aQ.textContent = a.q;
    aPerg.innerHTML = a.perg.map(x => `<span>${x}</span>`).join('');
  };
  const mostra = (i) => {
    if (i === atual) return;
    const primeira = atual < 0;
    atual = i;
    verts.forEach((v, k) => { v.classList.toggle('on', k === i); v.classList.toggle('lido', k < i); });
    progI.forEach((p, k) => p.classList.toggle('on', k <= i));
    const v = verts[i];
    espScan.style.top = (v.offsetTop + v.offsetHeight / 2) + 'px';
    if (primeira || reduce) { pinta(i); return; }
    area.classList.add('saindo');
    clearTimeout(trocaT);
    trocaT = setTimeout(() => { pinta(i); area.classList.remove('saindo'); }, 300);
  };
  mostra(0);
  verts.forEach((v, i) => v.addEventListener('click', () => {
    const top = rx.getBoundingClientRect().top + scrollY;
    const curso = rx.offsetHeight - innerHeight;
    scrollTo({ top: top + curso * (i + .5) / 5, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- como trabalho: trilho horizontal preso ---------- */
  const met = $('#como-trabalho'), trilho = $('#trilho'), cards = $$('.card', trilho), palco = $('.metodo-palco');
  let extra = 0;
  const medeMetodo = () => {
    if (mobile()) { met.style.height = ''; extra = 0; return; }
    extra = Math.max(0, trilho.scrollWidth - innerWidth);
    met.style.height = (palco.offsetHeight + extra) + 'px';
  };

  /* ---------- números ---------- */
  const conta = (el) => {
    const alvo = +el.dataset.count, t0 = performance.now(), d = 1200;
    const f = (t) => { const k = clamp((t - t0) / d); el.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
    if (reduce) el.textContent = alvo; else requestAnimationFrame(f);
  };

  /* ---------- livro 3D ---------- */
  const livroSec = $('#livro'), livro = $('#livro3d');
  if (matchMedia('(hover:hover)').matches && !reduce) {
    livroSec.addEventListener('pointermove', (e) => {
      const r = livroSec.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      livro.style.setProperty('--ry', (-18 + x * 30) + 'deg');
      livro.style.setProperty('--rx', (4 - y * 14) + 'deg');
    });
    livroSec.addEventListener('pointerleave', () => { livro.style.setProperty('--ry', '-18deg'); livro.style.setProperty('--rx', '4deg'); });
  }

  /* ---------- reveal + contadores + livro abre ---------- */
  $$('.manifesto .grande, .metodo-topo, .numeros>div, .livro-txt, .ideias-topo, .diag-txt, .filme, .contato>div, .linhas').forEach(el => el.classList.add('rv'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(conta);
      io.unobserve(en.target);
    }), { threshold: .2 });
    $$('.rv').forEach(el => io.observe(el));
    new IntersectionObserver(([en]) => livro.classList.toggle('aberto', en.isIntersecting), { threshold: .75 }).observe(livro);
  } else $$('.rv').forEach(el => el.classList.add('in'));

  /* ---------- ideias: arrastar com o mouse ---------- */
  const posts = $('#posts');
  let arr = null;
  posts.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; arr = { x: e.clientX, s: posts.scrollLeft, mov: false }; });
  addEventListener('pointermove', (e) => {
    if (!arr) return;
    const dx = e.clientX - arr.x;
    if (Math.abs(dx) > 4) { arr.mov = true; posts.classList.add('arrastando'); }
    posts.scrollLeft = arr.s - dx;
  });
  addEventListener('pointerup', () => { if (arr) setTimeout(() => posts.classList.remove('arrastando'), 0); setTimeout(() => { arr = null; }, 0); });
  posts.addEventListener('click', (e) => { if (arr && arr.mov) { e.preventDefault(); } }, true);

  /* ---------- diagnóstico: o visitante faz o raio-x ---------- */
  const rgs = $$('.rg'), mini = $$('#mini span'), laudo = $('#laudo');
  const lSt = $('#laudoSt'), lT = $('#laudoT'), lP = $('#laudoP'), lBtn = $('#laudoBtn');
  let mexeu = false;
  const notas = () => rgs.map(r => +$('input', r).value);
  const atualiza = () => {
    const n = notas();
    rgs.forEach((r, i) => {
      const inp = $('input', r);
      $('b', r).textContent = n[i];
      inp.style.setProperty('--v', n[i] * 10 + '%');
      r.classList.toggle('baixo', n[i] <= 4);
      mini[i].className = n[i] <= 4 ? 'fr' : (mexeu ? 'ok' : '');
    });
    if (!mexeu) return;
    const min = Math.min(...n), i = n.indexOf(min), a = AREAS[i];
    const fr = min <= 4;
    laudo.classList.toggle('tem-fratura', fr);
    lSt.textContent = fr ? 'Fratura encontrada' : 'Sem fratura aparente';
    lT.textContent = fr ? a.t : `Ponto de atenção: ${a.c}`;
    lP.textContent = `"${a.q}" ${a.dica}`;
  };
  rgs.forEach(r => $('input', r).addEventListener('input', () => { mexeu = true; atualiza(); }));
  atualiza();
  lBtn.addEventListener('click', () => {
    const n = notas(), min = Math.min(...n), i = n.indexOf(min);
    const linhas = AREAS.map((a, k) => `• ${a.c}: ${n[k]}/10`).join('\n');
    const fim = min <= 4 ? `A fratura apareceu em ${AREAS[i].c}.` : `O ponto de atenção é ${AREAS[i].c}.`;
    direct(`Oi, Samuel! Fiz o raio-x do negócio no seu site:\n${linhas}\n${fim} Quero conversar.`);
  });

  /* ---------- rodapé: nome saindo do desfoque ---------- */
  const gig = $('.gig');
  if (gig) {
    let k = 0;
    gig.innerHTML = [...gig.textContent].map(ch => ch === ' ' ? '<span class="esp"></span>' : `<span class="gl" style="--i:${k++}">${ch}</span>`).join('');
    if ('IntersectionObserver' in window && !reduce) {
      const iog = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        gig.classList.add('in');
        setTimeout(() => gig.classList.add('respira'), 1100 + k * 70);
        iog.disconnect();
      }, { threshold: .4 });
      iog.observe(gig);
    } else gig.classList.add('in');
  }

  /* ---------- um único loop de scroll ---------- */
  let sy0 = -1, t0 = performance.now();
  const loop = (t) => {
    const y = scrollY, vh = innerHeight;
    hd.classList.toggle('solid', y > 30);

    // scanner do hero (sobe e desce sozinho)
    if (!reduce && janela) {
      const k = .5 - .5 * Math.cos(((t - t0) % 5200) / 5200 * Math.PI * 2);
      const pos = 10 + k * 80;
      janela.style.setProperty('--sy', pos + '%');
      leituras.forEach((l, i) => l.classList.toggle('on', Math.abs(pos - marcas[i]) < 14));
    }

    if (y !== sy0) {
      sy0 = y;
      // manifesto
      const r = frase.getBoundingClientRect();
      const pf = clamp((vh * .85 - r.top) / (r.height + vh * .35));
      const on = Math.round(pf * palavras.length);
      palavras.forEach((w, i) => w.classList.toggle('on', i < on));
      // raio-x
      const rr = rx.getBoundingClientRect(), curso = rx.offsetHeight - vh;
      const pr = clamp(-rr.top / curso);
      mostra(Math.min(4, Math.floor(pr * 5)));
      // trilho
      if (!mobile()) {
        const rm = met.getBoundingClientRect();
        const pm = extra ? clamp(-rm.top / extra) : 0;
        trilho.style.transform = `translate3d(${-pm * extra}px,0,0)`;
        const meio = vh ? innerWidth / 2 : 0;
        let melhor = 0, dist = 1e9;
        cards.forEach((c, i) => { const b = c.getBoundingClientRect(); const d = Math.abs(b.left + b.width / 2 - meio); if (d < dist) { dist = d; melhor = i; } });
        cards.forEach((c, i) => c.classList.toggle('ativo', i === melhor));
      } else {
        // livro gira com a rolagem no celular
        const rl = livro.getBoundingClientRect();
        const pl = clamp((vh - rl.top) / (vh + rl.height));
        livro.style.setProperty('--ry', (-30 + pl * 24) + 'deg');
      }
    }
    requestAnimationFrame(loop);
  };
  const trilhoJ = $('.trilho-janela');
  if (trilhoJ) trilhoJ.addEventListener('scroll', () => {
    if (!mobile()) return;
    const meio = innerWidth / 2;
    let melhor = 0, dist = 1e9;
    cards.forEach((c, i) => { const b = c.getBoundingClientRect(); const d = Math.abs(b.left + b.width / 2 - meio); if (d < dist) { dist = d; melhor = i; } });
    cards.forEach((c, i) => c.classList.toggle('ativo', i === melhor));
  }, { passive: true });

  const mede = () => { medeMetodo(); sy0 = -1; const v = verts[Math.max(0, atual)]; espScan.style.top = (v.offsetTop + v.offsetHeight / 2) + 'px'; };
  addEventListener('resize', mede);
  addEventListener('load', mede);
  document.fonts && document.fonts.ready.then(mede);
  mede();
  if (mobile()) cards[0].classList.add('ativo');
  requestAnimationFrame(loop);
})();
