window.AppModules.mindmap = {
  init(container) {
    container.innerHTML = `
      <h2>🧠 MindMap Voice · Mapas Mentales Interactivos</h2>
      <p class="module-intro">Crea mapas mentales ilimitados escribiendo, dictando por voz o importando JSON. <strong>Arrastra cualquier nodo directamente en el lienzo</strong> para organizarlo a tu gusto.</p>
      <div class="controls-row">
        <button id="mm-voice" type="button">🎤 Dictar</button>
        <input type="text" id="mm-input" maxlength="160" placeholder="Escribe una idea o concepto..." style="flex:1 1 220px;">
        <input type="color" id="mm-color" value="#0284c7" title="Color del nodo" style="width:44px;height:40px;padding:2px;">
        <button id="mm-add" type="button">＋ Agregar</button>
        <button id="mm-layout" type="button" class="secondary" title="Reordenar automáticamente">⟳ Auto-Ordenar</button>
        <button id="mm-undo" type="button" class="secondary" disabled>Deshacer</button>
        <button id="mm-image" type="button" class="secondary">⬇ PNG</button>
        <button id="mm-json" type="button" class="secondary">⬇ JSON</button>
        <label for="mm-import" class="secondary file-btn">⬆ JSON</label>
        <input type="file" id="mm-import" accept=".json,application/json" class="hidden">
        <button id="mm-clear" type="button" class="secondary">Limpiar</button>
      </div>
      <div id="mm-chips" class="node-chips"></div>
      <p id="mm-status" class="status-message" role="status">Añade tu idea central para comenzar.</p>
      <div class="canvas-viewport">
        <canvas id="mm-canvas" width="960" height="560" style="cursor:grab;touch-action:none;"></canvas>
      </div>
    `;

    const canvas = container.querySelector('#mm-canvas');
    const ctx = canvas.getContext('2d');
    const input = container.querySelector('#mm-input');
    const colorInput = container.querySelector('#mm-color');
    const status = container.querySelector('#mm-status');
    const voiceButton = container.querySelector('#mm-voice');
    const chipsContainer = container.querySelector('#mm-chips');
    const importInput = container.querySelector('#mm-import');
    const undoButton = container.querySelector('#mm-undo');
    const storageKey = 'omnisuite.mindmap';

    let nodes = [];
    let recognition = null;
    let voiceActive = false;
    let draggingIndex = -1;

    const saveMap = () => {
      try { localStorage.setItem(storageKey, JSON.stringify(nodes)); } catch (e) {}
    };

    const autoLayout = () => {
      if (!nodes.length) return;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      nodes[0].x = cx;
      nodes[0].y = cy;
      let idx = 1;
      let ring = 1;
      while (idx < nodes.length) {
        const cap = ring * 10;
        const count = Math.min(cap, nodes.length - idx);
        const radius = 155 + (ring - 1) * 120;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 - Math.PI / 2 + (ring % 2 ? 0 : Math.PI / count);
          nodes[idx].x = cx + Math.cos(ang) * radius;
          nodes[idx].y = cy + Math.sin(ang) * radius;
          idx++;
        }
        ring++;
      }
    };

    const renderChips = () => {
      chipsContainer.replaceChildren();
      nodes.forEach((node, idx) => {
        const chip = document.createElement('span');
        chip.className = 'node-chip';
        chip.style.borderColor = node.color || '#38bdf8';
        const label = document.createElement('span');
        label.textContent = idx === 0 ? `★ ${node.text}` : `${idx}. ${node.text}`;
        label.style.cursor = 'pointer';
        label.title = 'Clic para editar texto';
        label.addEventListener('click', () => {
          const edited = window.prompt('Editar concepto:', node.text);
          if (edited && edited.trim()) {
            nodes[idx].text = edited.trim().slice(0, 160);
            draw();
            renderChips();
            saveMap();
          }
        });
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = '×';
        del.addEventListener('click', () => {
          nodes.splice(idx, 1);
          draw();
          renderChips();
          saveMap();
          undoButton.disabled = nodes.length === 0;
        });
        chip.append(label, del);
        chipsContainer.append(chip);
      });
    };

    const draw = () => {
      ctx.fillStyle = '#0c1424';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < canvas.width; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, canvas.height); ctx.stroke();
      }
      for (let gy = 0; gy < canvas.height; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke();
      }

      if (!nodes.length) return;
      const root = nodes[0];

      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.beginPath();
        ctx.moveTo(root.x, root.y);
        const midX = (root.x + n.x) / 2;
        ctx.quadraticCurveTo(midX, root.y, n.x, n.y);
        ctx.strokeStyle = n.color || '#38bdf8';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      nodes.forEach((node, index) => {
        const r = index === 0 ? 62 : 46;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = node.color || (index === 0 ? '#0284c7' : '#1e293b');
        ctx.fill();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = index === 0 ? 3 : 1.5;
        ctx.stroke();

        const words = node.text.split(/\s+/);
        const lines = [];
        let line = '';
        ctx.font = index === 0 ? 'bold 13px sans-serif' : 'bold 11px sans-serif';
        words.forEach((w) => {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width > r * 1.65 && line) {
            lines.push(line);
            line = w;
          } else {
            line = test;
          }
        });
        if (line) lines.push(line);
        const vis = lines.slice(0, 4);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        vis.forEach((txt, li) => {
          ctx.fillText(txt, node.x, node.y + (li - (vis.length - 1) / 2) * 14, r * 1.75);
        });
      });
    };

    const getPointerPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
      };
    };

    const onDown = (e) => {
      const pos = getPointerPos(e);
      for (let i = nodes.length - 1; i >= 0; i--) {
        const r = i === 0 ? 62 : 46;
        if (Math.hypot(pos.x - nodes[i].x, pos.y - nodes[i].y) <= r) {
          draggingIndex = i;
          canvas.style.cursor = 'grabbing';
          break;
        }
      }
    };
    const onMove = (e) => {
      if (draggingIndex < 0) return;
      e.preventDefault();
      const pos = getPointerPos(e);
      nodes[draggingIndex].x = Math.max(50, Math.min(canvas.width - 50, pos.x));
      nodes[draggingIndex].y = Math.max(50, Math.min(canvas.height - 50, pos.y));
      draw();
    };
    const onUp = () => {
      if (draggingIndex >= 0) {
        draggingIndex = -1;
        canvas.style.cursor = 'grab';
        saveMap();
      }
    };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    const addNode = (text) => {
      const idea = text.trim();
      if (!idea) return false;
      const isRoot = nodes.length === 0;
      const ang = (nodes.length * 0.9) % (Math.PI * 2);
      const dist = isRoot ? 0 : 165 + Math.floor(nodes.length / 10) * 90;
      nodes.push({
        text: idea.slice(0, 160),
        color: isRoot ? '#0284c7' : colorInput.value,
        x: canvas.width / 2 + Math.cos(ang) * dist,
        y: canvas.height / 2 + Math.sin(ang) * dist
      });
      undoButton.disabled = false;
      status.textContent = `${nodes.length} ${nodes.length === 1 ? 'nodo en el mapa' : 'nodos en el mapa'}. Arrastra para mover.`;
      draw();
      renderChips();
      saveMap();
      return true;
    };

    container.querySelector('#mm-add').addEventListener('click', () => {
      if (addNode(input.value)) input.value = '';
      input.focus();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); container.querySelector('#mm-add').click(); }
    });
    container.querySelector('#mm-layout').addEventListener('click', () => {
      autoLayout();
      draw();
      saveMap();
      window.OmniUI?.toast('Nodos organizados radialmente.');
    });
    undoButton.addEventListener('click', () => {
      if (!nodes.length) return;
      nodes.pop();
      undoButton.disabled = nodes.length === 0;
      draw();
      renderChips();
      saveMap();
    });
    container.querySelector('#mm-image').addEventListener('click', () => {
      if (!nodes.length) return;
      const link = document.createElement('a');
      link.download = 'omnisuite-mapa-mental.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
    container.querySelector('#mm-json').addEventListener('click', () => {
      const file = new Blob([JSON.stringify({ version: 3, nodes }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.download = 'omnisuite-mapa-mental.json';
      link.href = url;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    importInput.addEventListener('change', async () => {
      const file = importInput.files?.[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        const rawList = Array.isArray(data.nodes) ? data.nodes : (Array.isArray(data.ideas) ? data.ideas : data);
        if (!Array.isArray(rawList)) throw new Error('Formato inválido');
        nodes = rawList.map((it, idx) => ({
          text: typeof it === 'string' ? it : String(it.text || ''),
          color: it.color || (idx === 0 ? '#0284c7' : '#26364f'),
          x: Number.isFinite(it.x) ? it.x : canvas.width / 2,
          y: Number.isFinite(it.y) ? it.y : canvas.height / 2
        })).filter((n) => n.text.trim());
        if (nodes.length && !rawList[0]?.x) autoLayout();
        undoButton.disabled = nodes.length === 0;
        draw();
        renderChips();
        saveMap();
        window.OmniUI?.toast(`Importados ${nodes.length} nodos.`, 'success');
      } catch (e) {
        window.OmniUI?.toast('Archivo JSON inválido.', 'error');
      }
      importInput.value = '';
    });
    container.querySelector('#mm-clear').addEventListener('click', () => {
      nodes = [];
      undoButton.disabled = true;
      draw();
      renderChips();
      localStorage.removeItem(storageKey);
      status.textContent = 'Mapa limpiado.';
    });

    voiceButton.addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        window.OmniUI?.toast('Reconocimiento de voz no disponible en este navegador.', 'error');
        return;
      }
      if (voiceActive) { recognition.stop(); return; }
      recognition = new SR();
      recognition.lang = 'es';
      recognition.onresult = (e) => addNode(e.results[0][0].transcript);
      recognition.onend = () => { voiceActive = false; voiceButton.textContent = '🎤 Dictar'; };
      recognition.start();
      voiceActive = true;
      voiceButton.textContent = '■ Escuchando...';
    });

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (Array.isArray(saved) && saved.length) {
        nodes = saved.map((n, i) => ({
          text: n.text,
          color: n.color || (i === 0 ? '#0284c7' : '#26364f'),
          x: Number.isFinite(n.x) ? n.x : canvas.width / 2,
          y: Number.isFinite(n.y) ? n.y : canvas.height / 2
        }));
        if (!Number.isFinite(saved[0]?.x)) autoLayout();
        undoButton.disabled = false;
        status.textContent = `Mapa recuperado (${nodes.length} nodos). Arrastra para reorganizar.`;
      }
    } catch (e) {}
    draw();
    renderChips();

    return () => {
      if (recognition && voiceActive) recognition.stop();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }
};
