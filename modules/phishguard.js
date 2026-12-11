window.AppModules.phishguard = {
  init(container) {
    container.innerHTML = `
      <h2>🛡️ PhishGuard Audit · Ciberseguridad Local</h2>
      <p class="module-intro">Analiza enlaces sospechosos mediante reglas heurísticas locales y genera contraseñas criptográficamente seguras sin enviar datos a internet.</p>
      <label for="pg-url">Enlace o URL a auditar</label>
      <input type="text" id="pg-url" inputmode="url" placeholder="https://ejemplo-verificacion.com/login" style="display:block;width:100%;margin:8px 0">
      <div class="controls-row">
        <button id="pg-check" type="button">🔍 Auditar URL</button>
        <button id="pg-clear" type="button" class="secondary">Limpiar</button>
        <button id="pg-copy" type="button" class="secondary" disabled>📋 Copiar</button>
        <button id="pg-download" type="button" class="secondary" disabled>⬇ Informe (.txt)</button>
      </div>
      <div id="pg-result" class="status-message" role="status">Introduce una URL para inspeccionar sus indicadores técnicos.</div>

      <hr style="border:0;border-top:1px solid var(--border);margin:1.6rem 0;">
      <h3>🔑 Generador Criptográfico de Contraseñas</h3>
      <div class="controls-row">
        <label for="pg-len">Longitud: <span id="pg-len-val">18</span></label>
        <input type="range" id="pg-len" min="12" max="36" value="18">
        <button id="pg-gen-pass" type="button">Generar Clave</button>
        <button id="pg-copy-pass" type="button" class="secondary">Copiar Clave</button>
      </div>
      <input type="text" id="pg-pass-out" readonly style="width:100%;font-family:monospace;font-size:1.1rem;text-align:center;">
    `;

    const input = container.querySelector('#pg-url');
    const result = container.querySelector('#pg-result');
    const copyButton = container.querySelector('#pg-copy');
    const downloadButton = container.querySelector('#pg-download');
    const suspiciousTerms = /(?:premio|regalo|verifica|verificacion|iniciar-sesion|login|secure|seguridad|actualiza|urgente|contrase(?:n|ñ)a|password|bono|soporte|bloquead)/i;
    const lookalikeBrands = /(?:g00gle|paypa1|micros0ft|faceb00k|netf1ix|instagrarn|arnazon|bcp-seguro|interbank-alerta|sunat-tramite)/i;
    const riskyTlds = new Set(['click', 'country', 'gq', 'icu', 'loan', 'ml', 'rest', 'tk', 'top', 'work', 'xyz', 'zip', 'mov']);
    const shorteners = new Set(['bit.ly', 'cutt.ly', 'is.gd', 'ow.ly', 't.co', 'tinyurl.com', 't.ly', 'rb.gy']);
    let report = '', lastHost = 'auditoria';

    const analyze = () => {
      const value = input.value.trim();
      if (!value) {
        result.textContent = 'Escribe una dirección web para analizar.';
        result.classList.add('error');
        return;
      }
      let addr;
      try {
        addr = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
      } catch (e) {
        result.textContent = 'Formato de URL no válido.';
        result.classList.add('error');
        return;
      }
      if (!['http:', 'https:'].includes(addr.protocol) || !addr.hostname) {
        result.textContent = 'Solo se analizan protocolos HTTP/HTTPS.';
        result.classList.add('error');
        return;
      }

      const host = addr.hostname.toLowerCase();
      lastHost = host;
      const signals = [];
      if (addr.protocol !== 'https:') signals.push('Protocolo HTTP sin cifrado TLS.');
      if (addr.username || addr.password) signals.push('Contiene credenciales (@) incrustadas antes del host real.');
      if (host.includes('xn--')) signals.push('Dominio Punycode (posible ataque homógrafo internacional).');
      if (lookalikeBrands.test(host)) signals.push('Patrón de suplantación visual de marca conocida (typosquatting).');
      if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith('[')) signals.push('Apunta a una dirección IP numérica en lugar de un dominio.');
      if (riskyTlds.has(host.split('.').pop())) signals.push('Extensión de dominio (TLD) asociada con alto índice de spam.');
      if (suspiciousTerms.test(`${host}${addr.pathname}`)) signals.push('Contiene palabras clave de ingeniería social o urgencia.');
      if (host.split('.').filter(Boolean).length > 4) signals.push('Exceso de subdominios encadenados.');
      if (shorteners.has(host)) signals.push('Acortador de enlaces que oculta el destino final.');
      if (addr.port && !['80', '443'].includes(addr.port)) signals.push(`Puerto no estándar (${addr.port}).`);
      if (['redirect', 'redirect_url', 'return', 'next', 'url', 'dest'].some((k) => addr.searchParams.has(k))) {
        signals.push('Parámetro de redirección abierta detectado.');
      }

      const ts = new Date().toLocaleString('es-PE');
      result.classList.remove('error');
      result.dataset.level = signals.length ? 'caution' : 'informational';
      report = signals.length
        ? `REPORTE PHISHGUARD (${ts})\nURL: ${addr.href}\nDominio: ${host}\nNivel: PRECAUCIÓN (${signals.length} alertas)\n\nIndicadores:\n${signals.map((s) => `• ${s}`).join('\n')}`
        : `REPORTE PHISHGUARD (${ts})\nURL: ${addr.href}\nDominio: ${host}\nNivel: SIN ALERTAS HEURÍSTICAS BÁSICAS\n\nNo se detectaron señales estructurales sospechosas.`;
      result.textContent = report;
      copyButton.disabled = false;
      downloadButton.disabled = false;
    };

    container.querySelector('#pg-check').addEventListener('click', analyze);
    container.querySelector('#pg-clear').addEventListener('click', () => {
      input.value = ''; report = '';
      result.textContent = 'Introduce una URL para inspeccionar sus indicadores técnicos.';
      result.removeAttribute('data-level'); result.classList.remove('error');
      copyButton.disabled = true; downloadButton.disabled = true;
    });
    copyButton.addEventListener('click', async () => {
      if (!report) return;
      await navigator.clipboard.writeText(report);
      window.OmniUI?.toast('Informe copiado al portapapeles.', 'success');
    });
    downloadButton.addEventListener('click', () => {
      if (!report) return;
      const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.download = `phishguard-${lastHost.replace(/[^a-z0-9.-]/gi, '_')}.txt`;
      a.href = url; a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') analyze(); });

    // Cryptographic Password Generator
    const lenSlider = container.querySelector('#pg-len');
    const lenLabel = container.querySelector('#pg-len-val');
    const passOut = container.querySelector('#pg-pass-out');
    const generatePassword = () => {
      const len = Number(lenSlider.value);
      lenLabel.textContent = String(len);
      const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*_-+=?';
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      passOut.value = Array.from(arr, (n) => charset[n % charset.length]).join('');
    };
    lenSlider.addEventListener('input', generatePassword);
    container.querySelector('#pg-gen-pass').addEventListener('click', generatePassword);
    container.querySelector('#pg-copy-pass').addEventListener('click', async () => {
      if (!passOut.value) return;
      await navigator.clipboard.writeText(passOut.value);
      window.OmniUI?.toast('Contraseña segura copiada.', 'success');
    });
    generatePassword();

    return () => {};
  }
};
