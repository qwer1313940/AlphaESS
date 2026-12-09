
(() => {
  const largeStsDetail = [...document.querySelectorAll('#s-1\\.2 .fig.viewfig')].find((card) =>
    card.querySelector('.figtitle')?.textContent.includes('ALPSTS-800-O / ALPSTS-1250-O')
  );
  if (largeStsDetail) largeStsDetail.remove();

  [
    ['vf5', 'r30'],
    ['vf6', 'l30'],
    ['vf6', 'r30']
  ].forEach(([group, view]) => {
    document.querySelector(`.vbtn[data-vf="${group}"][data-v="${view}"]`)?.remove();
    document.querySelector(`.vview[data-vf="${group}"][data-v="${view}"]`)?.remove();
  });

  const cableEntry = document.querySelector('#s-2\\.3');
  if (cableEntry) {
    const emsEntryCard = [...cableEntry.querySelectorAll('.g2 > div')].find((item) =>
      item.querySelector('.figtitle')?.textContent.includes('EMS communication entry, plate removed')
    );
    if (emsEntryCard) emsEntryCard.remove();
    const entryOverview = cableEntry.querySelector('.g2');
    if (entryOverview) entryOverview.style.gridTemplateColumns = 'minmax(0, 1fr)';

    const stsInlet = [...cableEntry.querySelectorAll('.entrywide > div')].find((item) =>
      item.querySelector('.figtitle')?.textContent.includes('STS cabinet — AC cable inlets')
    );
    if (stsInlet) stsInlet.removeAttribute('data-need');
  }

  // Main-cabinet inside view: identify the cooling unit and the distribution/EMS bay.
  const insideView = document.querySelector('.vview[data-vf="vf1"][data-v="inside"] .inner');
  if (insideView && !insideView.querySelector('[data-codex-liquid-cooling]')) {
    const existing = [...insideView.querySelectorAll('.hsm')];
    const hvBox = existing.find((node) => node.getAttribute('aria-label') === 'HV-BOX');
    const pcs = existing.find((node) => node.getAttribute('aria-label') === 'PCS');

    if (hvBox) {
      hvBox.setAttribute('aria-label', 'Power distribution panel & EMS');
      const num = hvBox.querySelector('.num');
      const label = hvBox.querySelector('.bub b');
      if (num) num.textContent = '3';
      if (label) label.textContent = 'Power distribution panel & EMS';
    }
    if (pcs) {
      const num = pcs.querySelector('.num');
      if (num) num.textContent = '4';
    }

    const cooling = document.createElement('span');
    cooling.className = 'hsm';
    cooling.style.cssText = 'left:47%;top:54%';
    cooling.tabIndex = 0;
    cooling.setAttribute('role', 'button');
    cooling.setAttribute('aria-label', 'Liquid cooling unit');
    cooling.dataset.codexLiquidCooling = '1';
    cooling.innerHTML = '<span class="num">2</span><span class="bub"><b>Liquid cooling unit</b></span>';
    insideView.appendChild(cooling);
  }

  const rearView = document.querySelector('.vview[data-vf="vf1"][data-v="rear"] .inner');
  if (rearView && !rearView.querySelector('[data-codex-lc261-power-point]')) {
    const point = document.createElement('span');
    point.className = 'hsm lft';
    point.style.cssText = 'left:55%;top:82%';
    point.tabIndex = 0;
    point.setAttribute('role', 'button');
    point.setAttribute('aria-label', 'LC261 power cable connection point');
    point.dataset.codexLc261PowerPoint = '1';
    point.innerHTML = '<span class="num">1</span><span class="bub"><b>LC261 power cable connection point</b></span>';
    rearView.appendChild(point);
  }

  const expansionSection = document.querySelector('#s-3\\.13');
  if (expansionSection) {
    const whereSpec = [...expansionSection.querySelectorAll('.spec')].find((node) =>
      node.textContent.includes('Rear of both cabinets')
    );
    if (whereSpec && !whereSpec.textContent.includes('LC261 power cable connection point')) {
      whereSpec.textContent = 'Rear of both cabinets. Connect the LC261 power cable at the host rear lower connection point shown in 1.2. Remove the host rear cover plate and the rear cable entry plate first; refit the cover after wiring.';
    }
  }

  const section = document.querySelector('#s-3\\.12');
  if (!section || section.dataset.dcdcReviewed === '1') return;
  section.dataset.dcdcReviewed = '1';

  // Use the terminal designations shown in the installation manual.
  section.querySelectorAll('title').forEach((node) => {
    node.textContent = node.textContent
      .replace('XT1:1 — PCS 485A1', 'XT1:1B — PCS 485A1')
      .replace('XT1:2 — PCS 485B1', 'XT1:2B — PCS 485B1');
  });
  section.querySelectorAll('[data-strip="DXT1"] .pnum').forEach((node) => {
    if (node.textContent.trim() === '1') node.textContent = '1B';
    if (node.textContent.trim() === '2') node.textContent = '2B';
  });

  // Add the protective-earth link shown between the DC-DC and system cabinets.
  const cableCard = section.querySelector('.wleft .card');
  const powerRow = [...section.querySelectorAll('.cbrow')].find((row) =>
    row.querySelector('.cbname')?.textContent.includes('DC-DC power cables')
  );
  if (cableCard && powerRow && !section.querySelector('[data-codex-dcdc-pe]')) {
    const peRow = powerRow.cloneNode(true);
    peRow.dataset.codexDcdcPe = '1';
    const thumbs = peRow.querySelector('.cthumbs');
    if (thumbs) thumbs.dataset.cap = 'Grounding cable';
    const name = peRow.querySelector('.cbname');
    if (name) name.textContent = 'Grounding cable · DC-DC cabinet PE → TB125 host PE';
    const spec = peRow.querySelector('.cbspec');
    if (spec) spec.innerHTML = 'Protective-earth bonding cable, DC-DC cabinet PE bar to host PE bar.';
    const supplier = peRow.querySelector('.cbsup');
    if (supplier) supplier.innerHTML = 'Provided by EPC';
    cableCard.appendChild(peRow);
  }

  // Keep the grounding summary and its detail drawer in the cable list in sync.
  const groundingChip = document.querySelector('.c24-chip[data-id="pe"]');
  const groundingBadge = groundingChip?.querySelector('.c24-bdg');
  if (groundingBadge) groundingBadge.textContent = '×3 use cases';
  const groundingPanel = document.querySelector('.c24-panel[data-id="pe"]');
  const groundingBody = groundingPanel?.querySelector('.c24-dbody');
  const groundingUse = groundingBody?.querySelector('.c24-use');
  if (groundingBody && groundingUse && !groundingBody.querySelector('[data-codex-dcdc-pe-use]')) {
    const dcdcUse = groundingUse.cloneNode(true);
    dcdcUse.dataset.codexDcdcPeUse = '1';
    dcdcUse.dataset.c24need = 'dcdc';
    const number = dcdcUse.querySelector('.c24-un');
    if (number) number.textContent = '3';
    const title = dcdcUse.querySelector('.c24-ud');
    if (title) title.textContent = 'DC-DC cabinet PE → TB125 host PE';
    const kvValue = dcdcUse.querySelector('.c24-kv > div:nth-child(2)');
    if (kvValue) kvValue.innerHTML = 'Protective-earth bonding cable, DC-DC cabinet PE bar to host PE bar.';
    const duoValues = dcdcUse.querySelectorAll('.c24-duo > div');
    if (duoValues[0]) duoValues[0].innerHTML = '<span class="k">Max current</span>—';
    if (duoValues[1]) duoValues[1].innerHTML = '<span class="k">Supplied by</span>Provided by EPC';
    groundingBody.appendChild(dcdcUse);
  }


  const svg = section.querySelector('.wkfig');
  if (svg && !svg.querySelector('[data-codex-dcdc-pe-line]')) {
    const ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', '0 0 900 490');
    svg.setAttribute('aria-label', 'DC-DC cabinet XT1 to TB125 PCS 485A1 / 485B1, DC power cables, and PE bonding');
    [...svg.querySelectorAll('rect')].filter((rect) =>
      rect.getAttribute('y') === '320' && rect.getAttribute('height') === '120'
    ).forEach((rect) => rect.setAttribute('height', '158'));

    const make = (tag, attrs, text) => {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
      if (text !== undefined) el.textContent = text;
      return el;
    };
    svg.appendChild(make('path', {
      d: 'M320.0 456.0 L580.0 456.0', fill: 'none', stroke: '#4A9B5F',
      'stroke-width': '2.3', 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
      'data-codex-dcdc-pe-line': '1'
    }));
    svg.appendChild(make('rect', {
      x: '412.3', y: '445.0', width: '75.4', height: '22', rx: '8',
      fill: 'var(--card)', stroke: '#4A9B5F', 'stroke-width': '1.5'
    }));
    svg.appendChild(make('text', {
      x: '450.0', y: '460.5', class: 'wk-chip', 'text-anchor': 'middle', fill: '#4A9B5F'
    }, 'PE → PE'));
    svg.appendChild(make('text', {
      x: '312.0', y: '460.0', class: 'wk-num', 'text-anchor': 'end', fill: '#4A9B5F'
    }, 'PE'));
    svg.appendChild(make('text', {
      x: '588.0', y: '460.0', class: 'wk-num', 'text-anchor': 'start', fill: '#4A9B5F'
    }, 'PE'));
  }

  // The reviewed manual supports a side-by-side arrangement, not a 2 m allowance.
  const layout = document.querySelector('#s-2\\.2');
  if (layout) {
    const caption = [...layout.querySelectorAll('*')].find((node) =>
      node.children.length === 0 && node.textContent.trim() ===
        'STS, DC-DC, host, fronts in line. DC-DC beside the host or at most 2 m away.'
    );
    if (caption) caption.textContent = 'STS, DC-DC and host installed side by side, with cabinet fronts aligned.';
    const b2Label = [...layout.querySelectorAll('*')].find((node) =>
      node.children.length === 0 && node.textContent.trim() === 'B2 · HOST + DC-DC (+ STS)'
    );
    const b2Block = b2Label?.parentElement;
    if (b2Block) {
      const distance = [...b2Block.querySelectorAll('text')].find((node) => node.textContent.trim() === '≤ 2000');
      if (distance) distance.textContent = 'SIDE BY SIDE';
    }
  }

  // Do not assert equivalence for the 125-O model until its own connection detail is confirmed.
  const note = [...section.querySelectorAll('.note')].find((node) =>
    node.textContent.includes('ALPPVDC-125-O')
  );
  if (note) {
    note.innerHTML = 'ALPPVDC-125-O: the same power and communication cables as ALPPVDC-250-O; fewer PV input terminals in use.';
  }

  // RS485 list: show the cable itself, keep use-case names concise, and remove
  // voltage/CT wiring that belongs to the meter-wiring section rather than here.
  const rs485Panel = document.querySelector('.c24-panel[data-id="rs485"]');
  const rs485Chip = document.querySelector('.c24-chip[data-id="rs485"]');
  if (rs485Panel && rs485Chip) {
    const image = rs485Panel.querySelector('.cthumb');
    if (image) {
      image.src = 'img/0b971809bf17.webp';
      image.alt = 'Two-core shielded twisted-pair RS485 communication cable';
    }

    [...rs485Panel.querySelectorAll('.c24-use')].forEach((use) => {
      const title = use.querySelector('.c24-ud');
      const text = title?.textContent.trim() || '';
      if (text.startsWith('Voltage sampling') || text.startsWith('CT secondary')) {
        use.remove();
        return;
      }

      const spec = use.querySelector('.c24-kv > div:nth-child(2)');
      if (text.startsWith('Grid / DG meter connection')) {
        title.textContent = 'Grid / DG meter connection';
        if (spec) spec.textContent = '2-core shielded twisted pair, ≥ 0.75 mm² per core, ≤ 100 m.';
      } else if (text.startsWith('PV meter connection')) {
        title.textContent = 'PV meter connection';
        if (spec) spec.textContent = '2-core shielded twisted pair, ≥ 0.75 mm² per core, ≤ 100 m.';
      } else if (text.startsWith('PV inverter / logger communication')) {
        title.textContent = 'PV inverter / logger communication';
        if (spec) spec.textContent = '2-core shielded twisted pair.';
      } else if (text.startsWith('DC-DC communication')) {
        title.textContent = 'DC-DC communication';
        if (spec) spec.innerHTML = '2-core shielded twisted pair, packed inside the DC-DC cabinet. Length <span class="tbd" data-what="DC-DC RS485 cable length (BOM 93100250)">TBD</span>.';
      } else if (text.startsWith('DG start / stop dry contact')) {
        title.textContent = 'DG start / stop dry contact';
      } else if (text.startsWith('General load shedding')) {
        title.textContent = 'General load shedding';
      } else if (text.startsWith('Critical load shedding')) {
        title.textContent = 'Critical load shedding';
      }
    });

    const remainingUses = [...rs485Panel.querySelectorAll('.c24-use')];
    remainingUses.forEach((use, index) => {
      const number = use.querySelector('.c24-un');
      if (number) number.textContent = String(index + 1);
    });
    const badge = rs485Chip.querySelector('.c24-bdg');
    if (badge) badge.textContent = '×' + remainingUses.length + ' use cases';
    rs485Chip.setAttribute('data-needs', remainingUses.map((use) => use.getAttribute('data-c24need') || '').join('|'));

    [...rs485Panel.querySelectorAll('*')].forEach((node) => {
      if (node.children.length === 0 && /^\d+(?: of \d+)? use cases?(?: apply to this scenario)?\.?$/.test(node.textContent.trim())) {
        node.textContent = remainingUses.length + ' use cases.';
      }
    });
  }

  const rs485WiringUpdates = [
    ['Grid / DG meter connection', 'RS485 & dry-contact cables · Grid / DG meter connection', '2-core shielded twisted pair, ≥ 0.75 mm² per core, ≤ 100 m.'],
    ['PV meter connection', 'RS485 & dry-contact cables · PV meter connection', '2-core shielded twisted pair, ≥ 0.75 mm² per core, ≤ 100 m.'],
    ['PV inverter / logger communication', 'RS485 & dry-contact cables · PV inverter / logger communication', '2-core shielded twisted pair.'],
    ['DC-DC communication', 'RS485 & dry-contact cables · DC-DC communication', '2-core shielded twisted pair, packed inside the DC-DC cabinet. Length <span class="tbd" data-what="DC-DC RS485 cable length (BOM 93100250)">TBD</span>.'],
    ['DG start / stop dry contact', 'RS485 & dry-contact cables · DG start / stop dry contact', null],
    ['General load shedding', 'RS485 & dry-contact cables · General load shedding', null],
    ['Critical load shedding', 'RS485 & dry-contact cables · Critical load shedding', null]
  ];
  document.querySelectorAll('.cbrow').forEach((row) => {
    const name = row.querySelector('.cbname');
    if (!name || !name.textContent.includes('RS485 & dry-contact cables')) return;
    const update = rs485WiringUpdates.find(([needle]) => name.textContent.includes(needle));
    if (!update) return;
    name.textContent = update[1];
    if (update[2] !== null) {
      const spec = row.querySelector('.cbspec');
      if (spec) spec.innerHTML = update[2];
    }
  });
})();

