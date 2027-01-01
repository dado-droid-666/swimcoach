// Macrocycle View
async function renderMacrocycle(app) {
    if (!app.state.macrocycle) {
        const html = `
            <div style="max-width: 600px; margin: 2rem auto; text-align: center;">
                <h1>${t('mc.title')}</h1>
                <p style="color: var(--muted-color);">${t('mc.none')}</p>
                <a href="#/onboarding?step=4" class="primary" style="margin-top: 1rem; display: inline-block;">${t('mc.setGoal')}</a>
            </div>
        `;
        document.getElementById('app').innerHTML = html;
        return;
    }
    
    const macro = app.state.macrocycle;
    const competition = app.state.competition;
    
    const html = `
        <div class="macrocycle-view" style="max-width: 1000px; margin: 0 auto;">
            <header style="margin-bottom: 2rem;">
                <h1 style="margin: 0 0 0.25rem; font-size: clamp(1.4rem, 6vw, 2rem);">${t('mc.title')}</h1>
                <p style="color: var(--muted-color); margin: 0 0 1rem;">
                    ${competition.competition_type === 'pool' ? t('dash.pool') : t('dash.openWater')} • ${competition.competition_date} • ${t('mc.weeks', { n: macro.total_weeks })}
                </p>
                <button class="big-btn secondary" id="new-plan-btn" title="${t('mc.newPlanTip')}">${t('mc.newPlan')}</button>
            </header>
            
            <!-- Phase Timeline -->
            <section style="margin-bottom: 2rem;">
                <h2 style="margin-bottom: 1rem;">${t('mc.timeline')}</h2>
                
                <div class="timeline" style="position: relative; padding-left: 2rem;">
                    <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: var(--border-color);"></div>
                    
                    ${macro.phases.map((phase, i) => `
                        <div class="timeline-item card week-card" style="position: relative; padding-bottom: 1.5rem; margin-bottom: 12px;">
                            <div style="position: absolute; left: -2.5rem; top: 0.25rem; width: 1rem; height: 1rem; border-radius: 50%; background: ${app.getPhaseColor(phase.name)}; border: 2px solid white; box-shadow: 0 0 0 2px ${app.getPhaseColor(phase.name)};"></div>
                            
                            <div style="margin-left: 1rem;">
                                <div class="week-card-top" style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                                    <span class="fase-badge" style="background: ${app.getPhaseColor(phase.name)}; color: white; padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: bold;">${t('phase.' + phase.name)}</span>
                                    <span class="week-dates" style="color: var(--muted-color); font-size: 13px;">${t('mc.weeksRange', { a: Math.abs(phase.start_week), b: Math.abs(phase.end_week), n: phase.end_week - phase.start_week + 1 })}</span>
                                </div>
                                <div style="display: flex; gap: 1.5rem; font-size: 0.875rem; color: var(--muted-color); margin-bottom: 0.5rem;">
                                    <span>🏊 ${focusText(phase.swim_focus)}</span>
                                    <span>💪 ${focusText(phase.strength_focus)}</span>
                                    <span>${t('mc.vol', { x: phase.swim_volume_mult })}</span>
                                    <span>${t('mc.str', { n: phase.strength_days })}</span>
                                </div>
                                
                                <!-- Week bars -->
                                <div style="display: flex; gap: 4px; margin-top: 0.5rem; overflow-x: auto; padding-bottom: 0.25rem;">
                                    ${Array.from({length: phase.end_week - phase.start_week + 1}, (_, j) => {
                                        const week = phase.start_week + j;
                                        const isCurrent = week === getCurrentWeek(app);
                                        const when = week < 0 ? t('mc.weeksOut', { n: Math.abs(week) }) : week === 0 ? t('mc.raceWeek') : t('mc.weeksPost', { n: week });
                                        return `
                                            <div class="week-bar" style="flex: 1; min-width: 40px; height: 24px; background: ${app.getPhaseColor(phase.name)}; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; color: white; font-weight: bold; ${isCurrent ? 'box-shadow: 0 0 0 2px ' + app.getPhaseColor(phase.name) : ''}" 
                                                 title="${t('mc.weekN', { n: Math.abs(week) })} (${when})"
                                                 onclick="viewWeek(${week})">
                                                W${Math.abs(week)}
                                            </div>
                                        `;
                                    }).join('')}
                                </div>
                                <div class="week-progress-bar"><div style="width: ${phaseProgress(phase, app)}%; background: ${app.getPhaseColor(phase.name)};"></div></div>
                                <div class="week-progress-txt">${phaseProgressLabel(phase, app)}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </section>
            
            <!-- Key Metrics -->
            <section style="margin-bottom: 2rem;">
                <h2>${t('mc.metrics')}</h2>
                <div class="grid" style="margin-bottom: 1rem;">
                    <article class="card">
                        <h3 style="margin: 0 0 0.5rem; font-size: 0.875rem; color: var(--muted-color);">${t('mc.totalWeeks')}</h3>
                        <div style="font-size: 2rem; font-weight: bold;">${macro.total_weeks}</div>
                    </article>
                    <article class="card">
                        <h3 style="margin: 0 0 0.5rem; font-size: 0.875rem; color: var(--muted-color);">${t('mc.peakVol')}</h3>
                        <div style="font-size: 2rem; font-weight: bold; color: var(--primary);">${calculatePeakVolume(macro)}m</div>
                    </article>
                    <article class="card">
                        <h3 style="margin: 0 0 0.5rem; font-size: 0.875rem; color: var(--muted-color);">${t('mc.taperStarts')}</h3>
                        <div style="font-size: 2rem; font-weight: bold;">${t('mc.weeksOut', { n: Math.abs(getTaperStart(macro)) })}</div>
                    </article>
                </div>
            </section>
        </div>
    `;
    
    document.getElementById('app').innerHTML = html;
    document.getElementById('new-plan-btn').addEventListener('click', startNewPlan);
}

async function startNewPlan(e) {
    if (e) e.preventDefault();
    const ok = confirm(t('mc.resetConfirm'));
    if (!ok) return;
    try {
        await api.resetTraining();
        try { localStorage.removeItem('onboarding_data'); } catch { /* noop */ }
        await window.app.loadCompetition();
        await window.app.loadMacrocycle();
        window.app.showSuccess(t('mc.resetOk'));
        setTimeout(() => { window.location.hash = '#/onboarding?step=4'; }, 600);
    } catch (err) {
        window.app.showError(err.message || t('mc.resetFail'));
    }
}

// Exact plan anchor: backend weeks start at (race - total_weeks*7) and run
// 7 days each, so week w starts at base + (w+total)*7. The view strip shows
// the Monday of that block. Never estimate from "today".
function planBase() {
    const app = window.app;
    if (!app || !app.state.competition || !app.state.competition.competition_date
        || !app.state.macrocycle || !app.state.macrocycle.total_weeks) return null;
    const c = app.state.competition.competition_date;
    const base = new Date(parseInt(c.slice(0, 4)), parseInt(c.slice(5, 7)) - 1, parseInt(c.slice(8, 10)));
    base.setDate(base.getDate() - app.state.macrocycle.total_weeks * 7);
    return { base, total: app.state.macrocycle.total_weeks };
}

function mondayOfDate(d) {
    const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
    return m;
}

function getCurrentWeek(app) {
    const a = planBase();
    if (!a) return 0;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffWeeks = Math.floor((today - a.base) / (7 * 86400000));
    return diffWeeks - a.total;
}

function calculatePeakVolume(macro) {
    const profile = window.app?.state?.profile;
    const basePerSession = profile?.target_volume_per_session || 3000;
    const swimDays = profile?.swim_days_per_week || 4;
    const baseWeekly = basePerSession * swimDays;
    const peakPhase = macro.phases.find(p => p.name === 'Peak');
    return Math.round(baseWeekly * (peakPhase?.swim_volume_mult || 1.0)).toLocaleString();
}

function getTaperStart(macro) {
    const taper = macro.phases.find(p => p.name === 'Taper');
    return taper?.start_week || -2;
}

function viewWeek(week) {
    // week is week_relative (negative = weeks out from race).
    // Backend 7-day block for w starts at base+(w+total)*7; the view strip
    // is the Mon-Sun week containing most of that block: the single Monday
    // inside [block, block+6]. Exact, no estimates.
    const a = planBase();
    let iso;
    if (a) {
        const block = new Date(a.base.getFullYear(), a.base.getMonth(), a.base.getDate());
        block.setDate(block.getDate() + (week + a.total) * 7);
        const monday = new Date(block.getFullYear(), block.getMonth(), block.getDate());
        monday.setDate(monday.getDate() + ((8 - monday.getDay()) % 7 + 7) % 7);
        iso = monday.toLocaleDateString('en-CA');
    } else {
        // Fallback: relative to today (approximate)
        const target = new Date();
        target.setDate(target.getDate() + week * 7);
        const monday = mondayOfDate(target);
        iso = monday.toLocaleDateString('en-CA');
    }
    window.location.hash = `#/week?start=${iso}`;
}

function phaseProgress(phase, app) {
    const cur = getCurrentWeek(app);
    const len = phase.end_week - phase.start_week + 1;
    if (cur < phase.start_week) return 0;
    if (cur > phase.end_week) return 100;
    return Math.round(((cur - phase.start_week + 1) / len) * 100);
}

function phaseProgressLabel(phase, app) {
    const cur = getCurrentWeek(app);
    if (cur < phase.start_week) return t('mc.upcoming');
    if (cur > phase.end_week) return t('mc.completed');
    return t('mc.inProgress');
}

window.viewWeek = viewWeek;

// Export
window.renderMacrocycle = renderMacrocycle;
window.startNewPlan = startNewPlan;
