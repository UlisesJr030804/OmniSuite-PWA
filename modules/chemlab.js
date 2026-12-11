window.AppModules.chemlab = {
  init(container) {
    container.innerHTML = `
      <h2>🧪 ChemLab · Herramientas de química</h2>
      <p class="module-intro">Explora reacciones, balancea ecuaciones, calcula masas molares y estima rendimientos teóricos. Los cálculos son educativos; no son instrucciones para realizar experimentos.</p>
      <nav class="chem-tabs" aria-label="Herramientas de química">
        <button type="button" data-chem-tab="library" aria-pressed="true">Reacciones</button>
        <button type="button" data-chem-tab="balance" aria-pressed="false">Balanceador</button>
        <button type="button" data-chem-tab="molar" aria-pressed="false">Masa molar</button>
        <button type="button" data-chem-tab="stoich" aria-pressed="false">Estequiometría</button>
      </nav>

      <section id="cl-panel-library" class="chem-panel">
        <p id="cl-intro" class="module-intro"></p>
        <div class="chem-browser">
          <label for="cl-search">Buscar reacción o fórmula</label>
          <input id="cl-search" type="search" placeholder="Ej.: agua, NaCl, combustión" autocomplete="off">
          <label for="cl-category">Familia</label>
          <select id="cl-category">
            <option value="all">Todas las familias</option>
            <option value="synthesis">Síntesis</option>
            <option value="decomposition">Descomposición</option>
            <option value="combustion">Combustión</option>
            <option value="acid-base">Ácido-base</option>
            <option value="precipitation">Precipitación</option>
            <option value="redox">Oxidación-reducción</option>
            <option value="organic">Química orgánica</option>
          </select>
          <label for="cl-reaction">Reacción</label>
          <select id="cl-reaction" size="7" aria-describedby="cl-count"></select>
        </div>
        <p id="cl-count" class="chem-count" role="status"></p>
        <article id="cl-output" class="chem-output" aria-live="polite"></article>
        <p class="chem-disclaimer">Las ecuaciones son modelos simplificados. Las condiciones reales pueden cambiar los productos; esta biblioteca no es una lista completa de reacciones.</p>
      </section>

      <section id="cl-panel-balance" class="chem-panel hidden">
        <h3>Balanceador de ecuaciones</h3>
        <p>Escribe fórmulas válidas y separa sustancias con <code> + </code>. Usa <code>→</code> o <code>-&gt;</code> entre lados. Admite grupos, hidratos, estados y cargas. Ejemplos: <code>Ca(OH)2</code>, <code>CuSO4·5H2O</code>, <code>Fe^3+</code>.</p>
        <label for="cl-equation">Ecuación química</label>
        <textarea id="cl-equation" rows="2" spellcheck="false">H2 + O2 -&gt; H2O</textarea>
        <button id="cl-balance" type="button">Balancear y verificar</button>
        <div id="cl-balance-result" class="chem-output status-message" role="status" aria-live="polite">Ingresa una ecuación para calcular los coeficientes enteros mínimos.</div>
      </section>

      <section id="cl-panel-molar" class="chem-panel hidden">
        <h3>Calculadora de masa molar</h3>
        <p>Calcula la masa molar a partir de la fórmula química, incluyendo grupos y fórmulas de hidratos. Las masas atómicas son valores educativos aproximados.</p>
        <label for="cl-formula">Fórmula química</label>
        <input id="cl-formula" type="text" value="Ca(OH)2" spellcheck="false" autocomplete="off">
        <button id="cl-molar" type="button">Calcular masa molar</button>
        <div id="cl-molar-result" class="chem-output status-message" role="status" aria-live="polite">Introduce una fórmula para ver su composición y masa molar.</div>
      </section>

      <section id="cl-panel-stoich" class="chem-panel hidden">
        <h3>Estequiometría y rendimiento teórico</h3>
        <p>Balancea la ecuación, introduce la cantidad medida de cada reactivo y selecciona el producto. Si introduces gramos, se convierten a moles mediante la masa molar.</p>
        <label for="cl-stoich-equation">Ecuación química</label>
        <textarea id="cl-stoich-equation" rows="2" spellcheck="false">N2 + H2 -&gt; NH3</textarea>
        <button id="cl-stoich-prepare" type="button">Balancear y preparar cálculo</button>
        <div id="cl-stoich-equation-result" class="chem-output status-message" role="status" aria-live="polite">Primero balancea la ecuación.</div>
        <div id="cl-stoich-form" class="hidden">
          <h4>Cantidades de reactivos</h4>
          <div id="cl-reactants"></div>
          <label for="cl-product">Producto a calcular</label>
          <select id="cl-product"></select>
          <label for="cl-actual-yield">Rendimiento real obtenido en gramos (opcional, para calcular % de rendimiento)</label>
          <input id="cl-actual-yield" type="number" min="0" step="any" placeholder="Ej.: 14.5">
          <button id="cl-stoich-calculate" type="button">Calcular reactivo limitante y rendimiento</button>
          <div id="cl-stoich-result" class="chem-output status-message" role="status" aria-live="polite"></div>
        </div>
        <p class="chem-disclaimer">El rendimiento calculado es teórico y asume conversión completa, reactivos puros y ausencia de reacciones secundarias.</p>
      </section>
      <div class="chem-output" style="text-align:left;margin-top:1.25rem;"><strong>📜 Últimos cálculos guardados en este dispositivo:</strong><ul id="cl-history-list" style="margin:.5rem 0 0;padding-left:1.2rem;color:var(--muted);font-size:.88rem;"></ul></div>
    `;

    const elementSymbols = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
    const atomicMasses = [
      1.008, 4.0026, 6.94, 9.0122, 10.81, 12.011, 14.007, 15.999, 18.9984, 20.1797,
      22.9898, 24.305, 26.9815, 28.085, 30.9738, 32.06, 35.45, 39.948, 39.0983, 40.078,
      44.9559, 47.867, 50.9415, 51.9961, 54.938, 55.845, 58.9332, 58.6934, 63.546, 65.38,
      69.723, 72.630, 74.9216, 78.971, 79.904, 83.798, 85.4678, 87.62, 88.9058, 91.224,
      92.9064, 95.95, 98, 101.07, 102.9055, 106.42, 107.8682, 112.414, 114.818, 118.71,
      121.76, 127.60, 126.9045, 131.293, 132.9055, 137.327, 138.9055, 140.116, 140.9077, 144.242,
      145, 150.36, 151.964, 157.25, 158.9254, 162.5, 164.9303, 167.259, 168.9342, 173.045,
      174.9668, 178.49, 180.9479, 183.84, 186.207, 190.23, 192.217, 195.084, 196.9666, 200.592,
      204.38, 207.2, 208.9804, 209, 210, 222, 223, 226, 227, 232.0377,
      231.0359, 238.0289, 237, 244, 243, 247, 247, 251, 252, 257,
      258, 259, 266, 267, 268, 269, 270, 277, 278, 281,
      282, 285, 286, 289, 290, 293, 294, 294
    ];
    if (elementSymbols.length !== atomicMasses.length) {
      throw new Error('La tabla de masas atómicas está incompleta.');
    }
    const atomicMassBySymbol = new Map(elementSymbols.map((symbol, index) => [symbol, atomicMasses[index]]));
    const subscriptDigits = '₀₁₂₃₄₅₆₇₈₉';
    const normalizeDigits = (value) => value.replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (digit) => String(subscriptDigits.indexOf(digit)));

    const parseFormula = (source) => {
      if (typeof source !== 'string' || !source.trim()) throw new Error('Escribe una fórmula química.');
      let text = normalizeDigits(source.trim()).replace(/[⁺]/g, '+').replace(/[⁻]/g, '-').replace(/\s/g, '');
      text = text.replace(/\((aq|s|l|g)\)$/i, '');
      let charge = 0;
      const explicitCharge = text.match(/\^(\d*)([+-])$/);
      if (explicitCharge) {
        charge = (explicitCharge[2] === '+' ? 1 : -1) * Number(explicitCharge[1] || 1);
        text = text.slice(0, explicitCharge.index);
      } else if (/[+-]$/.test(text)) {
        charge = text.endsWith('+') ? 1 : -1;
        text = text.slice(0, -1);
      }
      if (!text || text.length > 100) throw new Error('La fórmula está vacía o es demasiado larga.');

      const total = new Map();
      const segments = text.split(/[.·]/);
      if (segments.some((segment) => !segment)) throw new Error('Revisa el punto de separación del hidrato.');

      const readMultiplier = (segment, state) => {
        const start = state.index;
        while (/\d/.test(segment[state.index] || '')) state.index++;
        if (start === state.index) return 1;
        const value = Number(segment.slice(start, state.index));
        if (!Number.isSafeInteger(value) || value < 1 || value > 1000000) {
          throw new Error('Los subíndices deben ser enteros positivos razonables.');
        }
        return value;
      };

      const parseSegment = (segment, allowLeadingMultiplier) => {
        const state = { index: 0 };
        const leadingMultiplier = readMultiplier(segment, state);
        if (leadingMultiplier > 1 && !allowLeadingMultiplier) {
          throw new Error('No escribas un coeficiente al inicio de la fórmula; úsalo solo en los hidratos después de «·».');
        }
        if (state.index === segment.length) throw new Error('Falta una fórmula después del multiplicador.');

        const parseGroup = (closing, depth) => {
          if (depth > 20) throw new Error('La fórmula tiene demasiados grupos anidados.');
          const counts = new Map();
          let found = false;
          while (state.index < segment.length) {
            const char = segment[state.index];
            if (char === ')' || char === ']') {
              if (!closing || char !== closing) throw new Error('Hay paréntesis o corchetes sin pareja.');
              state.index++;
              return counts;
            }
            if (char === '(' || char === '[') {
              found = true;
              state.index++;
              const inner = parseGroup(char === '(' ? ')' : ']', depth + 1);
              const multiplier = readMultiplier(segment, state);
              inner.forEach((count, symbol) => counts.set(symbol, (counts.get(symbol) || 0) + count * multiplier));
              continue;
            }
            if (/[A-Z]/.test(char)) {
              found = true;
              const start = state.index++;
              while (/[a-z]/.test(segment[state.index] || '')) state.index++;
              const symbol = segment.slice(start, state.index);
              if (!atomicMassBySymbol.has(symbol)) throw new Error(`El símbolo químico «${symbol}» no pertenece a la tabla periódica.`);
              const multiplier = readMultiplier(segment, state);
              counts.set(symbol, (counts.get(symbol) || 0) + multiplier);
              continue;
            }
            throw new Error(`Carácter «${char}» no válido en la fórmula.`);
          }
          if (closing) throw new Error('Hay un grupo sin paréntesis o corchete de cierre.');
          if (!found) throw new Error('La fórmula no contiene elementos químicos.');
          return counts;
        };

        const counts = parseGroup('', 0);
        if (state.index !== segment.length) throw new Error('No se pudo interpretar la fórmula completa.');
        counts.forEach((count, symbol) => total.set(symbol, (total.get(symbol) || 0) + count * leadingMultiplier));
      };

      segments.forEach((segment, index) => parseSegment(segment, index > 0));
      if (!total.size) throw new Error('La fórmula no contiene elementos químicos.');
      return { formula: source.trim(), atoms: total, charge };
    };

    const molarMass = (formula) => {
      const parsed = typeof formula === 'string' ? parseFormula(formula) : formula;
      let mass = 0;
      parsed.atoms.forEach((count, symbol) => {
        mass += count * atomicMassBySymbol.get(symbol);
      });
      mass -= parsed.charge * 0.000548579909;
      if (!Number.isFinite(mass) || mass <= 0) throw new Error('No se pudo calcular la masa molar.');
      return mass;
    };

    const parseEquation = (source) => {
      if (source.length > 1000) throw new Error('La ecuación es demasiado larga.');
      const arrows = [...source.matchAll(/->|→|=>|=/g)];
      if (arrows.length !== 1) throw new Error('La ecuación debe tener exactamente una flecha entre reactivos y productos.');
      const arrow = arrows[0];
      const left = source.slice(0, arrow.index).trim();
      const right = source.slice(arrow.index + arrow[0].length).trim();
      const splitSide = (side, label) => {
        if (!side) throw new Error(`Faltan ${label}.`);
        const terms = side.split(/\s+\+\s+/);
        if (terms.some((term) => !term.trim())) throw new Error(`Revisa los separadores « + » de ${label}.`);
        if (terms.length > 12) throw new Error('Usa un máximo de 12 sustancias por lado.');
        return terms.map((term) => {
          const normalized = term.trim();
          const coefficient = normalized.match(/^(\d+)\s*(?=[A-Z[(])(.+)$/);
          const formula = coefficient ? coefficient[2] : normalized;
          if (coefficient && Number(coefficient[1]) < 1) throw new Error('Los coeficientes deben ser positivos.');
          return parseFormula(formula);
        });
      };
      return {
        reactants: splitSide(left, 'los reactivos'),
        products: splitSide(right, 'los productos')
      };
    };

    const absBigInt = (value) => value < 0n ? -value : value;
    const gcd = (first, second) => {
      let a = absBigInt(first);
      let b = absBigInt(second);
      while (b) [a, b] = [b, a % b];
      return a || 1n;
    };
    const fraction = (numerator, denominator = 1n) => {
      if (denominator === 0n) throw new Error('No se pudo resolver el sistema de balance.');
      let n = numerator;
      let d = denominator;
      if (d < 0n) { n = -n; d = -d; }
      const divisor = gcd(n, d);
      return { n: n / divisor, d: d / divisor };
    };
    const addFraction = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
    const multiplyFraction = (a, b) => fraction(a.n * b.n, a.d * b.d);
    const divideFraction = (a, b) => fraction(a.n * b.d, a.d * b.n);
    const negateFraction = (a) => ({ n: -a.n, d: a.d });

    const solveCoefficients = (equation) => {
      const species = [...equation.reactants, ...equation.products];
      const elements = [...new Set(species.flatMap((item) => [...item.atoms.keys()]))].sort();
      const hasCharge = species.some((item) => item.charge !== 0);
      const rows = [...elements.map((element) => species.map((item, index) => {
        const count = BigInt(item.atoms.get(element) || 0);
        return fraction(index < equation.reactants.length ? count : -count);
      }))];
      if (hasCharge) {
        rows.push(species.map((item, index) => {
          const charge = BigInt(item.charge);
          return fraction(index < equation.reactants.length ? charge : -charge);
        }));
      }
      const columns = species.length;
      let pivotRow = 0;
      const pivots = [];
      for (let column = 0; column < columns && pivotRow < rows.length; column++) {
        let selected = pivotRow;
        while (selected < rows.length && rows[selected][column].n === 0n) selected++;
        if (selected === rows.length) continue;
        [rows[pivotRow], rows[selected]] = [rows[selected], rows[pivotRow]];
        const pivot = rows[pivotRow][column];
        rows[pivotRow] = rows[pivotRow].map((value) => divideFraction(value, pivot));
        for (let row = 0; row < rows.length; row++) {
          if (row === pivotRow || rows[row][column].n === 0n) continue;
          const factor = rows[row][column];
          rows[row] = rows[row].map((value, index) => addFraction(value, negateFraction(multiplyFraction(factor, rows[pivotRow][index]))));
        }
        pivots.push({ row: pivotRow, column });
        pivotRow++;
      }

      const pivotColumns = new Set(pivots.map((pivot) => pivot.column));
      const freeColumns = Array.from({ length: columns }, (_, index) => index).filter((index) => !pivotColumns.has(index));
      if (!freeColumns.length) throw new Error('La ecuación no admite una solución no nula. Revisa las fórmulas.');
      if (freeColumns.length > 4) throw new Error('Esta ecuación tiene demasiadas soluciones independientes. Simplifica las especies o revisa los productos.');

      let best = null;
      const weights = new Array(freeColumns.length).fill(1);
      const testCombination = () => {
        const vector = Array.from({ length: columns }, () => fraction(0n));
        freeColumns.forEach((column, index) => { vector[column] = fraction(BigInt(weights[index])); });
        pivots.forEach(({ row, column }) => {
          let value = fraction(0n);
          freeColumns.forEach((freeColumn, index) => {
            value = addFraction(value, multiplyFraction(rows[row][freeColumn], fraction(BigInt(weights[index]))));
          });
          vector[column] = negateFraction(value);
        });

        const allPositive = vector.every((value) => value.n > 0n);
        const allNegative = vector.every((value) => value.n < 0n);
        if (!allPositive && !allNegative) return;
        const sign = allNegative ? -1n : 1n;
        let commonDenominator = 1n;
        vector.forEach((value) => {
          commonDenominator = commonDenominator / gcd(commonDenominator, value.d) * value.d;
        });
        let integers = vector.map((value) => sign * value.n * (commonDenominator / value.d));
        const commonFactor = integers.reduce((value, next) => gcd(value, next));
        integers = integers.map((value) => value / commonFactor);
        const sum = integers.reduce((value, next) => value + next, 0n);
        if (!best || sum < best.sum) best = { coefficients: integers, sum };
      };
      const searchWeights = (index) => {
        if (index === weights.length) {
          testCombination();
          return;
        }
        for (let value = 1; value <= 8; value++) {
          weights[index] = value;
          searchWeights(index + 1);
        }
      };
      searchWeights(0);
      if (!best) throw new Error('No se encontró una solución con coeficientes positivos. Verifica las fórmulas y los productos.');
      return { coefficients: best.coefficients, unique: freeColumns.length === 1, elements, hasCharge };
    };

    const balanceEquation = (source) => {
      const equation = parseEquation(source);
      const solution = solveCoefficients(equation);
      equation.reactants = equation.reactants.map((item, index) => ({
        ...item,
        coefficient: solution.coefficients[index]
      }));
      equation.products = equation.products.map((item, index) => ({
        ...item,
        coefficient: solution.coefficients[equation.reactants.length + index]
      }));
      equation.elements = solution.elements;
      equation.hasCharge = solution.hasCharge;
      equation.unique = solution.unique;
      return equation;
    };

    const formatEquation = (equation) => {
      const formatSide = (species) => species.map((item) =>
        `${item.coefficient === 1n ? '' : `${item.coefficient} `}${item.formula}`
      ).join(' + ');
      return `${formatSide(equation.reactants)} → ${formatSide(equation.products)}`;
    };

    const getBalanceSummary = (equation) => {
      const totals = equation.elements.map((element) => {
        const left = equation.reactants.reduce((sum, item) =>
          sum + item.coefficient * BigInt(item.atoms.get(element) || 0), 0n);
        const right = equation.products.reduce((sum, item) =>
          sum + item.coefficient * BigInt(item.atoms.get(element) || 0), 0n);
        if (left !== right) throw new Error(`La verificación de conservación falló para ${element}.`);
        return `${element}: ${left} = ${right}`;
      });
      if (equation.hasCharge) {
        const left = equation.reactants.reduce((sum, item) =>
          sum + item.coefficient * BigInt(item.charge), 0n);
        const right = equation.products.reduce((sum, item) =>
          sum + item.coefficient * BigInt(item.charge), 0n);
        if (left !== right) throw new Error('La verificación de conservación de carga falló.');
        totals.push(`carga: ${left} = ${right}`);
      }
      return totals.join(' · ');
    };

    const showError = (element, error) => {
      element.classList.add('error');
      element.textContent = error instanceof Error ? error.message : 'No se pudo completar el cálculo.';
    };
    const formatNumber = (value) => new Intl.NumberFormat('es-PE', {
      maximumSignificantDigits: 6
    }).format(value);

    const reactions = [
      { id: 'water', name: 'Formación de agua', equation: '2 H₂ + O₂ → 2 H₂O', category: 'synthesis', type: 'Síntesis', summary: 'Dos sustancias simples forman agua; una ecuación clásica para practicar conservación de átomos.' },
      { id: 'ammonia', name: 'Síntesis de amoníaco', equation: 'N₂ + 3 H₂ → 2 NH₃', category: 'synthesis', type: 'Síntesis', summary: 'El nitrógeno y el hidrógeno se combinan para formar amoníaco.' },
      { id: 'salt', name: 'Formación de cloruro de sodio', equation: '2 Na + Cl₂ → 2 NaCl', category: 'synthesis', type: 'Síntesis iónica', summary: 'Representa la formación del compuesto iónico cloruro de sodio.' },
      { id: 'magnesium-oxide', name: 'Formación de óxido de magnesio', equation: '2 Mg + O₂ → 2 MgO', category: 'synthesis', type: 'Síntesis / oxidación', summary: 'El magnesio y el oxígeno forman óxido de magnesio.' },
      { id: 'sulfur-trioxide', name: 'Formación de trióxido de azufre', equation: '2 SO₂ + O₂ → 2 SO₃', category: 'synthesis', type: 'Síntesis', summary: 'Un óxido de azufre se combina con oxígeno para formar otro óxido.' },
      { id: 'iron-sulfide', name: 'Formación de sulfuro de hierro', equation: 'Fe + S → FeS', category: 'synthesis', type: 'Síntesis', summary: 'Dos elementos se representan formando sulfuro de hierro.' },
      { id: 'calcium-hydroxide', name: 'Formación de hidróxido de calcio', equation: 'CaO + H₂O → Ca(OH)₂', category: 'synthesis', type: 'Síntesis', summary: 'Un óxido metálico y agua forman un hidróxido.' },
      { id: 'calcium-carbonate', name: 'Formación de carbonato de calcio', equation: 'CaO + CO₂ → CaCO₃', category: 'synthesis', type: 'Síntesis', summary: 'El óxido de calcio y el dióxido de carbono forman carbonato de calcio.' },
      { id: 'hydrogen-chloride', name: 'Formación de cloruro de hidrógeno', equation: 'H₂ + Cl₂ → 2 HCl', category: 'synthesis', type: 'Síntesis', summary: 'La ecuación muestra la proporción de formación del cloruro de hidrógeno.' },
      { id: 'peroxide', name: 'Descomposición del peróxido de hidrógeno', equation: '2 H₂O₂ → 2 H₂O + O₂', category: 'decomposition', type: 'Descomposición', summary: 'Un compuesto se separa en agua y oxígeno en esta ecuación modelo.' },
      { id: 'limestone', name: 'Descomposición del carbonato de calcio', equation: 'CaCO₃ → CaO + CO₂', category: 'decomposition', type: 'Descomposición térmica', summary: 'El carbonato de calcio se representa formando óxido de calcio y dióxido de carbono.' },
      { id: 'potassium-chlorate', name: 'Descomposición del clorato de potasio', equation: '2 KClO₃ → 2 KCl + 3 O₂', category: 'decomposition', type: 'Descomposición', summary: 'Ejemplo de compuesto que se representa dando una sal y oxígeno.' },
      { id: 'bicarbonate', name: 'Descomposición del bicarbonato de sodio', equation: '2 NaHCO₃ → Na₂CO₃ + CO₂ + H₂O', category: 'decomposition', type: 'Descomposición', summary: 'La ecuación forma carbonato de sodio, dióxido de carbono y agua.' },
      { id: 'carbonic-acid', name: 'Descomposición del ácido carbónico', equation: 'H₂CO₃ → H₂O + CO₂', category: 'decomposition', type: 'Descomposición', summary: 'Representa la relación entre ácido carbónico, agua y dióxido de carbono.' },
      { id: 'ammonium-carbonate', name: 'Descomposición del carbonato de amonio', equation: '(NH₄)₂CO₃ → 2 NH₃ + CO₂ + H₂O', category: 'decomposition', type: 'Descomposición', summary: 'Un compuesto se representa formando amoníaco, dióxido de carbono y agua.' },
      { id: 'methane-combustion', name: 'Combustión completa del metano', equation: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O', category: 'combustion', type: 'Combustión completa', summary: 'Un hidrocarburo reacciona con oxígeno y forma dióxido de carbono y agua.' },
      { id: 'propane-combustion', name: 'Combustión completa del propano', equation: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', category: 'combustion', type: 'Combustión completa', summary: 'Ejemplo de balanceo de un hidrocarburo con tres átomos de carbono.' },
      { id: 'ethanol-combustion', name: 'Combustión completa del etanol', equation: 'C₂H₅OH + 3 O₂ → 2 CO₂ + 3 H₂O', category: 'combustion', type: 'Combustión completa', summary: 'La ecuación muestra los productos de combustión completa del etanol.' },
      { id: 'glucose-combustion', name: 'Oxidación completa de la glucosa', equation: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O', category: 'combustion', type: 'Oxidación completa', summary: 'Una ecuación global usada para ilustrar la oxidación de la glucosa.' },
      { id: 'butane-combustion', name: 'Combustión completa del butano', equation: '2 C₄H₁₀ + 13 O₂ → 8 CO₂ + 10 H₂O', category: 'combustion', type: 'Combustión completa', summary: 'Ejemplo de balanceo con coeficientes enteros para un hidrocarburo.' },
      { id: 'hcl-neutralization', name: 'Neutralización de ácido clorhídrico', equation: 'HCl + NaOH → NaCl + H₂O', category: 'acid-base', type: 'Ácido-base / neutralización', summary: 'Un ácido y una base forman una sal y agua en este modelo.' },
      { id: 'sulfuric-neutralization', name: 'Neutralización de ácido sulfúrico', equation: 'H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O', category: 'acid-base', type: 'Ácido-base / neutralización', summary: 'La ecuación muestra la proporción necesaria para neutralización completa.' },
      { id: 'nitric-neutralization', name: 'Neutralización de ácido nítrico', equation: 'HNO₃ + KOH → KNO₃ + H₂O', category: 'acid-base', type: 'Ácido-base / neutralización', summary: 'El ácido nítrico y el hidróxido de potasio forman una sal y agua.' },
      { id: 'acetic-neutralization', name: 'Neutralización de ácido acético', equation: 'CH₃COOH + NaOH → CH₃COONa + H₂O', category: 'acid-base', type: 'Ácido-base / neutralización', summary: 'Ejemplo de neutralización con un ácido orgánico débil.' },
      { id: 'phosphoric-neutralization', name: 'Neutralización completa de ácido fosfórico', equation: 'H₃PO₄ + 3 NaOH → Na₃PO₄ + 3 H₂O', category: 'acid-base', type: 'Ácido-base / neutralización completa', summary: 'Se representa la neutralización de los tres hidrógenos ácidos.' },
      { id: 'silver-chloride', name: 'Precipitación de cloruro de plata', equation: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃', category: 'precipitation', type: 'Doble desplazamiento / precipitación', summary: 'La ecuación iónica neta forma cloruro de plata, representado como precipitado.' },
      { id: 'barium-sulfate', name: 'Precipitación de sulfato de bario', equation: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2 NaCl', category: 'precipitation', type: 'Doble desplazamiento / precipitación', summary: 'Dos soluciones iónicas se representan formando sulfato de bario insoluble.' },
      { id: 'calcium-carbonate-precipitation', name: 'Precipitación de carbonato de calcio', equation: 'CaCl₂ + Na₂CO₃ → CaCO₃↓ + 2 NaCl', category: 'precipitation', type: 'Doble desplazamiento / precipitación', summary: 'Se forma carbonato de calcio insoluble a partir de dos sales.' },
      { id: 'copper-hydroxide', name: 'Precipitación de hidróxido de cobre(II)', equation: 'CuSO₄ + 2 NaOH → Cu(OH)₂↓ + Na₂SO₄', category: 'precipitation', type: 'Doble desplazamiento / precipitación', summary: 'La ecuación muestra la formación de un hidróxido insoluble.' },
      { id: 'iron-hydroxide', name: 'Precipitación de hidróxido de hierro(III)', equation: 'FeCl₃ + 3 NaOH → Fe(OH)₃↓ + 3 NaCl', category: 'precipitation', type: 'Doble desplazamiento / precipitación', summary: 'Se representa la formación de hidróxido de hierro(III) insoluble.' },
      { id: 'zinc-copper', name: 'Desplazamiento entre zinc y cobre', equation: 'Zn + CuSO₄ → ZnSO₄ + Cu', category: 'redox', type: 'Desplazamiento simple / redox', summary: 'El zinc desplaza al cobre en la ecuación iónica simplificada.' },
      { id: 'iron-oxide-reduction', name: 'Reducción de óxido de hierro(III) con monóxido de carbono', equation: 'Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂', category: 'redox', type: 'Oxidación-reducción', summary: 'El monóxido de carbono se oxida mientras el óxido de hierro se reduce.' },
      { id: 'copper-oxide-reduction', name: 'Reducción de óxido de cobre(II) con carbono', equation: '2 CuO + C → 2 Cu + CO₂', category: 'redox', type: 'Oxidación-reducción', summary: 'Una ecuación modelo para reconocer transferencia de oxígeno.' },
      { id: 'iron-chloride-oxidation', name: 'Oxidación de hierro(II) a hierro(III)', equation: '2 FeCl₂ + Cl₂ → 2 FeCl₃', category: 'redox', type: 'Oxidación-reducción', summary: 'El cloro se reduce y el hierro pasa de estado de oxidación +2 a +3.' },
      { id: 'copper-silver', name: 'Desplazamiento de plata por cobre', equation: 'Cu + 2 AgNO₃ → Cu(NO₃)₂ + 2 Ag', category: 'redox', type: 'Desplazamiento simple / redox', summary: 'El cobre se oxida y los iones de plata se reducen en esta ecuación.' },
      { id: 'ethylene-hydrogenation', name: 'Hidrogenación del eteno', equation: 'C₂H₄ + H₂ → C₂H₆', category: 'organic', type: 'Adición / hidrogenación', summary: 'La adición de hidrógeno transforma un alqueno en un alcano.' },
      { id: 'ethylene-hydration', name: 'Hidratación del eteno', equation: 'C₂H₄ + H₂O → C₂H₅OH', category: 'organic', type: 'Adición / hidratación', summary: 'Una molécula de agua se incorpora al doble enlace del eteno.' },
      { id: 'esterification', name: 'Esterificación de ácido acético y etanol', equation: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O', category: 'organic', type: 'Esterificación', summary: 'Un ácido carboxílico y un alcohol forman un éster y agua; la flecha doble indica equilibrio.' },
      { id: 'ester-hydrolysis', name: 'Hidrólisis básica de un éster', equation: 'CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH', category: 'organic', type: 'Hidrólisis / saponificación', summary: 'La hidrólisis básica del acetato de etilo forma acetato de sodio y etanol.' },
      { id: 'glucose-fermentation', name: 'Fermentación alcohólica de la glucosa', equation: 'C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂', category: 'organic', type: 'Fermentación', summary: 'Ecuación global simplificada de la transformación de glucosa en etanol y dióxido de carbono.' },
      { id: 'ethylene-polymerization', name: 'Polimerización del eteno', equation: 'n C₂H₄ → (C₂H₄)ₙ', category: 'organic', type: 'Polimerización por adición', summary: 'Muchas unidades de eteno se representan formando polietileno; n indica un número grande de unidades.' }
    ];

    const categoryNames = {
      synthesis: 'Síntesis',
      decomposition: 'Descomposición',
      combustion: 'Combustión',
      'acid-base': 'Ácido-base',
      precipitation: 'Precipitación',
      redox: 'Oxidación-reducción',
      organic: 'Química orgánica'
    };

    const tabs = [...container.querySelectorAll('[data-chem-tab]')];
    tabs.forEach((tab) => tab.addEventListener('click', () => {
      tabs.forEach((item) => {
        const active = item === tab;
        item.setAttribute('aria-pressed', String(active));
        container.querySelector(`#cl-panel-${item.dataset.chemTab}`).classList.toggle('hidden', !active);
      });
    }));

    const clIntro = container.querySelector('#cl-intro');
    clIntro.textContent =
      `Explora ${reactions.length} ecuaciones balanceadas, filtra por familia y busca por nombre o fórmula.`;
    const search = container.querySelector('#cl-search');
    const category = container.querySelector('#cl-category');
    const selector = container.querySelector('#cl-reaction');
    const count = container.querySelector('#cl-count');
    const output = container.querySelector('#cl-output');
    const normalizeSearch = (value) => normalizeDigits(value)
      .toLocaleLowerCase('es')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const showReaction = (reaction) => {
      output.replaceChildren();
      if (!reaction) {
        const empty = document.createElement('p');
        empty.textContent = 'No hay reacciones que coincidan. Prueba otra búsqueda o familia.';
        output.append(empty);
        return;
      }
      const family = document.createElement('p');
      family.className = 'chem-family';
      family.textContent = `${categoryNames[reaction.category]} · ${reaction.type}`;
      const title = document.createElement('h3');
      title.textContent = reaction.name;
      const equation = document.createElement('p');
      equation.className = 'chem-equation';
      equation.setAttribute('aria-label', `Ecuación balanceada: ${reaction.equation}`);
      equation.textContent = reaction.equation;
      const summary = document.createElement('p');
      summary.textContent = reaction.summary;
      output.append(family, title, equation, summary);
    };

    const updateList = () => {
      const query = normalizeSearch(search.value.trim());
      const selectedCategory = category.value;
      const matches = reactions.filter((reaction) => {
        const inCategory = selectedCategory === 'all' || reaction.category === selectedCategory;
        const searchableText = normalizeSearch(`${reaction.name} ${reaction.equation} ${reaction.type} ${reaction.summary}`);
        return inCategory && searchableText.includes(query);
      });
      selector.replaceChildren();
      matches.forEach((reaction) => {
        const option = document.createElement('option');
        option.value = reaction.id;
        option.textContent = reaction.name;
        selector.append(option);
      });
      count.textContent = `${matches.length} ${matches.length === 1 ? 'reacción encontrada' : 'reacciones encontradas'} de ${reactions.length}.`;
      showReaction(matches[0]);
    };

    search.addEventListener('input', updateList);
    category.addEventListener('change', updateList);
    selector.addEventListener('change', () => {
      showReaction(reactions.find((reaction) => reaction.id === selector.value));
    });
    updateList();

    const chemHistoryKey = 'omnisuite.chemlab.history';
    const renderChemHistory = () => {
      const ul = container.querySelector('#cl-history-list');
      if (!ul) return;
      try {
        const list = JSON.parse(localStorage.getItem(chemHistoryKey) || '[]');
        ul.replaceChildren();
        if (!list.length) {
          const li = document.createElement('li');
          li.textContent = 'Aún no hay cálculos registrados.';
          ul.append(li);
          return;
        }
        list.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = `[${item.date}] ${item.entry}`;
          ul.append(li);
        });
      } catch (e) {}
    };
    const saveChemHistory = (entry) => {
      try {
        const list = JSON.parse(localStorage.getItem(chemHistoryKey) || '[]');
        list.unshift({ entry, date: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) });
        localStorage.setItem(chemHistoryKey, JSON.stringify(list.slice(0, 8))); renderChemHistory();
      } catch (e) {}
    };
    const balanceOutput = container.querySelector('#cl-balance-result');
    container.querySelector('#cl-balance').addEventListener('click', () => {
      try {
        const equation = balanceEquation(container.querySelector('#cl-equation').value);
        balanceOutput.classList.remove('error');
        balanceOutput.replaceChildren();
        const balanced = document.createElement('p');
        balanced.className = 'chem-equation';
        balanced.textContent = formatEquation(equation);
        const verification = document.createElement('p');
        verification.textContent = `Verificación de conservación: ${getBalanceSummary(equation)}.`;
        const note = document.createElement('p');
        note.textContent = equation.unique
          ? 'Se encontraron los coeficientes enteros positivos mínimos. El balance conserva átomos y carga, pero no predice por sí solo si la reacción ocurre.'
          : 'Se encontró una solución positiva. Puede haber varias soluciones para las especies indicadas; verifica que esta proporción represente la reacción esperada.';
        balanceOutput.append(balanced, verification, note);
        saveChemHistory(`Balanceo: ${formatEquation(equation)}`);
      } catch (error) {
        showError(balanceOutput, error);
      }
    });

    const molarOutput = container.querySelector('#cl-molar-result');
    container.querySelector('#cl-molar').addEventListener('click', () => {
      try {
        const formula = parseFormula(container.querySelector('#cl-formula').value);
        const mass = molarMass(formula);
        molarOutput.classList.remove('error');
        molarOutput.replaceChildren();
        const total = document.createElement('p');
        total.className = 'chem-equation';
        total.textContent = `${formatNumber(mass)} g/mol`;
        const title = document.createElement('p');
        title.textContent = `Masa molar de ${formula.formula}`;
        const precision = document.createElement('p');
        precision.className = 'chem-family';
        precision.textContent = 'Masas atómicas relativas aproximadas; para iones se considera la masa de los electrones ganados o perdidos.';
        const list = document.createElement('ul');
        formula.atoms.forEach((atoms, symbol) => {
          const item = document.createElement('li');
          const contribution = atoms * atomicMassBySymbol.get(symbol);
          item.textContent = `${symbol}: ${atoms} × ${atomicMassBySymbol.get(symbol)} = ${formatNumber(contribution)} g/mol (${formatNumber(contribution / mass * 100)}%)`;
          list.append(item);
        });
        molarOutput.append(total, title, precision, list);
        saveChemHistory(`Masa molar (${formula.formula}): ${formatNumber(mass)} g/mol`);
      } catch (error) {
        showError(molarOutput, error);
      }
    });

    let preparedEquation = null;
    const stoichForm = container.querySelector('#cl-stoich-form');
    const stoichEquationOutput = container.querySelector('#cl-stoich-equation-result');
    const stoichResult = container.querySelector('#cl-stoich-result');
    const reactantsContainer = container.querySelector('#cl-reactants');
    const productSelect = container.querySelector('#cl-product');

    container.querySelector('#cl-stoich-prepare').addEventListener('click', () => {
      try {
        preparedEquation = balanceEquation(container.querySelector('#cl-stoich-equation').value);
        reactantsContainer.replaceChildren();
        productSelect.replaceChildren();
        preparedEquation.reactants.forEach((reactant, index) => {
          const row = document.createElement('div');
          row.className = 'stoich-row';
          const name = document.createElement('label');
          name.htmlFor = `cl-reactant-${index}`;
          name.textContent = `${reactant.formula} (coeficiente ${reactant.coefficient})`;
          const amount = document.createElement('input');
          amount.id = `cl-reactant-${index}`;
          amount.type = 'number';
          amount.min = '0';
          amount.step = 'any';
          amount.placeholder = 'Cantidad medida';
          amount.dataset.reactantIndex = String(index);
          const unit = document.createElement('select');
          unit.setAttribute('aria-label', `Unidad para ${reactant.formula}`);
          unit.innerHTML = '<option value="mol">mol</option><option value="g">g</option>';
          row.append(name, amount, unit);
          reactantsContainer.append(row);
        });
        preparedEquation.products.forEach((product, index) => {
          const option = document.createElement('option');
          option.value = String(index);
          option.textContent = product.formula;
          productSelect.append(option);
        });
        stoichEquationOutput.classList.remove('error');
        stoichEquationOutput.textContent = `Ecuación balanceada: ${formatEquation(preparedEquation)}. Conservación: ${getBalanceSummary(preparedEquation)}.`;
        stoichResult.textContent = 'Ingresa una cantidad para cada reactivo y elige sus unidades.';
        stoichForm.classList.remove('hidden');
      } catch (error) {
        preparedEquation = null;
        stoichForm.classList.add('hidden');
        showError(stoichEquationOutput, error);
      }
    });

    container.querySelector('#cl-stoich-calculate').addEventListener('click', () => {
      try {
        if (!preparedEquation) throw new Error('Primero prepara y balancea la ecuación.');
        const quantities = preparedEquation.reactants.map((reactant, index) => {
          const row = reactantsContainer.children[index];
          const amount = Number(row.querySelector('input').value);
          const unit = row.querySelector('select').value;
          if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error(`Ingresa una cantidad mayor que cero para ${reactant.formula}.`);
          }
          const moles = unit === 'g' ? amount / molarMass(reactant) : amount;
          return { reactant, moles, extent: moles / Number(reactant.coefficient) };
        });
        const limiting = quantities.reduce((smallest, item) => item.extent < smallest.extent ? item : smallest);
        const product = preparedEquation.products[Number(productSelect.value)];
        if (!product) throw new Error('Selecciona un producto válido.');
        const productMoles = limiting.extent * Number(product.coefficient);
        const productMass = productMoles * molarMass(product);
        if (!Number.isFinite(productMoles) || !Number.isFinite(productMass)) {
          throw new Error('La cantidad es demasiado grande para calcularse.');
        }
        stoichResult.classList.remove('error');
        stoichResult.replaceChildren();
        const limitingText = document.createElement('p');
        limitingText.textContent = `Reactivo limitante: ${limiting.reactant.formula} (${formatNumber(limiting.moles)} mol disponibles).`;
        const yieldText = document.createElement('p');
        yieldText.className = 'chem-equation';
        yieldText.textContent = `Rendimiento teórico de ${product.formula}: ${formatNumber(productMoles)} mol · ${formatNumber(productMass)} g`;
        const basis = document.createElement('p');
        basis.textContent = `El cálculo usa la proporción molar ${limiting.reactant.coefficient} : ${product.coefficient}. Se asume que las cantidades indicadas son puras y que los reactivos se consumen según la ecuación balanceada.`;
        const actualYieldInput = Number(container.querySelector('#cl-actual-yield')?.value);
        if (Number.isFinite(actualYieldInput) && actualYieldInput > 0 && productMass > 0) {
          const percentYield = (actualYieldInput / productMass) * 100;
          const pctText = document.createElement('p');
          pctText.style.color = '#34d399';
          pctText.style.fontWeight = '700';
          pctText.textContent = `Rendimiento porcentual real: ${formatNumber(percentYield)}% (${formatNumber(actualYieldInput)} g reales / ${formatNumber(productMass)} g teóricos).`;
          stoichResult.append(limitingText, yieldText, pctText, basis);
        } else {
          stoichResult.append(limitingText, yieldText, basis);
        }
        saveChemHistory(`Estequiometría (${product.formula}): ${formatNumber(productMass)} g`);
      } catch (error) {
        showError(stoichResult, error);
      }
    });

    renderChemHistory();
    return () => {};
  }
};
