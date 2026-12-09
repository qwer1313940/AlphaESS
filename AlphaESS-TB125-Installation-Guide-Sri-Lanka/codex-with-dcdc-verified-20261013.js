
(() => {
  document.title = 'TB125 Installation Guide — Verified Edition — With DC-DC';
  document.documentElement.dataset.edition = 'verified';

  // Make the edition unmistakable without adding a promotional banner.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach((node) => {
    if (node.nodeValue?.includes('EN v0.1')) {
      node.nodeValue = node.nodeValue.replace('EN v0.1', 'EN · VERIFIED EDITION');
    } else if (node.nodeValue?.trim() === 'v0.1') {
      node.nodeValue = 'VERIFIED';
    }
  });

  const remove = (node) => node?.remove();
  const leaves = () => [...document.querySelectorAll('body *')].filter((node) =>
    node.children.length === 0 && !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(node.tagName)
  );

  // Verified parallel-system limit.
  document.querySelectorAll('#s-1\\.1 tr').forEach((row) => {
    if (row.cells?.[0]?.textContent.trim() === 'Parallel number' && row.cells[1]) {
      row.cells[1].textContent = 'Max. 50 grid-tied · max. 5 backup / micro grid';
    }
  });

  // This edition intentionally retains all DC-coupled / DC-DC scenarios,
  // layouts, cable items, terminals, commissioning details and section 3.12.

  // The expansion-cabinet package details are now confirmed; do not flag the
  // summary card itself as TBD.
  document.querySelectorAll('.c24-chip[data-id="xh"] .c24-tbdc, .c24-chip[data-id="rs485"] .c24-tbdc').forEach(remove);

  // Keep network-cable titles at use-case level; put the actual switch path in
  // the specification and omit the former distance statement.
  const networkPanel = document.querySelector('.c24-panel[data-id="net"]');
  networkPanel?.querySelectorAll('.c24-use').forEach((use) => {
    const title = use.querySelector('.c24-ud');
    const spec = use.querySelector('.c24-kv > div:nth-child(2)');
    const text = title?.textContent.trim() || '';
    if (text.startsWith('Internet connection')) {
      title.textContent = 'Internet connection';
    } else if (text.startsWith('On-grid parallel') || text.startsWith('Off-grid parallel')) {
      title.textContent = text.startsWith('On-grid') ? 'On-grid parallel' : 'Off-grid parallel';
      if (spec) spec.textContent = 'CAT6A shielded network cable. Connect the follower switch to the host switch.';
    }
  });

  document.querySelectorAll('.cbrow').forEach((row) => {
    const name = row.querySelector('.cbname');
    if (!name?.textContent.includes('Network cable')) return;
    if (name.textContent.includes('On-grid parallel') || name.textContent.includes('Off-grid parallel')) {
      name.textContent = name.textContent.includes('On-grid') ? 'Network cable · On-grid parallel' : 'Network cable · Off-grid parallel';
      const spec = row.querySelector('.cbspec');
      if (spec) spec.textContent = 'CAT6A shielded network cable. Connect the follower switch to the host switch.';
    } else if (name.textContent.includes('Internet connection')) {
      name.textContent = 'Network cable · Internet connection';
    }
  });

  // Wiring overview: keep only terminal strips that have an actual connection
  // in this guide.
  document.querySelectorAll('#s-3\\.0 .stripbox').forEach((strip) => {
    if (!strip.querySelector('.pos.used')) strip.remove();
  });

  // 3.2: keep the AC power item concise, then collect all meter/CT content in
  // one dedicated block underneath.
  const gridSection = document.querySelector('#s-3\\.2');
  if (gridSection) {
    const sectionTitle = gridSection.querySelector('.secmark h2');
    if (sectionTitle) sectionTitle.textContent = 'Grid / generator line → AC MCCB';
    gridSection.dataset.title = 'Grid / generator line → AC MCCB';

    const rows = [...gridSection.querySelectorAll('.cbrow')];
    rows.forEach((row) => {
      const title = row.querySelector('.cbname')?.textContent.trim() || '';
      if (title.includes('Follower cabinet AC port') || title.includes('Upstream AC breaker')) row.remove();
    });

    const mainAcRow = [...gridSection.querySelectorAll('.cbrow')].find((row) =>
      row.querySelector('.cbname')?.textContent.includes('TB125 AC port')
    );
    const mainCurrent = mainAcRow?.querySelector('.cbmax');
    if (mainCurrent) mainCurrent.textContent = 'Max. current: 180 A';

    const meterRows = [...gridSection.querySelectorAll('.cbrow')].filter((row) => {
      const title = row.querySelector('.cbname')?.textContent || '';
      return title.startsWith('Meter wiring') || title.startsWith('Meter + CT');
    });
    const wgrid = gridSection.querySelector('.wgrid.newl');
    const wleft = wgrid?.querySelector('.wleft');
    const wright = wgrid?.querySelector('.wright');
    const diagramCard = wright?.querySelector('.card:not(.clipcard)');
    const clipCard = wright?.querySelector('.clipcard');

    // Owner 2026-10-14: the ④ meter & CT block and the ③ wiring card are removed from 3.2.
    if (wgrid && !gridSection.querySelector('[data-codex-meter-central]')) {
      meterRows.forEach((row) => row.remove());
      if (diagramCard) diagramCard.remove();
      const meterCentral = document.createElement('div');
      meterCentral.dataset.codexMeterCentral = '1';
      meterCentral.style.cssText = 'display:grid;gap:16px;margin-top:18px';
      if (clipCard) meterCentral.appendChild(clipCard);

      [...gridSection.querySelectorAll(':scope > .note')].forEach((note) => meterCentral.appendChild(note));
      gridSection.appendChild(meterCentral);
      if (wright && !wright.children.length) wright.remove();
      if (wgrid) wgrid.style.gridTemplateColumns = 'minmax(0, 1fr)';
      if (wleft) wleft.style.maxWidth = 'none';
    }
  }

  // 3.4: power and communication belong to one STS connection block.
  const stsPower = document.querySelector('#s-3\\.4');
  const stsCommunication = document.querySelector('#s-3\\.5');
  if (stsPower && stsCommunication) {
    const title = stsPower.querySelector('.secmark h2');
    if (title) title.textContent = 'TB125 ↔ STS ALPSTS-300-O — power & communication';
    stsPower.dataset.title = 'TB125 ↔ STS ALPSTS-300-O — power & communication';

    const communicationBlock = document.createElement('div');
    communicationBlock.dataset.codexStsCommunication = '1';
    communicationBlock.style.cssText = 'display:grid;gap:16px;margin-top:18px';
    const communicationHeading = document.createElement('div');
    communicationHeading.className = 'card';
    communicationHeading.innerHTML = '<div class="ch">④ STS COMMUNICATION — CONNECTION &amp; TERMINALS</div>';
    communicationBlock.appendChild(communicationHeading);
    [...stsCommunication.children].forEach((child) => {
      if (!child.classList.contains('secmark')) communicationBlock.appendChild(child);
    });

    stsPower.appendChild(communicationBlock);
    stsCommunication.remove();

    [...stsPower.querySelectorAll('text')].forEach((node) => {
      if (/signal terminal\s*·\s*order TBD/i.test(node.textContent || '')) {
        node.textContent = 'signal terminal · see confirmed XT1 map below';
      }
    });

    document.querySelectorAll('a[href="#3.5"], a[href$="#3.5"]').forEach(remove);
    document.querySelectorAll('a[href="#3.4"], a[href$="#3.4"]').forEach((link) => {
      if (link.textContent.includes('TB125')) link.textContent = '3.4 TB125 ↔ STS: power & communication';
    });
  }

  // AlphaESS off-grid cable packages are supplied separately, not included by
  // default with the cabinet.
  document.querySelectorAll('#s-3\\.4 .cbrow').forEach((row) => {
    if (!row.querySelector('.cbname')?.textContent.includes('Off-grid cable package with STS')) return;
    const supplier = row.querySelector('.cbsup');
    if (supplier) supplier.textContent = 'Provided by AlphaESS · Must be ordered separately.';
  });
  document.querySelectorAll('.c24-panel').forEach((panel) => {
    if (!panel.textContent.includes('Off-grid cable package with STS')) return;
    panel.querySelectorAll('.c24-use').forEach((use) => {
      const supplier = use.querySelector('.c24-duo > div:nth-child(2)');
      if (supplier) supplier.innerHTML = '<span class="k">Supplied by</span>Provided by AlphaESS · Must be ordered separately.';
    });
  });

  // 4.2: keep the network setup focused on the physical switch and the
  // login flow. The Ethernet port-management screen is factory-set and is
  // intentionally omitted from this verified field edition.
  const networkLogin = document.querySelector('#s-4\\.2');
  if (networkLogin) {
    const networkFigures = [...networkLogin.querySelectorAll('.netfigs > figure')];
    networkFigures.forEach((figure) => {
      const caption = figure.querySelector('figcaption')?.textContent || '';
      if (/Port Management|factory set/i.test(caption)) figure.remove();
    });

    const remainingFigures = [...networkLogin.querySelectorAll('.netfigs > figure')];
    const switchPhoto = remainingFigures[1];
    if (switchPhoto) {
      const image = switchPhoto.querySelector('img');
      const caption = switchPhoto.querySelector('figcaption');
      if (image) image.alt = 'TP-LINK switch inside the cabinet beside the ALPEMS500';
      if (caption) caption.textContent = 'TP-LINK SWITCH — shown inside the cabinet beside the ALPEMS500';
    }

    const setupGrid = networkLogin.querySelector(':scope > .g2');
    const setupCards = setupGrid ? [...setupGrid.querySelectorAll(':scope > .card')] : [];
    const localCard = setupCards.find((card) => card.querySelector('.ch')?.textContent.includes('C · LOCAL LOGIN'));
    const remoteCard = setupCards.find((card) => card.querySelector('.ch')?.textContent.includes('D · REMOTE'));
    const forwardingCard = setupCards.find((card) => card.querySelector('.ch')?.textContent.includes('E · CLOUD FORWARDING'));

    if (setupGrid && localCard && remoteCard && !networkLogin.querySelector('[data-codex-network-guide]')) {
      const guide = document.createElement('div');
      guide.dataset.codexNetworkGuide = '1';
      guide.style.cssText = 'display:grid;gap:24px;margin-top:24px';

      const heading = (text) => {
        const title = document.createElement('h3');
        title.style.cssText = 'display:flex;align-items:center;gap:12px;margin:0;font-size:clamp(22px,2.6vw,34px);line-height:1.15;color:#171a20';
        title.innerHTML = `<span aria-hidden="true" style="display:block;width:8px;height:30px;border-radius:5px;background:#ffba00;flex:0 0 auto"></span>${text}`;
        return title;
      };

      const crop = ({src, sourceWidth, x, y, width, height, alt}) => {
        const frame = document.createElement('div');
        frame.style.cssText = `position:relative;overflow:hidden;width:100%;aspect-ratio:${width}/${height};background:#f3f4f6`;
        const image = document.createElement('img');
        image.src = src;
        image.alt = alt;
        image.style.cssText = `position:absolute;width:${(sourceWidth / width) * 100}%;max-width:none;height:auto;left:${(-x / width) * 100}%;top:${(-y / height) * 100}%;display:block`;
        frame.appendChild(image);
        return frame;
      };

      const stepArea = document.createElement('div');
      stepArea.style.cssText = 'display:grid;gap:18px';
      stepArea.appendChild(heading('How to change the laptop IP (Windows)'));
      const steps = document.createElement('div');
      steps.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,.72fr);gap:22px;align-items:start';

      const step1 = document.createElement('figure');
      step1.style.cssText = 'margin:0;padding:22px;border:1px solid #d9dee7;border-radius:22px;background:#fff';
      step1.appendChild(crop({src:'img/82a47530d369.webp',sourceWidth:1865,x:107,y:109,width:800,height:447,alt:'Windows Ethernet settings with the IP assignment Edit button highlighted'}));
      step1.insertAdjacentHTML('beforeend','<figcaption style="padding-top:16px;text-align:center"><strong style="display:block;font-size:18px;color:#181b21">Windows › Network &amp; Internet › Ethernet</strong><span style="display:block;margin-top:6px;color:#6b7280;font-size:17px">Edit IP assignment → Manual → IPv4 on</span></figcaption>');

      const step2 = document.createElement('figure');
      step2.style.cssText = 'margin:0;padding:22px;border:1px solid #d9dee7;border-radius:22px;background:#fff';
      step2.appendChild(crop({src:'img/82a47530d369.webp',sourceWidth:1865,x:1238,y:109,width:334,height:507,alt:'Windows Edit IP settings dialog showing the manual IPv4 address and Save button'}));
      step2.insertAdjacentHTML('beforeend','<figcaption style="padding-top:16px;text-align:center"><strong style="display:block;font-size:18px;color:#181b21">IPv4 settings</strong><span style="display:block;margin-top:6px;color:#6b7280;font-size:17px">IP 192.168.1.123 · subnet 255.255.255.0 → Save</span></figcaption>');
      steps.append(step1, step2);
      stepArea.appendChild(steps);
      guide.appendChild(stepArea);

      const loginColumns = document.createElement('div');
      loginColumns.style.cssText = 'display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,.9fr);gap:26px;align-items:start';

      const localColumn = document.createElement('div');
      localColumn.style.cssText = 'display:grid;gap:18px';
      localColumn.appendChild(heading('Local login — laptop direct'));
      const loginFigure = document.createElement('figure');
      loginFigure.style.cssText = 'margin:0;padding:22px;border:1px solid #d9dee7;border-radius:22px;background:#fff';
      loginFigure.appendChild(crop({src:'img/f48e3e9b3bad.webp',sourceWidth:1846,x:102,y:168,width:1000,height:636,alt:'AlphaESS local web login screen with the account and password fields filled in'}));
      loginFigure.insertAdjacentHTML('beforeend','<figcaption style="padding-top:16px;text-align:center"><strong style="display:block;font-size:18px;color:#181b21">Login screen — both boxes filled in</strong><span style="display:block;margin-top:6px;color:#6b7280;font-size:17px">Account <b>advanced</b> · password <b>Alpha123!</b></span></figcaption>');
      const localHeading = localCard.querySelector('.ch');
      if (localHeading) localHeading.textContent = 'LOCAL LOGIN';
      [...localCard.querySelectorAll('tr')].forEach((row) => {
        if (row.cells[0]?.textContent.trim() === 'URL' && row.cells[1]) row.cells[1].textContent = 'http://192.168.1.234:8085/';
      });
      localColumn.append(loginFigure, localCard);

      const remoteColumn = document.createElement('div');
      remoteColumn.style.cssText = 'display:grid;gap:18px';
      remoteColumn.appendChild(heading('Remote Cloud Login'));
      const remoteHeading = remoteCard.querySelector('.ch');
      if (remoteHeading) remoteHeading.textContent = 'LOGIN';
      [...remoteCard.querySelectorAll('tr')].forEach((row) => {
        const key = row.cells[0]?.textContent.trim();
        if (key === 'URL' && row.cells[1]) row.cells[1].innerHTML = 'https://cni.alphaess.com/login<br>— pick Overseas Node';
        if (key && !['URL','Account'].includes(key)) row.remove();
      });
      remoteColumn.appendChild(remoteCard);
      loginColumns.append(localColumn, remoteColumn);
      guide.appendChild(loginColumns);

      setupGrid.after(guide);
      if (forwardingCard) {
        const forwardingWrap = document.createElement('div');
        forwardingWrap.className = 'g2';
        forwardingWrap.style.cssText = 'margin-top:24px;grid-template-columns:minmax(0,1fr)';
        forwardingWrap.appendChild(forwardingCard);
        guide.after(forwardingWrap);
      }
    }
  }

  // Commissioning order: remove the separate fault-check chapter. Keep the
  // final firmware action as a concise "Upgrade" step and align its example
  // panel with the new step number.
  const commissioningFlow = document.querySelector('#c4f');
  if (commissioningFlow) {
    const order = commissioningFlow.querySelector('.c4-order');
    const faultStep = order?.querySelector('.c4-oi[data-n="9"]');
    const faultExample = commissioningFlow.querySelector('.c4-bset[data-n="9"]');
    remove(faultStep);
    remove(faultExample);

    const upgradeStep = order?.querySelector('.c4-oi[data-n="10"]');
    const upgradeExample = commissioningFlow.querySelector('.c4-bset[data-n="10"]');
    if (upgradeStep) {
      upgradeStep.dataset.n = '9';
      const number = upgradeStep.querySelector('.c4-on');
      const title = upgradeStep.querySelector('.c4-ot b');
      const detail = upgradeStep.querySelector('.c4-ot small');
      if (number) number.textContent = '9';
      if (title) title.textContent = 'Upgrade';
      remove(detail);
    }
    if (upgradeExample) upgradeExample.dataset.n = '9';

    commissioningFlow.querySelectorAll('.c4-oi.sel, .c4-bset.sel').forEach((node) => node.classList.remove('sel'));
    upgradeStep?.classList.add('sel');
    upgradeExample?.classList.add('sel');
  }

  // Wiring chapter: group related work into four clear installation blocks.
  // Keep the original section IDs so all copied links still work, while
  // bringing the LC261 expansion-cabinet entry and section directly below
  // grounding where installers will look for cabinet-to-cabinet work.
  const wiringChapter = document.querySelector('#c3');
  if (wiringChapter && !wiringChapter.querySelector('[data-codex-wiring-group]')) {
    const style = document.createElement('style');
    style.textContent = `
      #c3 .codex-wiring-group{margin:28px 0;padding:18px;border:1px solid #d7dce5;border-radius:22px;background:#e9edf3}
      #c3 .codex-wiring-group-head{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center;padding:3px 4px 14px}
      #c3 .codex-wiring-group-no{grid-row:1/3;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:13px;background:#ffbc00;color:#171a20;font-weight:950;font-size:18px}
      #c3 .codex-wiring-group-head h3{margin:0;color:#171a20;font-size:clamp(22px,2.4vw,32px);line-height:1.1}
      #c3 .codex-wiring-group-head p{margin:0;color:#626b7a;font-size:14px}
      #c3 .codex-wiring-group > .sec{margin:14px 0 0;background:#f7f8fa;border-radius:18px}
      #c3 .jump[data-id="3.13"]{border-color:#ffbc00;background:#fff8dc;color:#6c5100;font-weight:900}
      @media(max-width:760px){#c3 .codex-wiring-group{padding:12px}#c3 .codex-wiring-group-head{grid-template-columns:auto 1fr}#c3 .codex-wiring-group-head p{grid-column:1/-1}}
    `;
    document.head.appendChild(style);

    const expansionSection = document.querySelector('#s-3\\.13');
    if (expansionSection) {
      const expansionTitle = expansionSection.querySelector('.secmark h2');
      if (expansionTitle) expansionTitle.textContent = 'LC261 battery expansion cabinet ↔ TB125';
      expansionSection.dataset.title = 'LC261 battery expansion cabinet ↔ TB125';
    }

    const jumpBar = wiringChapter.querySelector('.jumpbar');
    const expansionJump = jumpBar?.querySelector('a[data-id="3.13"]');
    const groundingJump = jumpBar?.querySelector('a[data-id="3.1"]');
    if (expansionJump) expansionJump.textContent = '3.13 LC261 expansion cabinet ↔ TB125';
    if (expansionJump && groundingJump) groundingJump.after(expansionJump);

    const groups = [
      {
        number: '01',
        title: 'CABINET BASICS, EXPANSION & DC-DC',
        note: 'Ground the cabinets first, then complete the TB125 ↔ LC261 and DC-DC cabinet links.',
        ids: ['s-3.1', 's-3.13', 's-3.12']
      },
      {
        number: '02',
        title: 'AC POWER & STS',
        note: 'Main AC entry, TB125 ↔ STS power and communication, then the STS grid / generator side.',
        ids: ['s-3.2', 's-3.4', 's-3.6']
      },
      {
        number: '03',
        title: 'METERING & EXTERNAL COMMUNICATION',
        note: 'Meter RS485, generator dry contact, PV inverter / logger communication and load shedding.',
        ids: ['s-3.3', 's-3.7', 's-3.10', 's-3.11']
      },
      {
        number: '04',
        title: 'PARALLEL SYSTEM LINKS',
        note: 'Ethernet parallel connection and the off-grid PCS synchronization link.',
        ids: ['s-3.8', 's-3.9']
      }
    ];

    const overview = document.querySelector('#s-3\\.0');
    let anchor = overview;
    groups.forEach((group) => {
      const sections = group.ids.map((id) => document.getElementById(id)).filter(Boolean);
      if (!sections.length) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'codex-wiring-group';
      wrapper.dataset.codexWiringGroup = group.number;
      wrapper.innerHTML = `<div class="codex-wiring-group-head"><span class="codex-wiring-group-no">${group.number}</span><h3>${group.title}</h3><p>${group.note}</p></div>`;
      sections.forEach((section) => wrapper.appendChild(section));
      anchor.after(wrapper);
      anchor = wrapper;
    });

    const updateWiringGroups = () => {
      wiringChapter.querySelectorAll('[data-codex-wiring-group]').forEach((group) => {
        const sections = [...group.querySelectorAll(':scope > section')];
        const hasVisibleSection = sections.some((section) => getComputedStyle(section).display !== 'none');
        group.style.display = hasVisibleSection ? '' : 'none';
      });
    };
    wiringChapter.querySelectorAll('[data-codex-wiring-group] > section').forEach((section) => {
      new MutationObserver(updateWiringGroups).observe(section, {attributes:true, attributeFilter:['class','style','hidden']});
    });
    updateWiringGroups();
  }

  // Recalculate cable-list use counts after the verified text edits.
  document.querySelectorAll('.c24-chip').forEach((chip) => {
    const id = chip.dataset.id;
    const panel = id ? document.querySelector(`.c24-panel[data-id="${id}"]`) : null;
    const uses = panel ? [...panel.querySelectorAll('.c24-use')] : [];
    if (!uses.length) return;
    chip.dataset.needs = uses.map((use) => use.getAttribute('data-c24need') || '').join('|');
    const badge = chip.querySelector('.c24-bdg');
    if (badge && /use case/i.test(badge.textContent)) {
      badge.textContent = `×${uses.length} use case${uses.length === 1 ? '' : 's'}`;
    }
    uses.forEach((use, index) => {
      const number = use.querySelector('.c24-un');
      if (number) number.textContent = String(index + 1);
    });
  });

  const epcCount = document.querySelectorAll('#c24-g-epc .c24-chip').length;
  const alphaCount = document.querySelectorAll('#c24-g-alpha .c24-chip').length;
  const totalCount = epcCount + alphaCount;
  const epcLabel = document.querySelector('#c24-n-epc');
  const alphaLabel = document.querySelector('#c24-n-alpha');
  const totalLabel = document.querySelector('#c24-count');
  if (epcLabel) epcLabel.textContent = `${epcCount} items`;
  if (alphaLabel) alphaLabel.textContent = `${alphaCount} items`;
  if (totalLabel) totalLabel.innerHTML = `Showing all <b>${totalCount}</b> items`;

  // Resolve the last two reviewed values in this verified edition.
  const modelTbd = [...document.querySelectorAll('.tbd')].find((node) =>
    /Model list/i.test(node.dataset.what || '')
  );
  if (modelTbd) modelTbd.replaceWith(document.createTextNode('STORION-LC-TB125'));

  // Leave the original TBD legend and dynamic page counter active: restored
  // DC-DC content still contains values that require confirmation.
})();

