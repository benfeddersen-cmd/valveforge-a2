// POST-FX STUDIO RACK VIEW: 3 Dedicated 19-Inch Outboard 1U Hardware Racks
// with rotary controls and switches mounted directly onto machined shaft bushings.

export function buildFxView(root, ctx) {
  root.innerHTML = `
    <div class="fx-stage-shell">
      <!-- 1. DIMENSION STEREO CHORUS (rack_chorus holes: 13.89, 60.02, 71.57, 83.15) -->
      <section class="fx-rack-unit chorus" id="rack-chorus">
        <img class="fx-rack-img" src="assets/stages/rack_chorus.webp" alt="Dimension Stereo Chorus Rack" draggable="false" />
        <div class="fx-hole-ctrl" style="left:13.89%;top:49.17%;">
          <div id="ctrl-chorusEnabled"></div>
        </div>
        <div class="fx-rack-silkscreen" style="left:21.5%;">
          <div class="fx-unit-title">DIMENSION CHORUS</div>
          <div class="fx-unit-sub">BBD STEREO MODULATION</div>
        </div>
        <div class="fx-hole-ctrl" style="left:60.02%;top:54.93%;">
          <div id="ctrl-chorusRateHz"></div>
        </div>
        <div class="fx-hole-ctrl" style="left:71.57%;top:55.28%;">
          <div id="ctrl-chorusDepth"></div>
        </div>
        <div class="fx-hole-ctrl" style="left:83.15%;top:56.36%;">
          <div id="ctrl-chorusMix"></div>
        </div>
      </section>

      <!-- 2. TAPE ECHO DELAY (rack_delay left hole 13.36%, 49.27%, OLED 20.3..34.5%, holes: 52.40, 62.91, 73.44, 83.95) -->
      <section class="fx-rack-unit delay" id="rack-delay">
        <img class="fx-rack-img" src="assets/stages/rack_delay.webp" alt="Tape Echo Delay Rack" draggable="false" />
        <div class="fx-hole-ctrl" style="left:13.36%;top:49.27%;">
          <div id="ctrl-delayEnabled"></div>
        </div>
        <div class="fx-oled-window" style="left:20.3%;width:14.2%;top:22.5%;height:55%;">
          <div style="display:flex;flex-direction:column;gap:calc(2px * var(--s));">
            <span class="fx-unit-sub" style="color:#8ea0b8;">ECHO</span>
            <span id="delay-oled-ms" class="micro-readout" style="color:#e6ecf5;font-size:calc(10px * var(--s));font-weight:700;">380 ms</span>
          </div>
          <div id="ctrl-delayPingPong"></div>
        </div>
        <div class="fx-rack-silkscreen" style="left:36.8%;">
          <div class="fx-unit-title">TAPE ECHO</div>
          <div class="fx-unit-sub">PING-PONG DELAY</div>
        </div>
        <div class="fx-hole-ctrl" style="left:52.40%;top:53.21%;">
          <div id="ctrl-delayTimeMs"></div>
        </div>
        <div class="fx-hole-ctrl" style="left:62.91%;top:52.22%;">
          <div id="ctrl-delayFeedback"></div>
        </div>
        <div class="fx-hole-ctrl" style="left:73.44%;top:52.22%;">
          <div id="ctrl-delayToneHz"></div>
        </div>
        <div class="fx-hole-ctrl" style="left:83.95%;top:52.24%;">
          <div id="ctrl-delayMix"></div>
        </div>
      </section>

      <!-- 3. STUDIO REVERB (rack_reverb OLED ~15.5..44.4%, holes: 53.95, 63.98, 73.94, 83.91) -->
      <section class="fx-rack-unit reverb" id="rack-reverb">
        <img class="fx-rack-img" src="assets/stages/rack_reverb.webp" alt="Studio Reverb Rack" draggable="false" />
        <div class="fx-oled-window" style="left:15.4%;width:29.1%;top:20%;height:60%;">
          <div style="display:flex;align-items:center;gap:calc(10px * var(--s));">
            <div id="ctrl-reverbEnabled"></div>
            <div>
              <div class="fx-unit-title" style="font-size:calc(12.5px * var(--s));">STUDIO REVERB</div>
              <div class="fx-mode-strip" id="reverb-mode-btns" style="margin-top:calc(3px * var(--s));">
                <button class="fx-mode-btn active" data-rev-mode="0" type="button">SPRING</button>
                <button class="fx-mode-btn" data-rev-mode="1" type="button">PLATE</button>
                <button class="fx-mode-btn" data-rev-mode="2" type="button">HALL</button>
              </div>
              <select id="sel-reverb-mode" aria-label="Reverb Mode" style="position:absolute;opacity:0;pointer-events:none;width:1px;height:1px;">
                <option value="0">Spring Tank</option>
                <option value="1">Studio Plate</option>
                <option value="2">Concert Hall</option>
              </select>
            </div>
          </div>
        </div>

        <div class="fx-hole-ctrl" style="left:53.95%;top:52.96%;">
          <div id="ctrl-reverbDecay"></div>
        </div>
        <div class="fx-hole-ctrl" style="left:63.98%;top:52.55%;">
          <div id="ctrl-reverbDamping"></div>
        </div>
        <div class="fx-hole-ctrl" style="left:73.94%;top:52.32%;">
          <div id="ctrl-reverbPreDelayMs"></div>
        </div>
        <div class="fx-hole-ctrl" style="left:83.91%;top:52.20%;">
          <div id="ctrl-reverbMix"></div>
        </div>
      </section>
    </div>
  `;

  const k = ctx.knobs;

  k.createHardwareSwitch(root.querySelector('#ctrl-chorusEnabled'), { id: 'chorusEnabled', label: 'CHORUS', onText: 'ON', offText: 'OFF', variant: 'toggle', defaultVal: 0, labelColor: '#e9edf4', hideCaption: true });
  k.createSpriteKnob(root.querySelector('#ctrl-chorusRateHz'), { id: 'chorusRateHz', label: 'RATE', sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(44px * var(--s))', showTicks: true, tickColor: 'rgba(220,228,240,0.34)', min: 0.1, max: 5.0, defaultVal: 0.75, step: 0.05, decimals: 2, unit: 'Hz', showSubValue: true, labelColor: '#e9edf4' });
  k.createSpriteKnob(root.querySelector('#ctrl-chorusDepth'),  { id: 'chorusDepth',  label: 'DEPTH',sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(44px * var(--s))', showTicks: true, tickColor: 'rgba(220,228,240,0.34)', min: 0,   max: 1.0, defaultVal: 0.45, step: 0.01, decimals: 2,            showSubValue: true, labelColor: '#e9edf4' });
  k.createSpriteKnob(root.querySelector('#ctrl-chorusMix'),    { id: 'chorusMix',    label: 'MIX',  sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(44px * var(--s))', showTicks: true, tickColor: 'rgba(220,228,240,0.34)', min: 0,   max: 1.0, defaultVal: 0.30, step: 0.01, decimals: 2,            showSubValue: true, labelColor: '#e9edf4' });

  k.createHardwareSwitch(root.querySelector('#ctrl-delayEnabled'),  { id: 'delayEnabled',  label: 'POWER',   onText: 'ON',  offText: 'OFF', variant: 'toggle', defaultVal: 0, labelColor: '#e4e8ee', hideCaption: true });
  k.createHardwareSwitch(root.querySelector('#ctrl-delayPingPong'), { id: 'delayPingPong', label: 'P-PONG',  onText: 'ON',  offText: 'ST',  variant: 'toggle', defaultVal: 1, labelColor: '#cfd5df' });

  const dlyReadout = root.querySelector('#delay-oled-ms');
  k.createSpriteKnob(root.querySelector('#ctrl-delayTimeMs'), {
    id: 'delayTimeMs', label: 'TIME', sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(44px * var(--s))', showTicks: true, tickColor: 'rgba(225,220,210,0.34)', min: 20, max: 1500, defaultVal: 380, step: 5, decimals: 0, unit: 'ms', showSubValue: true, labelColor: '#e4e8ee',
    formatValue: (v) => {
      const txt = `${Math.round(v)} ms`;
      if (dlyReadout) dlyReadout.textContent = txt;
      return txt;
    },
  });
  k.createSpriteKnob(root.querySelector('#ctrl-delayFeedback'), { id: 'delayFeedback', label: 'FEEDBACK', sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(44px * var(--s))', showTicks: true, tickColor: 'rgba(225,220,210,0.34)', min: 0,    max: 0.92,  defaultVal: 0.35, step: 0.01, decimals: 2,            showSubValue: true, labelColor: '#e4e8ee' });
  k.createSpriteKnob(root.querySelector('#ctrl-delayToneHz'),   { id: 'delayToneHz',   label: 'TAPE LPF', sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(44px * var(--s))', showTicks: true, tickColor: 'rgba(225,220,210,0.34)', min: 1500, max: 12000, defaultVal: 5200, step: 100,  decimals: 0, unit: 'Hz', showSubValue: true, labelColor: '#e4e8ee' });
  k.createSpriteKnob(root.querySelector('#ctrl-delayMix'),      { id: 'delayMix',      label: 'MIX',      sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(44px * var(--s))', showTicks: true, tickColor: 'rgba(225,220,210,0.34)', min: 0,    max: 1,     defaultVal: 0.22, step: 0.01, decimals: 2,            showSubValue: true, labelColor: '#e4e8ee' });

  k.createHardwareSwitch(root.querySelector('#ctrl-reverbEnabled'), { id: 'reverbEnabled', label: 'POWER', onText: 'ON', offText: 'OFF', variant: 'toggle', defaultVal: 1, labelColor: '#eef3fa', hideCaption: true });
  k.createSpriteKnob(root.querySelector('#ctrl-reverbDecay'),      { id: 'reverbDecay',      label: 'DECAY',   sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(48px * var(--s))', showTicks: true, tickColor: 'rgba(220,228,240,0.36)', min: 0.1, max: 0.95, defaultVal: 0.48, step: 0.01, decimals: 2,            showSubValue: true, labelColor: '#eef3fa' });
  k.createSpriteKnob(root.querySelector('#ctrl-reverbDamping'),    { id: 'reverbDamping',    label: 'DAMPING', sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(48px * var(--s))', showTicks: true, tickColor: 'rgba(220,228,240,0.36)', min: 0,   max: 1,    defaultVal: 0.40, step: 0.01, decimals: 2,            showSubValue: true, labelColor: '#eef3fa' });
  k.createSpriteKnob(root.querySelector('#ctrl-reverbPreDelayMs'), { id: 'reverbPreDelayMs', label: 'PRE-DLY', sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(48px * var(--s))', showTicks: true, tickColor: 'rgba(220,228,240,0.36)', min: 0,   max: 120,  defaultVal: 16,   step: 1,    decimals: 0, unit: 'ms', showSubValue: true, labelColor: '#eef3fa' });
  k.createSpriteKnob(root.querySelector('#ctrl-reverbMix'),        { id: 'reverbMix',        label: 'MIX',     sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(48px * var(--s))', showTicks: true, tickColor: 'rgba(220,228,240,0.36)', min: 0,   max: 1,    defaultVal: 0.16, step: 0.01, decimals: 2,            showSubValue: true, labelColor: '#eef3fa' });

  const revModeSel = root.querySelector('#sel-reverb-mode');
  const revBtns = root.querySelectorAll('[data-rev-mode]');
  const syncReverbMode = (modeVal) => {
    const m = Math.round(Number(modeVal) || 0);
    revModeSel.value = String(m);
    revBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.revMode) === m));
  };
  revBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const m = Number(b.dataset.revMode);
      syncReverbMode(m);
      ctx.setParam('reverbMode', m);
    });
  });
  revModeSel.addEventListener('change', () => {
    const m = Number(revModeSel.value);
    syncReverbMode(m);
    ctx.setParam('reverbMode', m);
  });
  k.registerCustom('reverbMode', syncReverbMode);
}
