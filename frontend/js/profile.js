// Profile View
async function renderProfile(app) {
    const profile = app.state.profile;
    const tier = app.state.tier;
    const user = app.state.user;
    const dayKeys = ['prof.mon', 'prof.tue', 'prof.wed', 'prof.thu', 'prof.fri', 'prof.sat', 'prof.sun'];
    const eq = (e) => t('prof.eq.' + e);
    
    const html = `
        <div class="profile-view" style="max-width: 600px; margin: 0 auto;">
            <header style="margin-bottom: 1.5rem;">
                <div class="topbar"><h1 style="margin: 0;">${t('prof.title')}</h1><button class="secondary" onclick="logOut()" style="padding: 0.5rem 1rem;">${t('prof.logout')}</button></div>
                <p style="color: var(--muted-color); margin: 0;">${escapeHtml(user?.email)} • ${tier === 'pro' ? '🌟 Pro' : t('prof.free')}</p>
            </header>
            
            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem;">
                <h2 style="margin: 0 0 1rem;">${t('prof.subscription')}</h2>
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: ${tier === 'pro' ? 'var(--success-background)' : 'var(--warning-background)'}; border-radius: 0.5rem; margin-bottom: 1rem;">
                    <div>
                        <strong style="font-size: 1.25rem;">${tier === 'pro' ? '🌟 Pro' : t('prof.free')}</strong>
                        <div style="color: var(--muted-color); font-size: 0.875rem;">
                            ${tier === 'pro' 
                                ? t('prof.activeUntil', { date: user.current_period_end ? new Date(user.current_period_end).toLocaleDateString(currentLang === 'es' ? 'es-MX' : 'en-US') : '—' })
                                : t('prof.upgradeDesc')
                            }
                        </div>
                    </div>
                    <a href="#/upgrade" class="primary">${tier === 'pro' ? t('prof.manage') : t('prof.upgradePro')}</a>
                </div>
            </section>

            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem;">
                    <div>
                        <strong>${t('prof.appSettings')}</strong>
                        <div style="font-size: 0.875rem; color: var(--muted-color);">${t('prof.appSettingsDesc')}</div>
                    </div>
                    <a href="#/settings" class="secondary" style="text-decoration: none; padding: 0.5rem 1rem;">${t('prof.open')}</a>
                </div>
            </section>
            
            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem;">
                <h2 style="margin: 0 0 1rem;">${t('prof.profileSettings')}</h2>
                <form id="profile-form">
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="level">${t('prof.level')}</label>
                        <select id="level" name="level" required>
                            <option value="beginner" ${app.state.profile?.level === 'beginner' ? 'selected' : ''}>${t('prof.beginner')}</option>
                            <option value="intermediate" ${app.state.profile?.level === 'intermediate' ? 'selected' : ''}>${t('prof.intermediate')}</option>
                            <option value="advanced" ${app.state.profile?.level === 'advanced' ? 'selected' : ''}>${t('prof.advanced')}</option>
                        </select>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="swim_days_per_week">${t('prof.swimDays')}</label>
                        <input type="number" id="swim_days_per_week" name="swim_days_per_week" min="3" max="6" value="${app.state.profile?.swim_days_per_week || 4}" required>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="target_volume_per_session">${t('prof.targetVol')}</label>
                        <input type="number" id="target_volume_per_session" name="target_volume_per_session" min="1500" max="8000" step="100" value="${app.state.profile?.target_volume_per_session || 3000}" required>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="session_duration_min">${t('prof.duration')}</label>
                        <input type="number" id="session_duration_min" name="session_duration_min" min="45" max="150" value="${app.state.profile?.session_duration_min || 90}" required>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="ftp_pace_per_100">${t('prof.ftp')}</label>
                        <input type="number" id="ftp_pace_per_100" name="ftp_pace_per_100" min="60" max="300" value="${app.state.profile?.ftp_pace_per_100 || ''}" placeholder="${t('prof.ftpPh')}">
                    </div>

                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="edad">${t('prof.age')}</label>
                        <input type="number" id="edad" name="edad" min="8" max="100" value="${app.state.profile?.edad || ''}" placeholder="${t('prof.years')}">
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="primary_goal">${t('prof.goal')}</label>
                        <select id="primary_goal" name="primary_goal">
                            <option value="endurance" ${app.state.profile?.primary_goal === 'endurance' ? 'selected' : ''}>${t('prof.endurance')}</option>
                            <option value="speed" ${app.state.profile?.primary_goal === 'speed' ? 'selected' : ''}>${t('prof.speed')}</option>
                            <option value="technique" ${app.state.profile?.primary_goal === 'technique' ? 'selected' : ''}>${t('prof.technique')}</option>
                            <option value="mixed" ${app.state.profile?.primary_goal === 'mixed' ? 'selected' : ''}>${t('prof.mixed')}</option>
                        </select>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="available_days">${t('prof.trainDays')}</label>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                            ${dayKeys.map((d, i) => `
                                <label style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 0.5rem; cursor: pointer;" onclick="pillClick(event, this)">
                                    <input type="checkbox" name="available_days" value="${i}" ${(app.state.profile?.available_days || [1,3,5]).includes(i) ? 'checked' : ''} onchange="updateDays()">
                                    ${t(d)}
                                </label>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="preferred_strokes">${t('prof.strokes')}</label>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                            ${['freestyle', 'backstroke', 'breaststroke', 'butterfly', 'im'].map(s => `
                                <label style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 0.5rem; cursor: pointer;" onclick="pillClick(event, this)">
                                    <input type="checkbox" name="preferred_strokes" value="${s}" ${(app.state.profile?.preferred_strokes || ['freestyle']).includes(s) ? 'checked' : ''} onchange="updateStrokes()">
                                    ${t('prof.stroke.' + s)}
                                </label>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="available_equipment">${t('prof.swimEquip')}</label>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                            ${['pull_buoy', 'paddles', 'fins', 'snorkel', 'kickboard', 'metronome'].map(e => `
                                <label style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 0.5rem; cursor: pointer;" onclick="pillClick(event, this)">
                                    <input type="checkbox" name="available_equipment" value="${e}" ${(app.state.profile?.available_equipment || []).includes(e) ? 'checked' : ''} onchange="updateEquipment(this)">
                                    ${eq(e)}
                                </label>
                            `).join('')}
                        </div>
                    </div>

                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="available_equipment">${t('prof.strengthEquip')}</label>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                            ${['bodyweight', 'bands', 'kettlebell', 'trx'].map(e => `
                                <label style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 0.5rem; cursor: pointer;" onclick="pillClick(event, this)">
                                    <input type="checkbox" name="available_equipment" value="${e}" ${(app.state.profile?.available_equipment || []).includes(e) || e === 'bodyweight' ? 'checked' : ''} onchange="updateEquipment(this)">
                                    ${eq(e)}${e === 'bodyweight' ? t('prof.always') : ''}
                                </label>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label for="injury_notes">${t('prof.injury')}</label>
                        <textarea id="injury_notes" name="injury_notes" rows="3" placeholder="${t('prof.injuryPh')}">${app.state.profile?.injury_notes || ''}</textarea>
                    </div>
                    
                    <div class="grid" style="margin-bottom: 1rem;">
                        <label>${t('prof.strengthDays')}</label>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                            ${dayKeys.map((d, i) => `
                                <label style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 0.5rem; cursor: pointer;" onclick="pillClick(event, this)">
                                    <input type="checkbox" name="strength_days" value="${i}" ${((app.state.profile?.strength_days || []).includes(i)) ? 'checked' : ''} onchange="updateDays(this)">
                                    ${t(d)}
                                </label>
                            `).join('')}
                        </div>
                    </div>

                    <button type="submit" class="primary" id="profile-save-btn">${t('prof.save')}</button>
                </form>
            </section>
            
            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem; border: 1px solid var(--error-color); background: var(--error-background);">
                <h3 style="margin: 0 0 0.5rem; color: var(--error-color);">⚠️ ${t('prof.danger')}</h3>
                <p style="margin: 0 0 1rem; color: var(--muted-color);">${t('prof.irreversible')}</p>
                <button class="secondary" style="background: var(--error-color); color: white; border: none;" onclick="exportData()">${t('prof.exportData')}</button>
                <button class="secondary" style="background: var(--error-color); color: white; border: none; margin-left: 0.5rem;" onclick="confirmDelete()">${t('prof.deleteAccount')}</button>
            </section>
        </div>
    `;
    
    document.getElementById('app').innerHTML = html;
    
    // Add form handler
    document.getElementById('profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveProfile();
    });
}

async function saveProfile() {
    const form = document.getElementById('profile-form');
    const formData = new FormData(form);
    
    const data = {
        level: formData.get('level'),
        swim_days_per_week: parseInt(formData.get('swim_days_per_week')),
        target_volume_per_session: parseInt(formData.get('target_volume_per_session')),
        session_duration_min: parseInt(formData.get('session_duration_min')),
        primary_goal: formData.get('primary_goal'),
        ftp_pace_per_100: formData.get('ftp_pace_per_100') ? parseInt(formData.get('ftp_pace_per_100')) : null,
        injury_notes: formData.get('injury_notes') || '',
        edad: formData.get('edad') ? parseInt(formData.get('edad')) : null,
        available_days: Array.from(form.querySelectorAll('input[name="available_days"]:checked')).map(cb => parseInt(cb.value)).filter(d => d >= 0 && d <= 6),
        strength_days: Array.from(form.querySelectorAll('input[name="strength_days"]:checked')).map(cb => parseInt(cb.value)).filter(d => d >= 0 && d <= 6),
        preferred_strokes: Array.from(form.querySelectorAll('input[name="preferred_strokes"]:checked')).map(cb => cb.value),
        available_equipment: Array.from(new Set(
            Array.from(form.querySelectorAll('input[name="available_equipment"]:checked')).map(cb => cb.value)
                .concat(['bodyweight'])
        ))
    };
    
    try {
        const btn = document.getElementById('profile-save-btn');
        if (btn) { btn.disabled = true; btn.textContent = t('prof.saving'); }
        await api.updateProfile(data);
        window.app.showSuccess(t('prof.saved'));
        await window.app.loadProfile();
        if (btn) { btn.disabled = false; btn.textContent = t('prof.save'); }
    } catch (error) {
        window.app.showError(error.message);
        const btn = document.getElementById('profile-save-btn');
        if (btn) { btn.disabled = false; btn.textContent = t('prof.save'); }
    }
}

function highlightToggle(input) {
    if (input && input.parentElement) {
        input.parentElement.style.background = input.checked ? 'var(--primary-background)' : '';
    }
}
function updateDays(input) { highlightToggle(input || window.event?.target); }
function updateStrokes(input) { highlightToggle(input || window.event?.target); }
function updateEquipment(input) { highlightToggle(input || window.event?.target); }

async function exportData() {
    if (window.exportSwimData && window.app) return window.exportSwimData(window.app);
}

async function confirmDelete() {
    if (!confirm(t('prof.deleteConfirm'))) return;
    if (prompt(t('prof.typeDelete')) !== 'DELETE') {
        window.app.showError(t('prof.deleteCancelled'));
        return;
    }
    try {
        await api.deleteAccount();
        await api.logout().catch(() => {});
        window.app.state.user = null;
        window.app.state.profile = null;
        window.app.state.competition = null;
        window.app.state.macrocycle = null;
        try { localStorage.clear(); } catch { /* noop */ }
        window.app.showSuccess(t('prof.accountDeleted'));
        setTimeout(() => { window.location.hash = '#/login'; }, 800);
    } catch (error) {
        window.app.showError(error.message || t('prof.deleteFail'));
    }
}

window.renderProfile = renderProfile;
window.saveProfile = saveProfile;
window.updateDays = updateDays;
window.updateStrokes = updateStrokes;
window.updateEquipment = updateEquipment;
window.exportData = exportData;
window.confirmDelete = confirmDelete;
