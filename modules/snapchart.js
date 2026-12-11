window.AppModules.snapchart = {
  init(container) {
    container.innerHTML = `
      <h2>📊 SnapChart Studio · Analítica Visual</h2>
      <p class="module-intro">Genera gráficos de alta nitidez sin límite de datos y obtén estadísticas descriptivas automáticas. Admite formato <code>etiqueta:valor</code> o pegado directo desde Excel.</p>
      <label for="sc-data">Serie de datos</label>
      <textarea id="sc-data" rows="4" style="display:block;width:100%;margin:8px 0 12px">Lunes:30, Martes:65, Miércoles:45, Jueves:90, Viernes:70</textarea>
      <div class="controls-row">
        <input type="text" id="sc-title" placeholder="Título del gráfico (ej. Ventas Semanales)">
        <select id="sc-type">
          <option value="bar">Barras</option>
          <option value="line">Líneas</option>
          <option value="area">Área</option>
          <option value="pie">Sectores</option>
          <option value="doughnut">Dona</option>
        </select>
        <button id="sc-render" type="button">📈 Actualizar</button>
        <button id="sc-download" type="button" class="secondary">⬇ PNG HD</button>
      </div>
      <div id="sc-kpis" class="kpi-grid"></div>
      <p id="sc-status" class="status-message" role="status">Gráfico actualizado.</p>
      <div class="chart-viewport">
        <canvas id="sc-canvas" width="840" height="460"></canvas>
      </div>
    `;

    const canvas = container.querySelector('#sc-canvas');
    const ctx = canvas.getContext('2d');
    const dataInput = container.querySelector('#sc-data');
    const titleInput = container.querySelector('#sc-title');
    const typeInput = container.querySelector('#sc-type');
    const status = container.querySelector('#sc-status');
    const kpiContainer = container.querySelector('#sc-kpis');
    const downloadButton = container.querySelector('#sc-download');
    const storageKey = 'omnisuite.snapchart';
    const palette = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#fb7185', '#2dd4bf', '#fb923c', '#818cf8', '#a3e635', '#22d3ee', '#e879f9'];

    const parseItems = (raw) => {
      const chunks = raw.includes('\n')
        ? raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
        : raw.split(',').map((p) => p.trim()).filter(Boolean);

      return chunks.map((chunk) => {
        let label = '', valText = '';
        if (chunk.includes('\t')) {
          const p = chunk.split('\t');
          label = p[0].trim(); valText = p[p.length - 1].trim();
        } else if (chunk.includes(':')) {
          const s = chunk.lastIndexOf(':');
          label = chunk.slice(0, s).trim(); valText = chunk.slice(s + 1).trim();
        } else if (chunk.includes(';')) {
          const s = chunk.lastIndexOf(';');
          label = chunk.slice(0, s).trim(); valText = chunk.slice(s + 1).trim();
        } else return null;
        const value = Number(valText.replace(',', '.'));
        if (!label || !valText || !Number.isFinite(value) || value < 0) return null;
        return { label, value };
      });
    };

    const updateKPIs = (items) => {
      const vals = items.map((i) => i.value);
      const sum = vals.reduce((a, b) => a + b, 0);
      const avg = sum / vals.length;
      const sorted = [...vals].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      const max = Math.max(...vals);
      const min = Math.min(...vals);

      const fmt = (n) => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(n);
      kpiContainer.innerHTML = `
        <div class="kpi-card"><small>Total Acumulado</small><strong>${fmt(sum)}</strong></div>
        <div class="kpi-card"><small>Promedio (Media)</small><strong>${fmt(avg)}</strong></div>
        <div class="kpi-card"><small>Mediana</small><strong>${fmt(median)}</strong></div>
        <div class="kpi-card"><small>Mín / Máx</small><strong>${fmt(min)} / ${fmt(max)}</strong></div>
      `;
    };

    const renderChart = () => {
      let items = parseItems(dataInput.value);
      const chartType = typeInput.value;
      const title = titleInput.value.trim();

      if (!items.length || items.some((i) => i === null)) {
        status.textContent = 'Formato inválido. Usa "Etiqueta:Valor" o pega dos columnas desde Excel.';
        status.classList.add('error');
        downloadButton.disabled = true;
        return;
      }

      updateKPIs(items);
      try { localStorage.setItem(storageKey, JSON.stringify({ data: dataInput.value, type: chartType, title })); } catch (e) {}

      if ((chartType === 'pie' || chartType === 'doughnut') && items.length > 12) {
        const sorted = [...items].sort((a, b) => b.value - a.value);
        const rest = sorted.slice(11).reduce((s, x) => s + x.value, 0);
        items = [...sorted.slice(0, 11), { label: 'Otros', value: Number(rest.toFixed(2)) }];
      }

      const total = items.reduce((s, i) => s + i.value, 0);
      const topOffset = title ? 52 : 30;
      canvas.width = (chartType !== 'pie' && chartType !== 'doughnut' && items.length > 12)
        ? 88 + items.length * 54
        : 840;
      canvas.height = 460;
      canvas.style.width = canvas.width > 840 ? `${canvas.width}px` : '';

      ctx.fillStyle = '#0c1424';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (title) {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, canvas.width / 2, 30);
      }

      if (chartType === 'pie' || chartType === 'doughnut') {
        if (total <= 0) { status.textContent = 'Requiere al menos un valor > 0.'; return; }
        let start = -Math.PI / 2;
        const cx = 245, cy = (canvas.height + topOffset - 16) / 2, r = 148;
        items.forEach((it, idx) => {
          const end = start + (it.value / total) * Math.PI * 2;
          if (it.value > 0) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r, start, end);
            ctx.closePath();
            ctx.fillStyle = palette[idx % palette.length];
            ctx.fill();
          }
          start = end;
        });
        if (chartType === 'doughnut') {
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
          ctx.fillStyle = '#0c1424';
          ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 19px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(Number(total.toFixed(2))), cx, cy + 7);
        }
        items.forEach((it, idx) => {
          const y = topOffset + 34 + idx * 29;
          ctx.fillStyle = palette[idx % palette.length];
          ctx.fillRect(450, y - 11, 14, 14);
          ctx.fillStyle = '#f1f5f9';
          ctx.font = '13px system-ui, sans-serif';
          ctx.textAlign = 'left';
          const lbl = it.label.length > 20 ? `${it.label.slice(0, 19)}…` : it.label;
          ctx.fillText(`${lbl}: ${it.value} (${Math.round((it.value / total) * 100)}%)`, 472, y);
        });
      } else {
        const left = 64, right = 24, bottom = 74;
        const cw = canvas.width - left - right;
        const ch = canvas.height - topOffset - bottom;
        const maxVal = Math.max(...items.map((i) => i.value), 1);
        const slot = cw / items.length;

        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'right';
        for (let t = 0; t <= 4; t++) {
          const ratio = t / 4;
          const y = canvas.height - bottom - ratio * ch;
          ctx.strokeStyle = '#1e293b';
          ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(canvas.width - right, y); ctx.stroke();
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(String(Math.round(maxVal * ratio)), left - 8, y + 4);
        }

        const pts = items.map((it, idx) => ({
          x: left + idx * slot + slot / 2,
          y: canvas.height - bottom - (it.value / maxVal) * ch
        }));

        if (chartType === 'line' || chartType === 'area') {
          if (chartType === 'area' && pts.length > 1) {
            ctx.beginPath();
            ctx.moveTo(pts[0].x, canvas.height - bottom);
            pts.forEach((p) => ctx.lineTo(p.x, p.y));
            ctx.lineTo(pts[pts.length - 1].x, canvas.height - bottom);
            ctx.closePath();
            ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
            ctx.fill();
          }
          ctx.beginPath();
          pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.stroke();
          pts.forEach((p) => {
            ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#7dd3fc'; ctx.fill();
          });
        } else {
          const bw = Math.max(4, slot * 0.6);
          items.forEach((it, idx) => {
            const bh = (it.value / maxVal) * ch;
            ctx.fillStyle = palette[idx % palette.length];
            ctx.fillRect(pts[idx].x - bw / 2, pts[idx].y, bw, bh);
          });
        }

        items.forEach((it, idx) => {
          const p = pts[idx];
          ctx.fillStyle = '#f8fafc';
          ctx.font = '12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(it.value), p.x, Math.max(topOffset + 12, p.y - 8));
          const lbl = it.label.length > 13 ? `${it.label.slice(0, 12)}…` : it.label;
          ctx.fillText(lbl, p.x, canvas.height - bottom + 20, slot - 2);
        });
      }

      status.classList.remove('error');
      status.textContent = `Visualizando ${items.length} registros.`;
      downloadButton.disabled = false;
    };

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved?.data) {
        dataInput.value = saved.data;
        if (saved.type) typeInput.value = saved.type;
        if (saved.title) titleInput.value = saved.title;
      }
    } catch (e) {}

    container.querySelector('#sc-render').addEventListener('click', renderChart);
    typeInput.addEventListener('change', renderChart);
    titleInput.addEventListener('input', renderChart);
    dataInput.addEventListener('input', renderChart);
    downloadButton.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `omnisuite-grafico-${typeInput.value}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });

    renderChart();
    return () => {};
  }
};
