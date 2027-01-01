// Settings View
async function renderSettings(app) {
    const html = `
        <div class="settings-view" style="max-width: 600px; margin: 0 auto;">
            <header style="margin-bottom: 1.5rem;">
                <h1>${t('set.title')}</h1>
                <p style="color: var(--muted-color); margin: 0;">${t('set.subtitle')}</p>
            </header>
            
            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem;">
                <h2 style="margin: 0 0 1rem;">${t('set.notifications')}</h2>
                <p style="color: var(--muted-color); margin-bottom: 1rem;">${t('set.notifHint')}</p>

                <div style="display: flex; align-items: center; justify-content: space-between; padding: 1rem; background: var(--muted-background); border-radius: 0.5rem; margin-bottom: 1rem;">
                    <div>
                        <strong>${t('set.reminders')}</strong>
                        <div id="push-status" style="color: var(--muted-color); font-size: 0.875rem;">${t('set.checking')}</div>
                    </div>
                    <label class="switch">
                        <input type="checkbox" id="push-toggle" onchange="togglePush(this)">
                        <span class="slider"></span>
                    </label>
                </div>

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <label style="flex: 1; min-width: 140px;">${t('set.reminderTime')}
                        <input type="time" id="reminder-time" value="07:00" onchange="saveReminderPrefs()">
                    </label>
                    <label style="flex: 2; min-width: 180px;">${t('set.timeZone')}
                        <select id="reminder-tz" onchange="saveReminderPrefs()"></select>
                    </label>
                </div>
                <p style="color: var(--muted-color); font-size: 0.8rem; margin: 0.5rem 0 0;">${t('set.reminderNote')}</p>
            </section>
            
            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem;">
                <h2 style="margin: 0 0 1rem;">${t('set.account')}</h2>
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem;">
                    <div>
                        <strong>${t('set.logout')}</strong>
                        <div style="font-size: 0.875rem; color: var(--muted-color);">${t('set.logoutDesc')}</div>
                    </div>
                    <button class="secondary" onclick="logOut()">${t('set.logout')}</button>
                </div>
            </section>

            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem;">
                <h2 style="margin: 0 0 1rem;">${t('set.changePw')}</h2>
                <form id="password-form" onsubmit="return false;">
                    <div style="margin-bottom: 1rem;">
                        <label for="pw-current">${t('set.currentPw')}</label>
                        <input type="password" id="pw-current" autocomplete="current-password" required minlength="1">
                    </div>
                    <div style="margin-bottom: 1rem;">
                        <label for="pw-new">${t('set.newPw')}</label>
                        <input type="password" id="pw-new" autocomplete="new-password" required minlength="8">
                    </div>
                    <div style="margin-bottom: 1rem;">
                        <label for="pw-confirm">${t('set.confirmPw')}</label>
                        <input type="password" id="pw-confirm" autocomplete="new-password" required minlength="8" oninput="hideFieldError('pw-error')">
                        <p class="field-error" id="pw-error"></p>
                    </div>
                    <button type="submit" class="primary" id="pw-submit" onclick="changePassword()">${t('set.updatePw')}</button>
                </form>
            </section>

            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem;">
                <h2 style="margin: 0 0 1rem;">${t('set.dataPrivacy')}</h2>
                
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                    <button class="secondary" onclick="exportData()" style="text-align: left;">
                        <strong>📥 ${t('set.exportData')}</strong>
                        <div style="font-size: 0.875rem; color: var(--muted-color);">${t('set.exportDesc')}</div>
                    </button>
                    
                    <button class="secondary" onclick="clearCache()" style="text-align: left;">
                        <strong>🧹 ${t('set.clearCache')}</strong>
                        <div style="font-size: 0.875rem; color: var(--muted-color);">${t('set.clearCacheDesc')}</div>
                    </button>
                    
                    <button class="secondary" style="background: var(--error-color); color: white; border: none;" onclick="confirmDeleteAll()" style="text-align: left;">
                        <strong>🗑️ ${t('set.deleteAllData')}</strong>
                        <div style="font-size: 0.875rem; color: var(--muted-color);">${t('set.deleteAllDesc')}</div>
                    </button>
                </div>
            </section>
            
            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem;">
                <h2 style="margin: 0 0 1rem;">${t('set.about')}</h2>
                <div style="color: var(--muted-color); font-size: 0.875rem;">
                    <p><strong>MiBrazada</strong> v1.0.0</p>
                    <p>${t('set.aboutTag')}</p>
                    <p style="margin-top: 1rem;">
                        ${t('set.builtWith')}<br>
                        ${t('set.pwa')}
                    </p>
                </div>
            </section>
            
            <section class="card" style="margin-bottom: 1.5rem; padding: 1.5rem; border: 1px solid var(--error-color); background: var(--error-background);">
                <h2 style="margin: 0 0 0.5rem; color: var(--error-color);">${t('set.danger')}</h2>
                <button class="secondary" style="background: var(--error-color); color: white; border: none; width: 100%;" onclick="confirmDeleteAccount()">
                    🗑️ ${t('set.deleteAccount')}
                </button>
            </section>
        </div>
    `;
    
    document.getElementById('app').innerHTML = html;
    refreshPushStatus();
    loadReminderPrefs();
}

const REMINDER_TZS = [
    'America/Mexico_City', 'America/Bogota', 'America/Lima', 'America/Santiago',
    'America/Argentina/Buenos_Aires', 'America/New_York', 'America/Chicago',
    'America/Denver', 'America/Los_Angeles', 'Atlantic/Azores', 'Europe/London',
    'Europe/Madrid', 'Europe/Berlin', 'Africa/Cairo', 'Asia/Dubai', 'Asia/Kolkata',
    'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland', 'UTC'
];

async function loadReminderPrefs() {
    const timeEl = document.getElementById('reminder-time');
    const tzEl = document.getElementById('reminder-tz');
    if (!timeEl || !tzEl) return;
    let detected = 'UTC';
    try { detected = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { /* noop */ }
    const zones = REMINDER_TZS.includes(detected) ? REMINDER_TZS : [detected, ...REMINDER_TZS];
    tzEl.innerHTML = zones.map(z => `<option value="${z}">${z.replace('_', ' ')}</option>`).join('');
    try {
        const p = await api.getProfile();
        if (p.reminder_time) timeEl.value = p.reminder_time;
        if (p.reminder_tz && zones.includes(p.reminder_tz)) tzEl.value = p.reminder_tz;
        else tzEl.value = detected;
    } catch {
        tzEl.value = detected;
    }
}

async function saveReminderPrefs() {
    const timeEl = document.getElementById('reminder-time');
    const tzEl = document.getElementById('reminder-tz');
    if (!timeEl || !tzEl) return;
    try {
        await api.updateProfile({ reminder_time: timeEl.value || null, reminder_tz: tzEl.value || null });
    } catch (err) {
        window.app.showError(err.message || t('set.reminderFail'));
        loadReminderPrefs();
    }
}

function urlBase64ToUint8(input) {
    const pad = '='.repeat((4 - (input.length % 4)) % 4);
    const b64 = (input + pad).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(b64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
}

async function refreshPushStatus() {
    const label = document.getElementById('push-status');
    const toggle = document.getElementById('push-toggle');
    const set = (text, on) => {
        if (label) label.textContent = text;
        if (toggle) toggle.checked = !!on;
    };
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        set(t('set.pushUnsupported'), false);
        if (toggle) toggle.disabled = true;
        return;
    }
    try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (sub) { set(t('set.pushOn'), true); return; }
        set(Notification.permission === 'denied'
            ? t('set.pushBlocked')
            : t('set.pushOff'), false);
    } catch {
        set(t('set.pushUnavailable'), false);
    }
}

async function togglePush(checkbox) {
    const on = checkbox.checked;
    try {
        if (on) {
            const { public_key } = await api.getVapidKey();
            if (!public_key) {
                window.app.showError(t('set.pushNotConfigured'));
                checkbox.checked = false;
                return;
            }
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
                window.app.showError(t('set.permDenied'));
                checkbox.checked = false;
                await refreshPushStatus();
                return;
            }
            const reg = await navigator.serviceWorker.ready;
            let sub = await reg.pushManager.getSubscription();
            if (!sub) {
                sub = await reg.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8(public_key)
                });
            }
            await api.subscribePush(sub.toJSON());
            window.app.showSuccess(t('set.enabledDevice'));
        } else {
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.getSubscription();
            if (sub) {
                await api.unsubscribePush(sub.endpoint).catch(() => {});
                await sub.unsubscribe().catch(() => {});
            }
            window.app.showSuccess(t('set.disabledDevice'));
        }
    } catch (err) {
        checkbox.checked = !on;
        window.app.showError(err.message || t('set.changeFail'));
    } finally {
        await refreshPushStatus();
    }
}

function exportData() {
    if (window.exportSwimData && window.app) return window.exportSwimData(window.app);
    alert(t('set.exportNA'));
}

async function changePassword() {
    const current = document.getElementById('pw-current').value;
    const next = document.getElementById('pw-new').value;
    const confirm = document.getElementById('pw-confirm').value;
    if (!current || !next) {
        showFieldError('pw-error', t('set.pwMissing'));
        return;
    }
    if (next.length < 8) {
        showFieldError('pw-error', t('set.pwShort'));
        return;
    }
    if (next !== confirm) {
        showFieldError('pw-error', t('set.pwMismatch'));
        return;
    }
    hideFieldError('pw-error');
    const btn = document.getElementById('pw-submit');
    btn.disabled = true;
    btn.textContent = t('set.updating');
    try {
        await api.changePassword(current, next);
        document.getElementById('pw-current').value = '';
        document.getElementById('pw-new').value = '';
        document.getElementById('pw-confirm').value = '';
        window.app.showSuccess(t('set.pwUpdated'));
    } catch (err) {
        const msg = err.message || t('set.pwFail');
        if (/incorrect|current password|401/i.test(msg)) {
            showFieldError('pw-error', t('set.pwWrong'));
        } else {
            window.app.showError(msg);
        }
    } finally {
        btn.disabled = false;
        btn.textContent = t('set.updatePw');
    }
}

function clearCache() {
    if (confirm(t('set.clearConfirm'))) {
        if ('caches' in window) {
            caches.keys().then(names => {
                names.forEach(name => caches.delete(name));
            });
        }
        localStorage.clear();
        sessionStorage.clear();
        alert(t('set.cacheCleared'));
        location.reload();
    }
}

function confirmDeleteAll() {
    if (confirm(t('set.deleteAllConfirm'))) {
        if (confirm(t('set.deleteAllType'))) {
            localStorage.clear();
            sessionStorage.clear();
            if ('caches' in window) {
                caches.keys().then(names => names.forEach(name => caches.delete(name)));
            }
            alert(t('set.allDeleted'));
            location.reload();
        }
    }
}

async function confirmDeleteAccount() {
    if (!confirm(t('set.deleteAccountConfirm'))) return;
    const typed = prompt(t('set.typeDelete'));
    if (typed !== 'DELETE') {
        window.app.showError(t('set.deleteCancelled'));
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
        window.app.showSuccess(t('set.accountDeleted'));
        setTimeout(() => { window.location.hash = '#/login'; }, 800);
    } catch (error) {
        window.app.showError(error.message || t('set.deleteFail'));
    }
}

// Export
window.renderSettings = renderSettings;
window.togglePush = togglePush;
window.refreshPushStatus = refreshPushStatus;
window.loadReminderPrefs = loadReminderPrefs;
window.saveReminderPrefs = saveReminderPrefs;
window.exportData = exportData;
window.changePassword = changePassword;
window.clearCache = clearCache;
window.confirmDeleteAll = confirmDeleteAll;
window.confirmDeleteAccount = confirmDeleteAccount;
