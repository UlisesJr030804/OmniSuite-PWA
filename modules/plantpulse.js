window.AppModules.plantpulse = {
  init(container) {
    container.innerHTML = `
      <h2>🌱 PlantPulse Lab · Espectrometría Visual</h2>
      <p class="module-intro">Analiza la composición cromática (clorofila visual verde vs. tonos secos amarillos/marrones) enfocando la hoja en el centro de la cámara o subiendo una fotografía.</p>
      <div class="controls-row">
        <button id="pp-cam" type="button">📷 Activar cámara</button>
        <button id="pp-cam-stop" type="button" class="secondary hidden">⏹ Apagar cámara</button>
        <label for="pp-file" class="secondary file-btn">🖼 Subir foto</label>
        <input id="pp-file" type="file" accept="image/*" class="hidden">
        <button id="pp-scan" type="button" disabled>🔍 Analizar muestra</button>
      </div>
      <div style="position:relative;max-width:100%;">
        <video id="pp-video" autoplay playsinline muted></video>
        <img id="pp-preview" class="hidden" alt="Muestra botánica">
      </div>
      <div id="pp-kpis" class="kpi-grid hidden"></div>
      <canvas id="pp-canvas" width="240" height="240" class="hidden"></canvas>
      <p id="pp-result" class="status-message" role="status">Activa la cámara o selecciona una foto con luz natural.</p>
    `;

    const video = container.querySelector('#pp-video');
    const canvas = container.querySelector('#pp-canvas');
    const scanButton = container.querySelector('#pp-scan');
    const stopCamButton = container.querySelector('#pp-cam-stop');
    const result = container.querySelector('#pp-result');
    const preview = container.querySelector('#pp-preview');
    const fileInput = container.querySelector('#pp-file');
    const kpis = container.querySelector('#pp-kpis');
    const ctx = canvas.getContext('2d');
    let stream = null, requestId = 0, imageUrl = null;

    const stopCam = () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      stream = null; video.srcObject = null;
      stopCamButton.classList.add('hidden');
    };

    stopCamButton.addEventListener('click', () => {
      stopCam(); scanButton.disabled = true; result.textContent = 'Cámara apagada.';
    });

    container.querySelector('#pp-cam').addEventListener('click', async () => {
      const req = ++requestId;
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('Cámara no soportada o requiere HTTPS.');
        stopCam();
        preview.classList.add('hidden');
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        imageUrl = null;
        video.classList.remove('hidden');
        scanButton.disabled = true;
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (req !== requestId) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s; video.srcObject = s; await video.play();
        scanButton.disabled = false;
        stopCamButton.classList.remove('hidden');
        result.classList.remove('error');
        result.textContent = 'Cámara activa. Centra la hoja y pulsa «Analizar muestra».';
      } catch (err) {
        stopCam(); scanButton.disabled = true;
        result.textContent = err.message || 'No se pudo iniciar la cámara.';
        result.classList.add('error');
      }
    });

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file || !file.type.startsWith('image/')) return;
      const req = ++requestId;
      stopCam(); video.classList.add('hidden'); scanButton.disabled = true;
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      imageUrl = URL.createObjectURL(file);
      preview.onload = () => {
        if (req !== requestId) return;
        preview.classList.remove('hidden'); scanButton.disabled = false;
        result.classList.remove('error');
        result.textContent = 'Imagen cargada. Pulsa «Analizar muestra».';
      };
      preview.src = imageUrl;
    });

    scanButton.addEventListener('click', () => {
      const src = preview.classList.contains('hidden') ? video : preview;
      const w = src === video ? video.videoWidth : preview.naturalWidth;
      const h = src === video ? video.videoHeight : preview.naturalHeight;
      if (!w || !h) return;

      const crop = Math.min(w, h) * 0.6;
      ctx.drawImage(src, (w - crop) / 2, (h - crop) / 2, crop, crop, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let greenPx = 0, yellowPx = 0, rSum = 0, gSum = 0, bSum = 0;
      const total = data.length / 4;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        rSum += r; gSum += g; bSum += b;
        if (g > r + 12 && g > b + 12) greenPx++;
        if (r > 95 && g > 75 && b < 95 && r >= g - 15) yellowPx++;
      }

      const greenPct = Math.round((greenPx / total) * 100);
      const yellowPct = Math.round((yellowPx / total) * 100);
      const avgHex = `#${[rSum, gSum, bSum].map((v) => Math.round(v / total).toString(16).padStart(2, '0')).join('')}`;

      kpis.classList.remove('hidden');
      kpis.innerHTML = `
        <div class="kpi-card"><small>Tonos Verdes (Follaje)</small><strong>${greenPct}%</strong></div>
        <div class="kpi-card"><small>Tonos Amarillos/Secos</small><strong>${yellowPct}%</strong></div>
        <div class="kpi-card"><small>Color Promedio Muestra</small><strong style="color:${avgHex};">${avgHex.toUpperCase()}</strong></div>
      `;
      result.classList.remove('error');
      result.textContent = 'Lectura óptica completada sobre el área central (60% ROI). Orientativo; no reemplaza evaluación agronómica.';
    });

    return () => { requestId++; stopCam(); if (imageUrl) URL.revokeObjectURL(imageUrl); };
  }
};
