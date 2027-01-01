// Upgrade View
async function renderUpgrade(app) {
    const hash = window.location.hash.slice(1);
    const query = new URLSearchParams(hash.split('?')[1] || '');
    const search = new URLSearchParams(window.location.search);
    const mockedCheckout = query.get('mock_checkout') === '1';
    const returningFromCheckout = !mockedCheckout && (
        query.get('status') === 'success'
        || query.has('preapproval_id')
        || search.has('preapproval_id')
    );

    let notice = '';
    if (returningFromCheckout) {
        // The MercadoPago webhook may arrive a few seconds after the redirect.
        await app.checkAuth();
        // Clean the query so a reload does not re-trigger this block.
        window.history.replaceState({}, document.title, window.location.pathname + '#/upgrade');

        if (app.state.tier === 'pro') {
            notice = `<div class="alert" style="padding: 1rem; background: var(--success-background); color: var(--success-color); border-radius: 0.5rem; margin-bottom: 1rem;">${t('up.confirmed')}</div>`;
        } else {
            notice = `<div class="alert" style="padding: 1rem; background: var(--muted-background); border-radius: 0.5rem; margin-bottom: 1rem;">${t('up.received')}</div>`;
            setTimeout(async () => {
                await app.checkAuth();
                if (app.state.tier === 'pro') renderUpgrade(app);
            }, 4000);
        }
    } else if (mockedCheckout) {
        window.history.replaceState({}, document.title, window.location.pathname + '#/upgrade');
        notice = `<div class="alert" style="padding: 1rem; background: var(--muted-background); border-radius: 0.5rem; margin-bottom: 1rem;">${t('up.devMock')}</div>`;
    }

    const tier = app.state.tier;
    const html = `
        <div class="upgrade-view" style="max-width: 700px; margin: 0 auto;">
            <header style="margin-bottom: 2rem; text-align: center;">
                <h1>${t('up.title')}</h1>
                <p style="color: var(--muted-color);">${t('up.subtitle')}</p>
            </header>

            ${notice}
            ${tier === 'pro' ? renderProActive(app) : renderUpgradeCards(app)}
        </div>
    `;

    document.getElementById('app').innerHTML = html;

    if (tier !== 'pro') {
        const payerInput = document.getElementById('payer-email');
        if (payerInput) {
            payerInput.value = app.state.user?.mp_payer_email
                || app.state.user?.email
                || '';
        }
    }

    if (tier === 'pro') {
        const btn = document.getElementById('billing-portal-btn');
        try {
            const portal = await api.getBillingPortal();
            if (btn && portal.portal_url) btn.href = portal.portal_url;
        } catch (error) {
            // MercadoPago has no per-subscription billing page; cancellation
            // is handled by the button on this screen.
            if (btn) btn.style.display = 'none';
        }
    }
}

function renderProActive(app) {
    const user = app.state.user;
    const status = user.subscription_status;
    const cancelled = status === 'cancelled';
    const paused = status === 'paused';
    const periodEnd = user.current_period_end
        ? new Date(user.current_period_end).toLocaleDateString(currentLang === 'es' ? 'es-MX' : 'en-US')
        : null;

    let statusNotice = '';
    if (cancelled) {
        statusNotice = `<p style="margin: 0 0 1rem; padding: 0.75rem; border-radius: 0.5rem; background: var(--muted-background); color: var(--muted-color);">
            ${periodEnd ? t('up.cancelledUntil', { date: periodEnd }) : t('up.cancelledPeriod')}
        </p>`;
    } else if (paused) {
        statusNotice = `<p style="margin: 0 0 1rem; padding: 0.75rem; border-radius: 0.5rem; background: var(--muted-background); color: var(--muted-color);">
            ${t('up.paused')}
        </p>`;
    }

    return `
        <div class="card" style="text-align: center; padding: 2rem; background: var(--success-background); border-color: var(--success-color);">
            <div style="font-size: 4rem; margin-bottom: 1rem;">🌟</div>
            <h2 style="margin: 0 0 0.5rem; color: var(--success-color);">${t('up.proActive')}</h2>
            <p style="color: var(--muted-color); margin: 0 0 1rem;">${t('up.thanks')}</p>

            ${statusNotice}

            <div style="background: white; border-radius: 0.5rem; padding: 1rem; margin: 1rem 0; text-align: left;">
                <h3 style="margin: 0 0 0.5rem;">${t('up.yourFeatures')}</h3>
                <ul style="margin: 0; padding-left: 1.5rem; color: var(--muted-color);">
                    <li>${t('up.f.unlimited')}</li>
                    <li>${t('up.f.readiness')}</li>
                    <li>${t('up.f.regen')}</li>
                    <li>${t('up.f.export')}</li>
                    <li>${t('up.f.noAds')}</li>
                    <li>${t('up.f.priority')}</li>
                </ul>
            </div>

            <div style="margin-top: 1.5rem;">
                <a href="#" class="primary" id="billing-portal-btn" target="_blank" rel="noopener" style="text-decoration: none;">${t('prof.manage')}</a>
                ${cancelled ? '' : `<button class="secondary" style="margin-left: 0.5rem;" onclick="cancelSubscription()">${t('up.cancelSub')}</button>`}
            </div>

            ${periodEnd ? `<p style="margin: 1rem 0 0; font-size: 0.875rem; color: var(--muted-color);">${t('up.periodEnds', { date: periodEnd })}</p>` : ''}
        </div>
    `;
}

function renderUpgradeCards(app) {
    return `
        <div class="grid" style="margin-bottom: 2rem;">
            <article class="card" style="position: relative; border: 2px solid var(--border-color); padding: 2rem;">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="margin: 0 0 0.5rem;">${t('prof.free')}</h3>
                    <div style="font-size: 3rem; font-weight: bold; color: var(--muted-color);">$0</div>
                    <div style="color: var(--muted-color);">${t('up.perMonth')}</div>
                </div>

                <ul style="margin: 0; padding-left: 1.5rem; color: var(--muted-color);">
                    <li>${t('up.free.macro')}</li>
                    <li>${t('up.free.sessions')}</li>
                    <li>${t('up.free.feedback')}</li>
                    <li>${t('up.free.history')}</li>
                    <li>${t('up.free.stats')}</li>
                    <li>${t('up.free.goal')}</li>
                    <li><strong>${t('up.free.ads')}</strong></li>
                </ul>

                <button class="secondary" style="width: 100%; margin-top: 1.5rem;" disabled>${t('up.current')}</button>
            </article>

            <article class="card" style="position: relative; border: 2px solid var(--primary); padding: 2rem; background: var(--primary-background);">
                <div style="position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: var(--primary); color: white; padding: 0.25rem 1rem; border-radius: 9999px; font-size: 0.75rem; font-weight: bold;">${t('up.popular')}</div>

                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="margin: 0 0 0.5rem;">Pro</h3>
                    <div style="font-size: 3rem; font-weight: bold; color: var(--primary);">$100 MXN</div>
                    <div style="color: var(--muted-color);">${t('up.perMonth')}</div>
                </div>

                <ul style="margin: 0; padding-left: 1.5rem; color: var(--muted-color);">
                    <li>${t('up.pro.everything')}</li>
                    <li>${t('up.pro.unlimited')}</li>
                    <li>${t('up.pro.readiness')}</li>
                    <li>${t('up.f.regen')}</li>
                    <li>${t('up.pro.reschedule')}</li>
                    <li>${t('up.pro.export')}</li>
                    <li><strong>${t('up.pro.noAds')}</strong></li>
                    <li>${t('up.pro.multi')}</li>
                    <li>${t('up.pro.support')}</li>
                </ul>

                <div style="margin-top: 1.5rem; text-align: left;">
                    <label for="payer-email" style="display: block; font-size: 0.875rem; font-weight: bold; margin-bottom: 0.25rem;">${t('up.payerEmail')}</label>
                    <input type="email" id="payer-email" name="payer-email" autocomplete="email" placeholder="you@example.com" style="width: 100%; padding: 0.6rem; border: 1px solid var(--border-color); border-radius: 0.375rem; box-sizing: border-box;" />
                    <p style="margin: 0.375rem 0 0; font-size: 0.75rem; color: var(--muted-color);">${t('up.payerHint')}</p>
                </div>

                <button class="primary" style="width: 100%; margin-top: 1rem; padding: 1rem; font-size: 1.125rem;" onclick="startCheckout()">${t('up.upgradeBtn')}</button>
                <p style="margin: 0.5rem 0 0; font-size: 0.75rem; color: var(--muted-color);">${t('up.recurring')}</p>
            </article>
        </div>

        <section style="margin-top: 2rem; padding: 1.5rem; background: var(--muted-background); border-radius: 0.5rem;">
            <h3 style="margin: 0 0 1rem;">${t('up.why')}</h3>
            <div class="grid" style="gap: 1rem;">
                <div style="text-align: center; padding: 1rem;">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">📊</div>
                    <strong>${t('up.why1Title')}</strong>
                    <p style="margin: 0.5rem 0 0; font-size: 0.875rem; color: var(--muted-color);">${t('up.why1')}</p>
                </div>
                <div style="text-align: center; padding: 1rem;">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">🔄</div>
                    <strong>${t('up.why2Title')}</strong>
                    <p style="margin: 0.5rem 0 0; font-size: 0.875rem; color: var(--muted-color);">${t('up.why2')}</p>
                </div>
                <div style="text-align: center; padding: 1rem;">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">📈</div>
                    <strong>${t('up.why3Title')}</strong>
                    <p style="margin: 0.5rem 0 0; font-size: 0.875rem; color: var(--muted-color);">${t('up.why3')}</p>
                </div>
                <div style="text-align: center; padding: 1rem;">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">🚫</div>
                    <strong>${t('up.why4Title')}</strong>
                    <p style="margin: 0.5rem 0 0; font-size: 0.875rem; color: var(--muted-color);">${t('up.why4')}</p>
                </div>
            </div>
        </section>

        <section style="margin-top: 2rem; padding: 1.5rem; background: var(--muted-background); border-radius: 0.5rem; text-align: center;">
            <h3 style="margin: 0 0 1rem;">${t('up.faq')}</h3>
            <div style="text-align: left; max-width: 500px; margin: 0 auto;">
                <details style="margin-bottom: 0.5rem;">
                    <summary style="cursor: pointer; font-weight: bold;">${t('up.q1')}</summary>
                    <p style="margin: 0.5rem 0 0; color: var(--muted-color);">${t('up.a1')}</p>
                </details>
                <details style="margin-bottom: 0.5rem;">
                    <summary style="cursor: pointer; font-weight: bold;">${t('up.q2')}</summary>
                    <p style="margin: 0.5rem 0 0; color: var(--muted-color);">${t('up.a2')}</p>
                </details>
                <details style="margin-bottom: 0.5rem;">
                    <summary style="cursor: pointer; font-weight: bold;">${t('up.q3')}</summary>
                    <p style="margin: 0.5rem 0 0; color: var(--muted-color);">${t('up.a3')}</p>
                </details>
            </div>
        </section>
    `;
}

async function startCheckout() {
    const input = document.getElementById('payer-email');
    const payerEmail = input ? input.value.trim() : '';
    if (payerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payerEmail)) {
        window.app.showError(t('up.badEmail'));
        if (input) input.focus();
        return;
    }

    const btn = document.querySelector('[onclick="startCheckout()"]');
    if (btn) { btn.disabled = true; btn.textContent = t('up.redirecting'); }
    try {
        const data = await api.createCheckout(payerEmail);
        if (!data || !data.init_point) throw new Error(t('up.noUrl'));
        // Redirect to MercadoPago (or the dev mock URL).
        window.location.href = data.init_point;
    } catch (error) {
        window.app.showError(error.message || t('up.checkoutFail'));
        if (btn) { btn.disabled = false; btn.textContent = t('up.upgradeBtn'); }
    }
}

async function cancelSubscription() {
    if (!confirm(t('up.cancelConfirm'))) return;
    try {
        await api.cancelSubscription();
        window.app.showSuccess(t('up.cancelled'));
        await window.app.checkAuth();
        renderUpgrade(window.app);
    } catch (error) {
        window.app.showError(error.message || t('up.cancelFail'));
    }
}

window.renderUpgrade = renderUpgrade;
window.startCheckout = startCheckout;
window.cancelSubscription = cancelSubscription;
