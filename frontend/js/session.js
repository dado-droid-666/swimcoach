// Session View (date helpers come from utils.js: parseISODate, mondayISO,
// localISO, shiftISO, normDate — single source, local timezone, no UTC shift)

// Backend focus labels are English; translate the known terms for display.
const FOCUS_TERMS = {
    'Aerobic endurance': 'sess.f.aerobic',
    'Threshold development': 'sess.f.threshold',
    'Race pace specificity': 'sess.f.racePace',
    'Sharpening + Recovery': 'sess.f.sharpenRecovery',
    'Sharpening': 'sess.f.sharpen',
    'Competition': 'sess.f.competition',
    'General adaptation': 'sess.f.general',
    'Max strength': 'sess.f.maxStrength',
    'Power conversion': 'sess.f.power',
    'Mobility & recovery': 'sess.f.mobility',
    'Adaptive recovery (low feeling)': 'sess.f.adaptiveLow',
    'Adaptive recovery': 'sess.f.adaptive',
    'Legs + Hips': 'sess.f.legsHips',
    'Pull + Core': 'sess.f.pullCore',
    'Stamina': 'sess.f.stamina',
    'core & power': 'sess.f.corePower',
    'shoulder prehab': 'sess.f.prehab',
    'Split': 'sess.f.split',
    'General': 'sess.f.generalShort'
};

function focusText(text) {
    let out = tr(String(text || ''));
    Object.keys(FOCUS_TERMS).sort((a, b) => b.length - a.length).forEach(term => {
        out = out.split(term).join(t(FOCUS_TERMS[term]));
    });
    return out;
}

function effortLabel(n) {
    return n <= 4 ? t('eff.veryEasy') : n === 5 ? t('eff.easy') : n === 6 ? t('eff.moderate') : n === 7 ? t('eff.hard') : n === 8 ? t('eff.veryHard') : t('eff.max');
}

async function findNearestSessions(dateISO) {
    // Scan ±14 days for the closest days with sessions (for rest-day card)
    const prev = [];
    const next = [];
    const seen = new Set();
    for (let off = 1; off <= 14; off++) {
        for (const [arr, delta] of [[prev, -off], [next, off]]) {
            const iso = window.shiftISO ? shiftISO(dateISO, delta) : dateISO;
            const wk = mondayISO(iso);
            if (seen.has(wk)) continue;
            seen.add(wk);
            try {
                const plan = await api.getWeekPlan(wk);
                const has = (plan.swim_sessions || []).concat(plan.strength_sessions || [])
                    .some(s => s.date === iso);
                if (has) arr.push(iso);
            } catch { /* ignore offline weeks */ }
        }
        if (prev.length && next.length) break;
    }
    return { prev: prev[0] || null, next: next[0] || null };
}

async function renderSession(app, dateParam) {
    const todayISO = window.localISO ? localISO(new Date()) : new Date().toLocaleDateString('en-CA');
    const date = dateParam === 'today' ? todayISO : dateParam;

    let sessionData;
    try {
        if (dateParam === 'today') {
            sessionData = await api.getTodayPlan();
        } else {
            const weekPlan = await api.getWeekPlan(mondayISO(date));
            const key = window.normDate ? normDate(date) : date;
            sessionData = {
                swim: weekPlan.swim_sessions.find(s => (window.normDate ? normDate(s.date) : s.date) === key) || null,
                strength: weekPlan.strength_sessions.find(s => (window.normDate ? normDate(s.date) : s.date) === key) || null
            };
        }
    } catch (error) {
        app.showError(t('sess.loadFail'));
        return;
    }
    
    const sessionDate = parseISODate(date);
    const dayName = sessionDate.toLocaleDateString(currentLang === 'es' ? 'es-MX' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    const swim = sessionData.swim;
    const strength = sessionData.strength;
    const prevISO = window.shiftISO ? shiftISO(date, -1) : date;
    const nextISO = window.shiftISO ? shiftISO(date, 1) : date;
    
    const html = `
        <div class="session-view" style="max-width: 800px; margin: 0 auto;">
            <header style="margin-bottom: 1rem;">
                <div class="topbar"><a href="#/dashboard" class="secondary" style="text-decoration: none; font-size: 0.875rem;">← ${t('nav.dashboard')}</a><a href="#/week?start=${mondayISO(date)}" style="font-size: 0.875rem;">${t('bottom.week')} →</a></div>
                <h1 style="margin: 0.5rem 0 0;">${dayName}</h1>
                <p style="color: var(--muted-color); margin: 0;">${phaseLabel(swim?.phase_name || strength?.phase_name) || t('sess.training')} • ${t('sess.week')} ${swim?.week_relative || strength?.week_relative || '?'}</p>
            </header>

            <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem;">
                <button class="secondary" style="flex: 1;" onclick="location.hash='#/session?date=${prevISO}'">${t('sess.prevDay')}</button>
                <button class="secondary" style="flex: 1;" onclick="location.hash='#/session/today'">${t('sess.today')}</button>
                <button class="secondary" style="flex: 1;" onclick="location.hash='#/session?date=${nextISO}'">${t('sess.nextDay')}</button>
            </div>

            <div id="rest-day-slot"></div>
            
            <div class="tabs" style="display: flex; border-bottom: 1px solid var(--border-color); margin-bottom: 1.5rem;" role="tablist">
                <button role="tab" class="tab-btn ${swim ? 'active' : ''}" data-tab="swim" ${!swim ? 'disabled' : ''} onclick="switchTab('swim')">
                    ${t('sess.swimTab')} ${swim ? `<span class="badge">${swim.total_meters.toLocaleString()}m</span>` : ''}
                </button>
                <button role="tab" class="tab-btn ${!swim && strength ? 'active' : ''}" data-tab="strength" ${!strength ? 'disabled' : ''} onclick="switchTab('strength')">
                    ${t('sess.strengthTab')} ${strength ? `<span class="badge">${strength.exercises?.length || 0} ${t('sess.exShort')}</span>` : ''}
                </button>
            </div>
            
            ${(swim || strength) ? `<button class="big-btn" id="start-player-btn" style="margin-bottom: 1.5rem;">${t('sess.startGuided')}</button>` : ''}

            <div id="player-view" style="display: none;">
                <div class="topbar"><span class="brand">${t('sess.guidedBrand')}</span><span class="player-progress" id="player-progress"></span></div>
                <div class="progressbar-track"><div id="player-progress-bar" style="width: 0%;"></div></div>
                <div class="player-body" id="player-block"></div>
                <div class="rest-timer" id="rest-timer-wrap">
                    <div class="rest-timer-row">
                        <div id="timer-display">--:--</div>
                        <button id="timer-stop">${t('sess.stop')}</button>
                    </div>
                    <div class="timer-btns" id="timer-btns"></div>
                    <div class="timer-sound-hint">${t('sess.soundHint')}</div>
                </div>
                <div class="player-nav">
                    <button class="big-btn secondary" id="btn-anterior">←</button>
                    <button class="big-btn" id="btn-siguiente">${t('sess.next')}</button>
                </div>
                <button class="big-btn secondary" id="btn-exit-player">${t('sess.exitPlayer')}</button>
            </div>

            <div id="tab-content">
                ${swim ? renderSwimTab(swim) : ''}
                ${strength ? renderStrengthTab(strength) : ''}
            </div>
            
            ${app.state.tier === 'free' ? `
                <div class="ad-banner" style="margin-top: 2rem; text-align: center; min-height: 90px;">
                    <div style="font-size: 10px; color: var(--muted-color); text-transform: uppercase; letter-spacing: .08em;">${t('dash.ad')}</div>
                    <ins class="adsbygoogle"
                         style="display:block"
                          data-ad-client="ca-pub-4540036176937342"
                          data-ad-slot="2885278049"
                         data-ad-format="auto"
                         data-full-width-responsive="true"></ins>
                </div>
            ` : ''}
        </div>
    `;
    
    document.getElementById('app').innerHTML = html;
    
    // Show correct tab by default (null-safe: day may have only swim or only strength)
    const swimTab = document.getElementById('swim-tab');
    const strengthTab = document.getElementById('strength-tab');
    if (swimTab && strengthTab) {
        if (swim) {
            swimTab.style.display = 'block';
            strengthTab.style.display = 'none';
        } else {
            swimTab.style.display = 'none';
            strengthTab.style.display = 'block';
        }
    } else if (swimTab) {
        swimTab.style.display = 'block';
    } else if (strengthTab) {
        strengthTab.style.display = 'block';
    }

    wirePlayer(swim, strength);

    if (!swim && !strength) {
        renderRestDay(date);
    }

    if (window.maybeAutoTour) maybeAutoTour('session');
    if (window.refreshAds) setTimeout(window.refreshAds, 100);
}

async function renderRestDay(dateISO) {
    const slot = document.getElementById('rest-day-slot');
    if (!slot) return;
    slot.innerHTML = `
        <article class="card" style="margin-bottom: 1.5rem; text-align: center; padding: 2rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">😴</div>
            <h2 style="margin: 0 0 0.5rem;">${t('sess.restDay')}</h2>
            <p style="color: var(--muted-color); margin: 0 0 1rem;">${t('sess.restText')}</p>
            <div id="nearest-sessions" style="color: var(--muted-color); font-size: 0.875rem;">${t('sess.lookingNearby')}</div>
        </article>`;
    try {
        const { prev, next } = await findNearestSessions(dateISO);
        const box = document.getElementById('nearest-sessions');
        if (!box) return;
        if (!prev && !next) {
            box.textContent = t('sess.noNearby');
            return;
        }
        box.innerHTML = `
            <div style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap;">
                ${prev ? `<button class="secondary" onclick="location.hash='#/session?date=${prev}'">← ${prev}</button>` : ''}
                ${next ? `<button class="secondary" onclick="location.hash='#/session?date=${next}'">${next} →</button>` : ''}
            </div>`;
    } catch {
        const box = document.getElementById('nearest-sessions');
        if (box) box.textContent = '';
    }
}

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    const swimTab = document.getElementById('swim-tab');
    const strengthTab = document.getElementById('strength-tab');
    if (swimTab) swimTab.style.display = tab === 'swim' ? 'block' : 'none';
    if (strengthTab) strengthTab.style.display = tab === 'strength' ? 'block' : 'none';
}

function renderSwimTab(swim) {
    const paceStr = swim.main_set?.[0]?.target_pace_per_100 
        ? `${Math.floor(swim.main_set[0].target_pace_per_100 / 60)}:${String(swim.main_set[0].target_pace_per_100 % 60).padStart(2, '0')}/100m`
        : '—';
    
    return `
        <div id="swim-tab" style="display: block;">
            <article class="card" style="margin-bottom: 1rem;">
                <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <div>
                        <h2 style="margin: 0;">${t('sess.swimTitle')}</h2>
                        <p style="margin: 0; color: var(--muted-color);">${focusText(swim.focus)} • ${effortText(swim.rpe_target)}</p>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 1.5rem; font-weight: bold; color: var(--primary);">${swim.total_meters.toLocaleString()}m</div>
                        <div style="color: var(--muted-color); font-size: 0.875rem;">~${swim.estimated_duration_min} min</div>
                    </div>
                </header>
                
                <section style="margin-bottom: 1.5rem;">
                    <h3 style="margin: 0 0 0.5rem; color: var(--primary);">🏁 ${t('sess.warmup')} (${swim.warmup?.meters || 0}m)</h3>
                    ${swim.warmup?.drills?.length ? `
                        <ul style="margin: 0.5rem 0 0; padding-left: 1.5rem; color: var(--muted-color);">
                            ${swim.warmup.drills.map(d => `<li>${escapeHtml(tr(d))}</li>`).join('')}
                        </ul>
                        ${legendHtml(swim.warmup.legend)}
                    ` : `<p style="margin: 0; color: var(--muted-color);">${escapeHtml(swim.warmup?.description || '—')}</p>`}
                </section>
                
                <section style="margin-bottom: 1.5rem;">
                    <h3 style="margin: 0 0 0.5rem; color: var(--primary);">🎯 ${t('sess.mainSet')} (${swim.main_set?.reduce((sum, s) => sum + (s.meters || 0), 0) || 0}m)</h3>
                    <p style="margin: 0 0 0.5rem; font-size: 0.875rem; color: var(--muted-color);">${t('sess.targetPace')}: ~${swim.main_set?.[0]?.target_pace_per_100 ? formatPace(swim.main_set[0].target_pace_per_100) : '—'}</p>
                    
                    ${swim.main_set?.map((set, i) => {
                        const segments = Array.isArray(set.segments) ? set.segments : [];
                        const breakdown = segments.length > 1
                            ? segments.map(seg => {
                                const core = seg.distance
                                    ? `${seg.reps}×${seg.distance}m`
                                    : `${seg.minutes}min`;
                                return `${core}${seg.label ? ` ${tr(seg.label)}` : ''} = ${seg.meters}m`;
                            }).join(' · ')
                            : '';
                        const setTotal = set.meters || (set.reps && set.distance ? set.reps * set.distance : 0);
                        return `
                        <article class="card" style="margin-bottom: 0.75rem; padding: 1rem;">
                            <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                <h4 style="margin: 0;">${t('sess.set')} ${i + 1}: ${escapeHtml(tr(set.description))}</h4>
                                <span style="background: var(--primary-background); color: var(--primary); padding: 0.125rem 0.5rem; border-radius: 9999px; font-size: 0.75rem;">${set.css_zone || set.intensity_zone || 'Z2'}</span>
                            </header>
                            ${breakdown ? `<p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: var(--muted-color);">${breakdown}</p>` : ''}
                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0.5rem; font-size: 0.875rem; color: var(--muted-color);">
                                <div><strong>${t('sess.setTotal')}: ${setTotal}m</strong> ${escapeHtml(tr(set.stroke || ''))}</div>
                                <div>${t('sess.rest')}: ${set.rest_seconds}s</div>
                                <div>${t('sess.pace')}: ${set.target_pace_per_100 ? formatPace(set.target_pace_per_100) : '—'}</div>
                                <div style="white-space: nowrap;">${t('sess.equipment')}: ${escapeHtml(equipmentLabel(set.equipment))}</div>
                                ${set.target_spm ? `<div style="grid-column: 1 / -1;">${rateText(set)}</div>` : ''}
                            </div>
                            ${zoneGuideHtml(set.css_zone || set.intensity_zone)}
                            ${set.notes ? `<p style="margin: 0.5rem 0 0; font-size: 0.875rem; color: var(--muted-color);">${escapeHtml(tr(set.notes))}</p>` : ''}
                        </article>
                    `;
                    }).join('') || `<p style="color: var(--muted-color);">${t('sess.noSets')}</p>`}
                </section>
                
                <section>
                    <h3 style="margin: 0 0 0.5rem; color: var(--primary);">🧘 ${t('sess.cooldown')} (${swim.cooldown?.meters || 0}m)</h3>
                    ${swim.cooldown?.lines?.length ? `
                        <ul style="margin: 0.5rem 0 0; padding-left: 1.5rem; color: var(--muted-color);">
                            ${swim.cooldown.lines.map(l => `<li>${escapeHtml(tr(l))}</li>`).join('')}
                        </ul>
                        ${legendHtml(swim.cooldown.legend)}
                    ` : `<p style="margin: 0; color: var(--muted-color);">${escapeHtml(swim.cooldown?.description || '—')}</p>`}
                </section>
                
                <div style="margin-top: 2rem; display: flex; gap: 1rem;">
                    <button class="primary" onclick="completeSession('swim')">${t('sess.markComplete')}</button>
                    <button class="secondary" onclick="logFeedback('swim')">${t('sess.logFeedbackBtn')}</button>
                </div>
            </div>
        </div>
    `;
}

function renderStrengthTab(strength) {
    return `
        <div id="strength-tab" style="display: none;">
            <article class="card" style="margin-bottom: 1rem;">
                <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <div>
                        <h2 style="margin: 0;">${t('sess.strengthTitle')}</h2>
                        <p style="margin: 0; color: var(--muted-color);">${focusText(strength.focus)} • ${strength.exercises?.length || 0} ${t('sess.exercises')}</p>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 1.5rem; font-weight: bold; color: var(--warning-color);">${strength.estimated_duration_min} min</div>
                        <div style="color: var(--muted-color); font-size: 0.875rem;">${t('sess.estimated')}</div>
                    </div>
                </header>
                
                <p style="margin: 0 0 0.75rem; font-size: 0.8rem; color: var(--muted-color);">${t('sess.rpeLegend')}</p>
                ${strength.exercises?.map((ex, i) => `
                    <article class="card" style="margin-bottom: 0.75rem; padding: 1rem;">
                        <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <div>
                                <h4 style="margin: 0;">${escapeHtml(tr(ex.name))}</h4>
                                <a href="${demoUrl(ex.name)}" target="_blank" rel="noopener" style="font-size: 0.8rem;">${t('sess.watchDemo')}</a>
                            </div>
                            <span style="background: var(--warning-background); color: var(--warning-color); padding: 0.125rem 0.5rem; border-radius: 9999px; font-size: 0.75rem; white-space: nowrap;">RPE ${ex.rpe}</span>
                        </header>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 0.5rem; font-size: 0.875rem; color: var(--muted-color);">
                            <div><strong>${ex.sets} ${t('sess.sets')}</strong> × ${ex.reps || ex.duration + 's'}</div>
                            <div>${t('sess.rest')}: ${ex.rest}s</div>
                            ${explainTempo(ex.tempo) ? `<div style="grid-column: 1 / -1;">${t('sess.tempo')}: ${explainTempo(ex.tempo)}</div>` : ''}
                            <div style="grid-column: 1 / -1;">${rpeText(ex.rpe)}</div>
                        </div>
                        ${ex.progression ? `<p style="margin: 0.5rem 0 0; font-size: 0.875rem; color: var(--muted-color);">${t('sess.progression')}: ${prettyProgression(ex.progression)}</p>` : ''}
                    </article>
                `).join('') || `<p style="color: var(--muted-color);">${t('sess.noExercises')}</p>`}
                
                <div style="margin-top: 2rem; display: flex; gap: 1rem;">
                    <button class="primary" onclick="completeSession('strength')">${t('sess.markComplete')}</button>
                    <button class="secondary" onclick="logFeedback('strength')">${t('sess.logFeedbackBtn')}</button>
                </div>
            </div>
        </div>
    `;
}

function formatPace(seconds) {
    if (!seconds) return '—';
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${String(sec).padStart(2, '0')}/100m`;
}

function effortText(rpe) {
    const n = Number(rpe) || 0;
    return t('sess.effortText', { label: effortLabel(n), n });
}

// Plain-language helpers for athletes training without a coach.
const ZONE_GUIDE = {
    Z1: { rpe: '2–3', hr: [50, 60], feel: 'zone.Z1' },
    Z2: { rpe: '4–5', hr: [60, 70], feel: 'zone.Z2' },
    Z3: { rpe: '6–7', hr: [70, 80], feel: 'zone.Z3' },
    Z4: { rpe: '8–9', hr: [80, 90], feel: 'zone.Z4' },
    Z5: { rpe: '9–10', hr: [90, 100], feel: 'zone.Z5' }
};

function zoneBpm(hr) {
    const age = window.app && window.app.state.profile ? window.app.state.profile.edad : null;
    if (!age) return null;
    const max = 208 - 0.7 * age;
    return `${Math.round(max * hr[0] / 100)}–${Math.round(max * hr[1] / 100)}`;
}

function zoneGuideHtml(zone) {
    const g = ZONE_GUIDE[zone];
    if (!g) return '';
    const bpm = zoneBpm(g.hr);
    const hrText = bpm ? t('sess.hrEst', { bpm }) : t('sess.addAge');
    return `<p style="margin: 0.5rem 0 0; font-size: 0.875rem; color: var(--muted-color);">${t('sess.effortOf', { rpe: g.rpe })} · ${t(g.feel)} · ${hrText}</p>`;
}

function strokesPer25(spm, paceSec) {
    if (!spm || !paceSec) return null;
    return Math.round(spm * paceSec * 0.25 / 60);
}

function rateText(set) {
    const spm = set.stroke_rate_spm || set.target_spm;
    const base = `${t('sess.targetRate')}: <strong>${spm} ${t('sess.strokesMin')}</strong> ${t('sess.bothArms')}`;
    if (set.stroke_rate_spm) {
        return `${base}<br><span style="font-size: 0.8rem;">${t('sess.metroNote', { spm })}</span>`;
    }
    const count = strokesPer25(spm, set.target_pace_per_100);
    return `${base}${count ? `<br><span style="font-size: 0.8rem;">${t('sess.noMetro', { count: `<strong>${count}</strong>` })}</span>` : ''}`;
}

function equipmentLabel(list) {
    const items = (list || []).map(e => I18N[currentLang]['prof.eq.' + e] ? t('prof.eq.' + e) : e);
    return items.length ? items.join(', ') : t('sess.noEquipment');
}

function legendHtml(items) {
    if (!items || !items.length) return '';
    return `<ul style="margin: 0.5rem 0 0; padding-left: 1.25rem; font-size: 0.8rem; color: var(--muted-color);">${items.map(raw => {
        const line = tr(raw);
        const i = line.indexOf(':');
        return i > 0
            ? `<li><strong>${escapeHtml(line.slice(0, i))}:</strong> ${escapeHtml(line.slice(i + 1).trim())}</li>`
            : `<li>${escapeHtml(line)}</li>`;
    }).join('')}</ul>`;
}

const TEMPO_WORDS = {
    hold: 'tempo.hold', slow: 'tempo.slow', controlled: 'tempo.controlled',
    very_slow: 'tempo.verySlow', explosive: 'tempo.explosive', fast: 'tempo.fast'
};

function explainTempo(code) {
    if (!code) return null;
    if (/^[0-9X]{4}$/i.test(code)) {
        const [down, bottom, up, top] = code.toUpperCase().split('');
        return [
            down === 'X' ? t('tempo.lowerFast') : t('tempo.lowering', { s: down }),
            bottom === '0' ? t('tempo.noPauseBottom') : t('tempo.pauseBottom', { s: bottom }),
            up === 'X' ? t('tempo.liftExplosive') : t('tempo.lifting', { s: up }),
            top === '0' ? t('tempo.noPauseTop') : t('tempo.pauseTop', { s: top })
        ].join(' · ');
    }
    return TEMPO_WORDS[code] ? t(TEMPO_WORDS[code]) : code.replace(/_/g, ' ');
}

function prettyProgression(text) {
    return text.replace(/90_90/g, '90/90').split(' → ')
        .map(part => focusText(progPart(part)).replace(/^\w/, c => c.toUpperCase()))
        .join(' → ');
}

function rpeText(rpe) {
    const n = Number(rpe) || 0;
    return t('sess.rpeText', { rpe: n, reserve: Math.max(0, 10 - n) });
}

function demoUrl(name) {
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' exercise how to #shorts')}`;
}

// ---------- Guided player (fused from entrenamiento-app) ----------
let _player = null;
let _timerId = null;
let _timerLeft = 0;

function buildPlayerBlocks(swim, strength) {
    const blocks = [];
    if (swim) {
        if (swim.warmup) blocks.push({ kind: 'swim', tag: t('sess.warmup'), title: `${t('sess.warmup')} · ${swim.warmup.meters || 0}m`, desc: tr(swim.warmup.description) || t('sess.easySwim'), sub: (swim.warmup.drills || []).map(d => tr(d)).join(' · ') });
        (swim.main_set || []).forEach((s, i) => {
            const segments = Array.isArray(s.segments) ? s.segments : [];
            const breakdown = segments.map(seg => {
                const core = seg.distance
                    ? `${seg.reps}×${seg.distance}m`
                    : `${seg.minutes}min`;
                return `${core}${seg.label ? ` ${tr(seg.label)}` : ''} = ${seg.meters}m`;
            }).join(' · ');
            blocks.push({
                kind: 'swim', tag: `${t('sess.mainSetTag', { i: i + 1, n: swim.main_set.length })}${s.css_zone ? ` · ${s.css_zone}` : ''}`,
                title: tr(s.description) || `${t('sess.set')} ${i + 1}`,
                desc: breakdown || `${t('sess.setTotalShort')} ${s.meters || 0}m`,
                sub: [`${t('sess.rest')} ${s.rest_seconds || 0}s`, s.target_pace_per_100 ? `${t('sess.pace')} ${formatPace(s.target_pace_per_100)}` : null, (s.equipment || []).length ? `${t('sess.gear')}: ${equipmentLabel(s.equipment)}` : null, (s.stroke_rate_spm || s.target_spm) ? `${t('sess.targetRate')} ${s.stroke_rate_spm || s.target_spm} ${t('sess.strokesMin')} ${t('sess.bothArms')}` : null, s.notes ? tr(s.notes) : null].filter(Boolean).join(' · ')
            });
        });
        if (swim.cooldown) blocks.push({ kind: 'swim', tag: t('sess.cooldown'), title: `${t('sess.cooldown')} · ${swim.cooldown.meters || 0}m`, desc: tr(swim.cooldown.description) || t('eff.veryEasy') });
    }
    if (strength) {
        (strength.exercises || []).forEach((ex, i) => {
            blocks.push({
                kind: 'strength', tag: `${t('sess.exerciseTag')} ${i + 1}/${strength.exercises.length}`,
                title: tr(ex.name), desc: `${ex.sets} ${t('sess.sets')} × ${ex.reps || (ex.duration + 's')}`,
                sub: [`${t('sess.rest')} ${ex.rest || 60}s`, explainTempo(ex.tempo) ? `${t('sess.tempo')}: ${explainTempo(ex.tempo)}` : null, rpeText(ex.rpe), ex.progression ? `${t('sess.progression')}: ${prettyProgression(ex.progression)}` : null].filter(Boolean).join(' · '),
                rest: ex.rest || 60
            });
        });
    }
    return blocks;
}

function renderPlayerBlock() {
    const total = _player.blocks.length;
    const b = _player.blocks[_player.idx];
    document.getElementById('player-progress').textContent = `${t('sess.blockOf', { i: _player.idx + 1, n: total })}${_player.mlLabel ? ` · ${_player.mlLabel}` : ''}`;
    document.getElementById('player-progress-bar').style.width = `${((_player.idx + 1) / total) * 100}%`;
    document.getElementById('player-block').innerHTML = `
        <div class="block-title">${b.kind === 'swim' ? '🏊' : '💪'} ${b.tag}</div>
        <div class="block-desc">${b.title}</div>
        <div style="color: var(--muted-color); font-size: 15px;">${b.desc || ''}</div>
        ${b.sub ? `<div style="color: var(--muted-color); font-size: 13px; margin-top: 8px;">${b.sub}</div>` : ''}
    `;
    document.getElementById('btn-anterior').disabled = _player.idx === 0;
    document.getElementById('btn-siguiente').textContent = _player.idx === total - 1 ? t('sess.finish') : t('sess.next');
    setupRestTimer(b.kind === 'strength' ? (b.rest || 60) : 0);
}

function setupRestTimer(suggested) {
    stopTimer();
    const wrap = document.getElementById('rest-timer-wrap');
    const btns = document.getElementById('timer-btns');
    if (!wrap || !btns) return;
    if (!suggested) { wrap.classList.remove('open'); btns.innerHTML = ''; return; }
    wrap.classList.add('open');
    const presets = [15, 30, 45, 60, 90, 120];
    btns.innerHTML = '';
    presets.forEach(sec => {
        const b = document.createElement('button');
        b.className = 'timer-btn' + (sec === suggested ? ' suggested' : '');
        b.textContent = sec >= 60 ? `${sec / 60}m` : `${sec}s`;
        b.addEventListener('click', () => startTimer(sec));
        btns.appendChild(b);
    });
    document.getElementById('timer-display').textContent = t('sess.rest');
    document.getElementById('timer-stop').onclick = stopTimer;
}

function startTimer(seconds) {
    stopTimer();
    _timerLeft = seconds;
    const disp = document.getElementById('timer-display');
    const tick = () => {
        const m = Math.floor(_timerLeft / 60);
        const s = _timerLeft % 60;
        disp.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        if (_timerLeft <= 0) { stopTimer(); beep(); flashScreen(3); disp.textContent = t('sess.go'); return; }
        _timerLeft -= 1;
        _timerId = setTimeout(tick, 1000);
    };
    tick();
}

function stopTimer() {
    if (_timerId) { clearTimeout(_timerId); _timerId = null; }
}

function beep() {
    try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        [0, 0.25, 0.5].forEach((t, i) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.connect(g); g.connect(ctx.destination);
            o.frequency.value = i === 2 ? 880 : 660;
            o.start(ctx.currentTime + t);
            o.stop(ctx.currentTime + t + 0.2);
        });
    } catch (e) { /* silent devices fall back to flash */ }
}

async function finishPlayer() {
    const hasSwim = _player.blocks.some(b => b.kind === 'swim');
    const hasStrength = _player.blocks.some(b => b.kind === 'strength');
    const isPro = window.app && window.app.state.tier === 'pro';
    const items = await openExerciseLog(_player.swimRef, _player.strengthRef, isPro);
    if (items === null && !isPro) return; // free must log effort
    const today = window.localISO ? localISO(new Date()) : new Date().toLocaleDateString('en-CA');
    try {
        if (items && items.length) {
            await api.submitExerciseLogs(items.map(it => ({
                date: today,
                session_type: it.session_type,
                exercise_name: it.name,
                weight_kg: it.weight === '' || it.weight == null ? null : parseFloat(it.weight),
                reps: it.reps || null,
                time_seg: it.time_seg != null ? it.time_seg : null,
                effort: it.effort || null,
            })));
        }
        const avg = (arr) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
        const swimEff = items ? avg(items.filter(i => i.session_type === 'swim' && i.effort).map(i => i.effort)) : null;
        const strEff = items ? avg(items.filter(i => i.session_type === 'strength' && i.effort).map(i => i.effort)) : null;
        const meters = items ? items.filter(i => i.session_type === 'swim').reduce((a, i) => a + (parseInt(i.meters) || 0), 0) || null : null;
        await api.submitFeedback({
            date: today,
            swim_completed: hasSwim,
            strength_completed: hasStrength,
            swim_feeling: swimEff,
            strength_feeling: strEff,
            swim_completed_meters: meters,
            comments: ''
        });
        window.app.showSuccess(items ? t('sess.savedFeedback') : t('sess.markedComplete'));
        exitPlayer();
    } catch (err) {
        window.app.showError(err.message || t('sess.saveFail'));
    }
}

// Per-exercise log modal (bottom-sheet). Free: effort 1-5 mandatory per
// item to finish. Pro: Skip button visible, weight/reps always optional.
// Resolves with items array, null on skip, or null on dismiss (free blocks).
function openExerciseLog(swim, strength, isPro) {
    return new Promise((resolve) => {
        const overlay = document.getElementById('exlog-overlay');
        if (!overlay) { resolve([]); return; }
        const items = [];
        if (strength && strength.exercises) {
            strength.exercises.forEach(ex => items.push({
                session_type: 'strength', name: ex.name,
                weight: '', reps: ex.reps || '', time_seg: ex.duration || null, effort: 0,
            }));
        }
        if (swim) {
            items.push({
                session_type: 'swim', name: `${t('sess.swimLogName')} — ${focusText(swim.focus) || t('sess.session')}`,
                meters: swim.total_meters || null, effort: 0,
            });
        }
        if (!items.length) { resolve([]); return; }
        let idx = 0;
        const title = document.getElementById('exlog-title');
        const prog = document.getElementById('exlog-progress');
        const body = document.getElementById('exlog-body');
        const err = document.getElementById('exlog-error');
        const nextBtn = document.getElementById('exlog-next');
        const backBtn = document.getElementById('exlog-back');
        const skipBtn = document.getElementById('exlog-skip');
        const labels = [t('log.terrible'), t('log.poor'), t('log.okay'), t('log.good'), t('log.excellent')];
        const emojis = ['😩', '😕', '😐', '🙂', '🤩'];
        skipBtn.style.display = isPro ? 'block' : 'none';

        const cleanup = (val) => {
            overlay.classList.remove('open');
            overlay.setAttribute('aria-hidden', 'true');
            nextBtn.onclick = backBtn.onclick = skipBtn.onclick = null;
            resolve(val);
        };
        const render = () => {
            const it = items[idx];
            err.style.display = 'none';
            prog.textContent = `${t('sess.exerciseOf', { i: idx + 1, n: items.length })}${isPro ? ` ${t('sess.proSkippable')}` : ''}`;
            title.textContent = it.name;
            const eBtns = labels.map((lb, i) => `
                <button class="esfuerzo-btn ${it.effort === i + 1 ? 'selected' : ''}" data-v="${i + 1}">
                    <span class="emoji">${emojis[i]}</span><span>${i + 1} · ${lb}</span>
                </button>`).join('');
            body.innerHTML = `
                ${it.session_type === 'strength' ? `
                    <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
                        <label style="flex: 1; font-size: 12px; color: var(--muted-color);">${t('log.weight')}<input id="exlog-weight" type="number" min="0" step="0.5" value="${it.weight}" style="width: 100%; margin-top: 4px;"></label>
                        <label style="flex: 1; font-size: 12px; color: var(--muted-color);">${t('log.reps')}<input id="exlog-reps" type="text" value="${it.reps || ''}" style="width: 100%; margin-top: 4px;"></label>
                    </div>` : `
                    <div style="margin-bottom: 0.75rem;">
                        <label style="font-size: 12px; color: var(--muted-color);">${t('log.meters')}<input id="exlog-meters" type="number" min="0" step="25" value="${it.meters || ''}" style="width: 100%; margin-top: 4px;"></label>
                    </div>`}
                <p style="font-size: 13px; color: var(--muted-color); margin: 0 0 8px;">${t('log.howFelt')}${isPro ? ` ${t('log.unlessSkipped')}` : ''}</p>
                <div class="esfuerzo-opciones">${eBtns}</div>`;
            body.querySelectorAll('.esfuerzo-btn').forEach(b => b.addEventListener('click', () => {
                it.effort = parseInt(b.dataset.v);
                err.style.display = 'none';
                body.querySelectorAll('.esfuerzo-btn').forEach(x => x.classList.toggle('selected', x === b));
            }));
            backBtn.disabled = idx === 0;
            backBtn.style.opacity = idx === 0 ? 0.35 : 1;
            nextBtn.textContent = idx === items.length - 1 ? t('sess.finish') : t('sess.next');
        };
        const stash = () => {
            const it = items[idx];
            if (it.session_type === 'strength') {
                const w = document.getElementById('exlog-weight');
                const r = document.getElementById('exlog-reps');
                if (w) it.weight = w.value;
                if (r) it.reps = r.value;
            } else {
                const m = document.getElementById('exlog-meters');
                if (m) it.meters = m.value;
            }
        };
        nextBtn.onclick = () => {
            stash();
            if (!items[idx].effort) { err.style.display = 'block'; return; }
            if (idx < items.length - 1) { idx += 1; render(); }
            else cleanup(items);
        };
        backBtn.onclick = () => { stash(); if (idx > 0) { idx -= 1; render(); } };
        skipBtn.onclick = () => cleanup(null);
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        render();
    });
}

function exitPlayer() {
    stopTimer();
    _player = null;
    document.getElementById('player-view').style.display = 'none';
    document.getElementById('tab-content').style.display = 'block';
    const btn = document.getElementById('start-player-btn');
    if (btn) btn.style.display = 'block';
}

// ---------- ML load suggestion (Model 2, applied softly) ----------
function scaleReps(reps, factor) {
    if (reps == null) return reps;
    return String(reps).replace(/\d+/g, n => Math.max(1, Math.round(parseInt(n, 10) * factor)));
}

async function enrichStrengthWithMl(strength) {
    if (!strength || !strength.exercises) return { label: null };
    if (!window.combinedSuggestion) return { label: null };
    try {
        const [hist, stats] = await Promise.all([
            api.getFeedbackHistory(1, 10).catch(() => ({ items: [] })),
            api.getStatsSummary().catch(() => null),
        ]);
        const items = (hist.items || []).slice().reverse(); // oldest -> newest
        const efforts = items.flatMap(f => [f.swim_feeling, f.strength_feeling].filter(v => v != null));
        const last3 = efforts.slice(-3);
        const avg3 = last3.length ? last3.reduce((a, b) => a + b, 0) / last3.length : 3;
        const prev3 = efforts.slice(-6, -3);
        const prevAvg = prev3.length ? prev3.reduce((a, b) => a + b, 0) / prev3.length : avg3;
        const tierA = window.getTierAssessment ? getTierAssessment() : null;
        const features = {
            tier: tierA ? tierA.tier : 2,
            esfuerzo_promedio_3: avg3,
            tendencia_esfuerzo: avg3 - prevAvg,
            adherencia_reciente: stats ? stats.completion_rate : 0.7,
            semana_plan: Math.abs(strength.week_relative || 0),
        };
        const recentHistory = items.map(f => !!(f.swim_completed || f.strength_completed));
        const { factor, source, reason } = combinedSuggestion(features, recentHistory);
        const isMl = source && !String(source).includes('conservative') && !String(source).includes('heuristic');
        strength.exercises.forEach(ex => {
            ex.reps = scaleReps(ex.reps, factor);
            ex.ml_factor = Math.round(factor * 100) / 100;
        });
        return { label: isMl ? `ML ×${factor.toFixed(2)}` : `${t('sess.coachCall')} ×${factor.toFixed(2)}${reason ? ` (${reason})` : ''}` };
    } catch {
        return { label: null };
    }
}

function wirePlayer(swim, strength) {
    const startBtn = document.getElementById('start-player-btn');
    if (!startBtn) return;
    startBtn.addEventListener('click', async () => {
        startBtn.disabled = true;
        startBtn.textContent = t('sess.loadingMl');
        try {
            const ml = await withTimeout(enrichStrengthWithMl(strength), 8000);
            _player = { blocks: buildPlayerBlocks(swim, strength), idx: 0, mlLabel: ml.label, swimRef: swim, strengthRef: strength };
            if (!_player.blocks.length) { window.app.showError(t('sess.noBlocks')); return; }
            document.getElementById('tab-content').style.display = 'none';
            startBtn.style.display = 'none';
            document.getElementById('player-view').style.display = 'block';
            renderPlayerBlock();
        } catch (err) {
            console.error('[player] start failed:', err);
            window.app.showError(t('sess.startFail'));
            exitPlayer();
        } finally {
            startBtn.disabled = false;
            startBtn.textContent = t('sess.startGuided');
        }
    });
    document.getElementById('btn-anterior').addEventListener('click', () => {
        try {
            if (_player && _player.idx > 0) { _player.idx -= 1; renderPlayerBlock(); }
        } catch (err) {
            console.error('[player] prev failed:', err);
            window.app.showError(t('sess.backFail'));
        }
    });
    document.getElementById('btn-siguiente').addEventListener('click', () => {
        try {
            if (!_player) return;
            if (_player.idx < _player.blocks.length - 1) { _player.idx += 1; renderPlayerBlock(); }
            else finishPlayer().catch(err => {
                console.error('[player] finish failed:', err);
                window.app.showError(t('sess.finishFail'));
            });
        } catch (err) {
            console.error('[player] next failed:', err);
            window.app.showError(t('sess.nextFail'));
        }
    });
    document.getElementById('btn-exit-player').addEventListener('click', exitPlayer);
}

function withTimeout(promise, ms) {
    return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('ML timeout')), ms)),
    ]);
}

async function completeSession(type) {
    const date = window.localISO ? localISO(new Date()) : new Date().toLocaleDateString('en-CA');
    const data = {
        date,
        swim_completed: type === 'swim',
        strength_completed: type === 'strength',
        comments: ''
    };
    try {
        if (type === 'swim') {
            const swimTab = document.querySelector('#swim-tab');
            const metersText = swimTab ? swimTab.textContent.match(/([\d,]+)m/) : null;
            if (metersText) data.swim_completed_meters = parseInt(metersText[1].replace(/,/g, ''), 10) || null;
            data.swim_feeling = 4;
        } else {
            data.strength_feeling = 4;
        }
        await api.submitFeedback(data);
        window.app.showSuccess(type === 'swim' ? t('sess.swimDone') : t('sess.strengthDone'));
    } catch (err) {
        window.app.showError(err.message || t('sess.completeFail'));
    }
}

function logFeedback(type) {
    const today = window.localISO ? localISO(new Date()) : new Date().toLocaleDateString('en-CA');
    window.location.hash = `#/feedback?date=${today}&type=${type}`;
}

// Export
window.renderSession = renderSession;
window.switchTab = switchTab;
window.completeSession = completeSession;
window.logFeedback = logFeedback;
