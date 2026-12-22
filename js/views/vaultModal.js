// CAPTURE VAULT & TONE3000 CLOUD MODAL
import { isJuceWebView, rpc } from '../bridge.js?v=103e916841';

export function setupVaultModal(ctx) {
  const modal = document.getElementById('vault-modal');
  const body = document.getElementById('vault-body');
  const slotSel = document.getElementById('vault-target-slot');
  const dropzone = document.getElementById('vault-dropzone');
  const fileInput = document.getElementById('browser-file-input');

  let activeTab = 'local'; // 'local' | 'irs' | 't3k'
  let t3kSearch = '';
  let t3kGear = 'all';
  let t3kFeed = 'trending';
  let t3kResults = null;

  const setActiveTab = (tab) => {
    activeTab = tab;
    modal.querySelectorAll('.vtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.vtab === tab);
    });
    render();
  };

  modal.querySelectorAll('.vtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.vtab));
  });

  document.getElementById('btn-close-vault').addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  async function uploadBrowserFile(file) {
    const ext = file.name.toLowerCase().endsWith('.wav') ? 'ir' : 'nam';
    let targetSlot = slotSel.value;
    if (ext === 'ir' && !targetSlot.startsWith('cab')) targetSlot = 'cabA';
    if (ext === 'nam' && targetSlot.startsWith('cab')) targetSlot = 'ampA';

    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    const base64 = btoa(binary);
    const res = await rpc('uploadFileBase64', {
      filename: file.name,
      kind: ext,
      slot: targetSlot,
      base64,
    });
    if (res.models) ctx.state.models = res.models;
    if (res.irs) ctx.state.irs = res.irs;
    if (res.telemetry) ctx.onTelemetry(res.telemetry);
    ctx.onRigAssetChanged();
    render();
  }

  document.getElementById('btn-browse-disk').addEventListener('click', async () => {
    const slot = slotSel.value;
    const kind = slot.startsWith('cab') || activeTab === 'irs' ? 'ir' : 'nam';
    if (isJuceWebView()) {
      const res = await rpc('browseLocalFile', { kind, slot });
      if (res.telemetry) ctx.onTelemetry(res.telemetry);
      ctx.onRigAssetChanged();
    } else {
      fileInput.click();
    }
  });

  fileInput.addEventListener('change', async () => {
    if (fileInput.files && fileInput.files[0]) {
      await uploadBrowserFile(fileInput.files[0]);
      fileInput.value = '';
    }
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    const files = Array.from(e.dataTransfer?.files || []);
    for (const f of files) {
      await uploadBrowserFile(f);
    }
  });

  async function refreshT3K() {
    const res = await rpc('t3kBrowse', { feed: t3kFeed, query: t3kSearch, gear: t3kGear });
    t3kResults = res;
    if (res.t3kStatus) ctx.state.t3kStatus = res.t3kStatus;
    render();
  }

  async function loadItemIntoSlot(pathOrTone, targetSlot) {
    if (pathOrTone.isCloud) {
      const firstModel = (pathOrTone.models && pathOrTone.models[0]) || {};
      const res = await rpc('t3kDownloadAndLoad', {
        toneId: pathOrTone.id,
        modelId: firstModel.id || 0,
        modelUrl: firstModel.modelUrl || '',
        filename: firstModel.name || `${pathOrTone.title}.nam`,
        targetSlot,
      });
      if (res.models) ctx.state.models = res.models;
      if (res.irs) ctx.state.irs = res.irs;
      if (res.telemetry) ctx.onTelemetry(res.telemetry);
    } else {
      const path = pathOrTone.fullPath || pathOrTone.localFallbackFile;
      if (targetSlot.startsWith('cab')) {
        await ctx.loadIr(targetSlot, path);
      } else {
        await ctx.loadModel(targetSlot, path);
      }
    }
    ctx.onRigAssetChanged();
    modal.classList.add('hidden');
  }

  function render() {
    if (activeTab === 'local') {
      const models = ctx.state.models || [];
      body.innerHTML = `<div class="catalog-grid"></div>`;
      const grid = body.querySelector('.catalog-grid');
      for (const m of models) {
        const card = document.createElement('div');
        card.className = 'catalog-card';
        card.innerHTML = `
          <div class="catalog-card-top">
            <div>
              <div class="catalog-title">${m.name}</div>
              <div class="micro-readout">${m.make || ''} ${m.model || ''} · ${m.gearType.toUpperCase()}</div>
            </div>
            <span class="catalog-badge">${m.architecture}</span>
          </div>
          <div class="catalog-desc">${m.description || m.file}</div>
          <div class="catalog-actions">
            <span class="micro-readout">Skin: ${m.skin || 'morgan_ac20'}</span>
            <div style="display:flex;gap:5px;">
              <button class="studio-btn accent btn-load-amp-a" type="button" style="padding:3px 7px;">AMP A</button>
              <button class="studio-btn btn-load-amp-b" type="button" style="padding:3px 7px;">AMP B</button>
              <button class="studio-btn btn-load-pedal" type="button" style="padding:3px 7px;">PEDAL</button>
            </div>
          </div>
        `;
        card.querySelector('.btn-load-amp-a').addEventListener('click', () => loadItemIntoSlot(m, 'ampA'));
        card.querySelector('.btn-load-amp-b').addEventListener('click', () => loadItemIntoSlot(m, 'ampB'));
        card.querySelector('.btn-load-pedal').addEventListener('click', () => loadItemIntoSlot(m, 'pedal'));
        grid.appendChild(card);
      }
      return;
    }

    if (activeTab === 'irs') {
      const irs = ctx.state.irs || [];
      body.innerHTML = `<div class="catalog-grid"></div>`;
      const grid = body.querySelector('.catalog-grid');
      for (const ir of irs) {
        const card = document.createElement('div');
        card.className = 'catalog-card';
        card.innerHTML = `
          <div class="catalog-card-top">
            <div class="catalog-title">${ir.name}</div>
            <span class="catalog-badge">48kHz WAV</span>
          </div>
          <div class="catalog-desc">${ir.speaker || ir.source || ir.file}</div>
          <div class="catalog-actions">
            <span class="micro-readout">${ir.file}</span>
            <div style="display:flex;gap:5px;">
              <button class="studio-btn accent btn-load-cab-a" type="button" style="padding:3px 7px;">CAB A</button>
              <button class="studio-btn btn-load-cab-b" type="button" style="padding:3px 7px;">CAB B</button>
            </div>
          </div>
        `;
        card.querySelector('.btn-load-cab-a').addEventListener('click', () => loadItemIntoSlot(ir, 'cabA'));
        card.querySelector('.btn-load-cab-b').addEventListener('click', () => loadItemIntoSlot(ir, 'cabB'));
        grid.appendChild(card);
      }
      return;
    }

    const st = ctx.state.t3kStatus || {};
    body.innerHTML = `
      <div class="t3k-auth-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="letter-spacing:0.08em;">TONE3000 API (ARCH A2)</strong>
          <span class="catalog-badge">${st.connected ? ('CONNECTED: ' + (st.username || 'Active')) : 'PUBLIC STARTER MODE'}</span>
          <input id="t3k-pub-key-input" class="studio-input" type="text" placeholder="t3k_pub_... (from tone3000.com/settings)" value="${st.publishableKeyMasked || ''}" style="width:230px;" />
          <button id="btn-t3k-save-key" class="studio-btn" type="button">SAVE KEY</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button id="btn-t3k-connect" class="studio-btn accent" type="button">${st.connected ? 'SELECT ON TONE3000' : 'CONNECT PKCE'}</button>
          ${st.connected ? '<button id="btn-t3k-disconnect" class="studio-btn" type="button">DISCONNECT</button>' : ''}
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;align-items:center;">
        <input id="t3k-search-input" class="studio-input" type="text" placeholder="Search amps, pedals, IRs (e.g. Morgan, Deluxe, JCM, 5150, Rectifier, SLO)..." value="${t3kSearch}" style="flex:1;min-width:220px;" />
        <select id="t3k-gear-sel" class="studio-select">
          <option value="all">All Gear</option>
          <option value="amp">Amp Heads</option>
          <option value="amp-cab">Amp + Cab</option>
          <option value="pedal">Pedals</option>
          <option value="ir">Cab IRs</option>
        </select>
        <select id="t3k-feed-sel" class="studio-select">
          <option value="trending">Trending A2</option>
          <option value="latest">Latest A2</option>
        </select>
        <button id="btn-t3k-search" class="studio-btn accent" type="button">SEARCH</button>
      </div>

      <div id="t3k-source-banner" class="micro-readout" style="margin-bottom:8px;"></div>
      <div id="t3k-grid" class="catalog-grid"></div>
    `;

    body.querySelector('#t3k-gear-sel').value = t3kGear;
    body.querySelector('#t3k-feed-sel').value = t3kFeed;

    body.querySelector('#btn-t3k-save-key').addEventListener('click', async () => {
      const kVal = body.querySelector('#t3k-pub-key-input').value.trim();
      const res = await rpc('t3kConfigureKey', { publishableKey: kVal });
      if (res.t3kStatus) ctx.state.t3kStatus = res.t3kStatus;
      render();
    });

    body.querySelector('#btn-t3k-connect').addEventListener('click', async () => {
      const mode = st.connected ? 'select_tone' : 'connect';
      const res = await rpc('t3kStartAuth', { mode, gearFilter: t3kGear, openBrowser: true });
      if (res.t3kStatus) ctx.state.t3kStatus = res.t3kStatus;
      body.querySelector('#t3k-source-banner').textContent = res.ok
        ? `Browser OAuth launched: ${res.authUrl}`
        : (res.error || 'Configure publishable key first');
    });

    if (st.connected) {
      body.querySelector('#btn-t3k-disconnect')?.addEventListener('click', async () => {
        const res = await rpc('t3kDisconnect', {});
        if (res.t3kStatus) ctx.state.t3kStatus = res.t3kStatus;
        t3kResults = null;
        await refreshT3K();
      });
    }

    const doSearch = async () => {
      t3kSearch = body.querySelector('#t3k-search-input').value.trim();
      t3kGear = body.querySelector('#t3k-gear-sel').value;
      t3kFeed = body.querySelector('#t3k-feed-sel').value;
      await refreshT3K();
    };

    body.querySelector('#btn-t3k-search').addEventListener('click', doSearch);
    body.querySelector('#t3k-search-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doSearch();
    });
    body.querySelector('#t3k-gear-sel').addEventListener('change', doSearch);
    body.querySelector('#t3k-feed-sel').addEventListener('change', doSearch);

    if (!t3kResults) {
      refreshT3K();
      return;
    }

    body.querySelector('#t3k-source-banner').textContent =
      `Source: ${t3kResults.sourceLabel || 'TONE3000'} · ${(t3kResults.tones || []).length} tones`;

    const grid = body.querySelector('#t3k-grid');
    for (const tone of t3kResults.tones || []) {
      const card = document.createElement('div');
      card.className = 'catalog-card';
      const isIr = tone.gear === 'ir';
      card.innerHTML = `
        <div class="catalog-card-top">
          <div>
            <div class="catalog-title">${tone.title}</div>
            <div class="micro-readout">${tone.make || ''} · ${tone.creator || 'TONE3000'}</div>
          </div>
          <span class="catalog-badge">${tone.architecture || 'A2'}</span>
        </div>
        <div class="catalog-desc">${tone.description || ''}</div>
        <div class="catalog-actions">
          <span class="micro-readout">Gear: ${tone.gear}</span>
          <div style="display:flex;gap:5px;">
            ${isIr
              ? `<button class="studio-btn accent btn-load-caba" type="button" style="padding:3px 7px;">CAB A</button>
                 <button class="studio-btn btn-load-cabb" type="button" style="padding:3px 7px;">CAB B</button>`
              : `<button class="studio-btn accent btn-load-ampa" type="button" style="padding:3px 7px;">AMP A</button>
                 <button class="studio-btn btn-load-ampb" type="button" style="padding:3px 7px;">AMP B</button>
                 <button class="studio-btn btn-load-ped" type="button" style="padding:3px 7px;">PEDAL</button>`}
          </div>
        </div>
      `;
      if (isIr) {
        card.querySelector('.btn-load-caba').addEventListener('click', () => loadItemIntoSlot(tone, 'cabA'));
        card.querySelector('.btn-load-cabb').addEventListener('click', () => loadItemIntoSlot(tone, 'cabB'));
      } else {
        card.querySelector('.btn-load-ampa').addEventListener('click', () => loadItemIntoSlot(tone, 'ampA'));
        card.querySelector('.btn-load-ampb').addEventListener('click', () => loadItemIntoSlot(tone, 'ampB'));
        card.querySelector('.btn-load-ped').addEventListener('click', () => loadItemIntoSlot(tone, 'pedal'));
      }
      grid.appendChild(card);
    }
  }

  return {
    open(targetSlot = 'ampA', tab = 'local') {
      slotSel.value = targetSlot;
      modal.classList.remove('hidden');
      setActiveTab(tab);
    },
    render,
  };
}
