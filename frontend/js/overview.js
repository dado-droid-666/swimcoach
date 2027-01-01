// Plan overview: whole plan by week (swim meters + strength load, planned).
async function renderPlanOverview(app) {
    const loc = currentLang === 'es' ? 'es-MX' : 'en-US';
    let data;
    try {
        data = await api.getPlanOverview();
    } catch (err) {
        app.showError(err.message || t('ov.loadFail'));
        return;
    }
    if (!data.weeks || !data.weeks.length) {
        document.getElementById('app').innerHTML = `
            <div style="max-width: 520px; margin: 2rem auto; text-align: center;">
                <h1>${t('ov.title')}</h1>
                <p style="color: var(--muted-color);">${t('ov.none')}</p>
                <a href="#/onboarding?step=4" class="big-btn" style="text-decoration: none;">${t('ov.setGoal')}</a>
            </div>`;
        return;
    }

    const maxM = Math.max(...data.weeks.map(w => w.swim_meters), 1);
    const fmtDate = (iso) => {
        const d = new Date(parseInt(iso.slice(0, 4)), parseInt(iso.slice(5, 7)) - 1, parseInt(iso.slice(8, 10)));
        return d.toLocaleDateString(loc, { month: 'short', day: 'numeric' });
    };
    const phaseColor = (name) => (window.app && window.app.getPhaseColor)
        ? window.app.getPhaseColor(name) : 'var(--primary)';

    document.getElementById('app').innerHTML = `
        <div style="max-width: 520px; margin: 0 auto;">
            <div class="topbar"><span class="brand">${t('ov.brand')}</span><a href="#/macrocycle" style="font-size: 13px;">${t('ov.phases')}</a></div>

            <div class="grid" style="margin-bottom: 1.5rem; grid-template-columns: repeat(2, 1fr);">
                <article class="card" style="text-align: center;">
                    <div style="font-size: 1.6rem; font-weight: 800; color: var(--primary);">${data.total_swim_meters.toLocaleString()}m</div>
                    <div style="font-size: 12px; color: var(--muted-color);">${t('ov.swimSess', { n: data.total_swim_sessions })}</div>
                </article>
                <article class="card" style="text-align: center;">
                    <div style="font-size: 1.6rem; font-weight: 800; color: var(--primary);">${data.total_strength_minutes.toLocaleString()} min</div>
                    <div style="font-size: 12px; color: var(--muted-color);">${t('ov.strSess', { n: data.total_strength_sessions })}</div>
                </article>
            </div>

            <section class="card" style="margin-bottom: 1.5rem;">
                <h3 style="margin: 0 0 1rem; font-size: 0.875rem; color: var(--muted-color);">${t('ov.weeklyVol')}</h3>
                <div style="display: flex; align-items: flex-end; gap: 4px; height: 120px;">
                    ${data.weeks.map((w, i) => {
                        const peak = w.swim_meters === maxM;
                        return `<div title="${t('ov.weekTip', { date: w.week_start, m: w.swim_meters.toLocaleString() })}" onclick="location.hash='#/week?start=${w.week_start}'"
                            style="flex: 1; cursor: pointer; background: ${peak ? 'var(--primary)' : 'var(--bg-card2)'}; border: 1px solid ${peak ? 'var(--primary)' : 'var(--border-color)'}; border-radius: 4px 4px 0 0; height: ${Math.max(4, Math.round(w.swim_meters / maxM * 100))}%; min-width: 0;"></div>`;
                    }).join('')}
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--muted-color); margin-top: 4px;">
                    <span>${fmtDate(data.weeks[0].week_start)}</span>
                    <span>${fmtDate(data.weeks[data.weeks.length - 1].week_start)}</span>
                </div>
            </section>

            <section>
                ${data.weeks.map(w => `
                    <div class="card week-card" style="margin-bottom: 10px; padding: 1rem; cursor: pointer;" onclick="location.hash='#/week?start=${w.week_start}'">
                        <div class="week-card-top" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                            <strong>${t('ov.weekOf', { date: fmtDate(w.week_start) })}</strong>
                            ${w.phase_name ? `<span class="fase-badge" style="background: ${phaseColor(w.phase_name)}; color: white; padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: bold;">${t('phase.' + w.phase_name)}</span>` : ''}
                        </div>
                        <div style="display: flex; gap: 1rem; font-size: 13px; color: var(--muted-color);">
                            <span>🏊 <strong style="color: var(--text-ocean);">${w.swim_meters.toLocaleString()}m</strong> · ${t('ov.sessShort', { n: w.swim_sessions })}</span>
                            <span>💪 <strong style="color: var(--text-ocean);">${w.strength_exercises}</strong> ${t('week.exShort')} · ${w.strength_minutes} min</span>
                        </div>
                    </div>
                `).join('')}
            </section>
        </div>
    `;
    if (window.app) window.app.updateNav();
}

window.renderPlanOverview = renderPlanOverview;
