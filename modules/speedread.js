window.AppModules.speedread = {
  init(container) {
    container.innerHTML = `
      <h2>⚡ SpeedRead RSVP · Lectura de Alto Rendimiento</h2>
      <p class="module-intro">Entrena tu velocidad lectora con enfoque en el Punto Óptimo de Reconocimiento (ORP). Atajos: <code>Espacio</code> pausar/reanudar, <code>←</code>/<code>→</code> navegar.</p>
      <label for="sr-text">Material de lectura</label>
      <textarea id="sr-text" rows="5" style="display:block;width:100%;margin:8px 0 14px" placeholder="Pega aquí tus lecturas universitarias, artículos o resúmenes..."></textarea>
      <div class="controls-row">
        <label for="sr-wpm">Velocidad (PPM)</label>
        <input type="number" id="sr-wpm" value="350" min="60" max="1500" step="10" style="width:100px;">
        <label for="sr-scale">Tamaño</label>
        <input type="range" id="sr-scale" min="2" max="5" step=".25" value="3.25">
        <button id="sr-start" type="button">▶ Iniciar</button>
        <button id="sr-pause" type="button" class="secondary" disabled>Ⅱ Pausar</button>
        <button id="sr-previous" type="button" class="secondary" disabled>←</button>
        <button id="sr-next" type="button" class="secondary" disabled>→</button>
        <button id="sr-stop" type="button" class="secondary" disabled>■ Reiniciar</button>
      </div>
      <div class="progress-bar-wrap"><div id="sr-bar" class="progress-bar-fill"></div></div>
      <p id="sr-status" class="status-message" role="status">Listo para iniciar.</p>
      <div id="sr-display" class="reader-display" aria-live="off">Listo</div>
    `;

    let timer = null, words = [], index = 0, playing = false, finished = false;
    const storageKey = 'omnisuite.speedread';
    const textInput = container.querySelector('#sr-text');
    const speedInput = container.querySelector('#sr-wpm');
    const scaleInput = container.querySelector('#sr-scale');
    const pauseButton = container.querySelector('#sr-pause');
    const prevButton = container.querySelector('#sr-previous');
    const nextButton = container.querySelector('#sr-next');
    const stopButton = container.querySelector('#sr-stop');
    const barFill = container.querySelector('#sr-bar');
    const status = container.querySelector('#sr-status');
    const display = container.querySelector('#sr-display');

    const save = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          text: textInput.value, wpm: Number(speedInput.value), scale: Number(scaleInput.value), index
        }));
      } catch (e) {}
    };

    const renderWord = (word) => {
      display.replaceChildren();
      if (!word) return;
      const pivot = word.length <= 1 ? 0 : word.length <= 5 ? 1 : word.length <= 9 ? 2 : 3;
      const wrap = document.createElement('span');
      const focus = document.createElement('span');
      focus.className = 'orp-char';
      focus.textContent = word[pivot] || '';
      wrap.append(document.createTextNode(word.slice(0, pivot)), focus, document.createTextNode(word.slice(pivot + 1)));
      display.append(wrap);
    };

    const updateProgressUI = (prefix = '') => {
      const pct = words.length ? Math.round((index / words.length) * 100) : 0;
      barFill.style.width = `${pct}%`;
      const remainingWords = Math.max(0, words.length - index);
      const wpm = Math.max(60, Number(speedInput.value) || 350);
      const secsLeft = Math.ceil((remainingWords / wpm) * 60);
      status.textContent = `${prefix}Palabra ${index} de ${words.length} (${pct}%) · Tiempo restante est.: ${secsLeft}s`;
    };

    const clearTimer = () => { if (timer !== null) window.clearTimeout(timer); timer = null; };
    const syncButtons = () => {
      pauseButton.disabled = !words.length || finished;
      pauseButton.textContent = playing ? 'Ⅱ Pausar' : '▶ Reanudar';
      prevButton.disabled = !words.length || index <= 1;
      nextButton.disabled = !words.length || index >= words.length;
      stopButton.disabled = !words.length;
    };

    const finish = () => {
      clearTimer(); playing = false; finished = true;
      display.textContent = '✓ ¡Completado!';
      barFill.style.width = '100%';
      status.textContent = `Lectura finalizada: ${words.length} palabras.`;
      save(); syncButtons();
    };

    const delayFor = (w) => {
      const base = 60000 / Math.min(1500, Math.max(60, Number(speedInput.value) || 350));
      return base * (/[.!?…]["')\]]?$/.test(w) ? 2 : /[,;:]$/.test(w) ? 1.5 : 1);
    };

    const schedule = () => {
      clearTimer();
      if (!playing) return;
      if (index >= words.length) { timer = window.setTimeout(finish, delayFor(words[words.length - 1] || '')); return; }
      timer = window.setTimeout(step, delayFor(words[index - 1] || ''));
    };

    const step = () => {
      if (!playing) return;
      if (index >= words.length) { finish(); return; }
      renderWord(words[index]);
      index++;
      updateProgressUI();
      save(); syncButtons(); schedule();
    };

    container.querySelector('#sr-start').addEventListener('click', () => {
      clearTimer(); playing = false;
      words = textInput.value.trim().split(/\s+/).filter(Boolean);
      if (!words.length) { status.textContent = 'Pega un texto antes de iniciar.'; status.classList.add('error'); return; }
      status.classList.remove('error');
      index = 0; finished = false; playing = true;
      display.style.fontSize = `${scaleInput.value}rem`;
      syncButtons(); step();
    });

    pauseButton.addEventListener('click', () => {
      if (!words.length) return;
      if (playing) { playing = false; clearTimer(); updateProgressUI('Pausado · '); save(); }
      else { playing = true; schedule(); }
      syncButtons();
    });

    prevButton.addEventListener('click', () => {
      if (index <= 1) return;
      clearTimer(); finished = false;
      index = Math.max(0, index - 2);
      renderWord(words[index]); index++;
      updateProgressUI(playing ? '' : 'Pausado · ');
      save(); syncButtons(); schedule();
    });

    nextButton.addEventListener('click', () => {
      if (index >= words.length) return;
      clearTimer(); finished = false;
      renderWord(words[index]); index++;
      updateProgressUI(playing ? '' : 'Pausado · ');
      save(); syncButtons(); schedule();
    });

    stopButton.addEventListener('click', () => {
      clearTimer(); playing = false; finished = false; index = 0;
      display.textContent = 'Listo'; barFill.style.width = '0%';
      status.textContent = 'Lectura reiniciada.'; save(); syncButtons();
    });

    scaleInput.addEventListener('input', () => { display.style.fontSize = `${scaleInput.value}rem`; save(); });

    const onKey = (e) => {
      if (document.activeElement === textInput || document.activeElement === speedInput) return;
      if (e.code === 'Space' && words.length && !finished) { e.preventDefault(); pauseButton.click(); }
      else if (e.code === 'ArrowLeft' && !prevButton.disabled) { e.preventDefault(); prevButton.click(); }
      else if (e.code === 'ArrowRight' && !nextButton.disabled) { e.preventDefault(); nextButton.click(); }
    };
    window.addEventListener('keydown', onKey);

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved?.text) {
        textInput.value = saved.text;
        if (saved.wpm) speedInput.value = saved.wpm;
        if (saved.scale) { scaleInput.value = saved.scale; display.style.fontSize = `${saved.scale}rem`; }
        words = saved.text.trim().split(/\s+/).filter(Boolean);
        if (words.length && saved.index > 0 && saved.index < words.length) {
          index = saved.index;
          renderWord(words[index - 1]);
          updateProgressUI('Recuperado · ');
          syncButtons();
        }
      }
    } catch (e) {}

    return () => { clearTimer(); playing = false; window.removeEventListener('keydown', onKey); };
  }
};
