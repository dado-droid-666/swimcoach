// Public pages: landing, privacy, terms (no login required, AdSense-friendly)
function renderLanding(app) {
    if (app.state.user) {
        window.location.hash = '#/dashboard';
        return;
    }
    const html = `
        <div style="max-width: 860px; margin: 0 auto; padding: 1rem 0 3rem;">
            <header style="text-align: center; margin: 2.5rem 0;">
                <img src="/assets/icons/icon.svg" alt="MiBrazada" style="width: 88px; height: 88px; border-radius: 22px; box-shadow: var(--shadow-lg);">
                <h1 style="margin: 1rem 0 0.5rem;">${t('land.title')}</h1>
                <p style="color: var(--muted-color); font-size: 1.05rem; max-width: 640px; margin: 0.75rem auto;">
                    ${t('land.heroText')}
                </p>
                <div style="display: flex; gap: 0.75rem; justify-content: center; margin-top: 1.25rem; flex-wrap: wrap;">
                    <a href="#/register" role="button" class="primary" style="text-decoration: none; padding: 0.75rem 1.5rem;">${t('land.start')}</a>
                    <a href="#/login" role="button" class="secondary" style="text-decoration: none; padding: 0.75rem 1.5rem;">${t('login.submit')}</a>
                </div>
                <p style="font-size: 0.85rem; color: var(--muted-color);">${t('land.freeNote')}</p>
            </header>

            <section class="card" style="padding: 1.5rem; margin-bottom: 1rem;">
                <h2>${t('land.howTitle')}</h2>
                <ol style="margin: 0; padding-left: 1.25rem; line-height: 1.7;">
                    <li><strong>${t('land.step1Title')}</strong> ${t('land.step1')}</li>
                    <li><strong>${t('land.step2Title')}</strong> ${t('land.step2')}</li>
                    <li><strong>${t('land.step3Title')}</strong> ${t('land.step3')}</li>
                    <li><strong>${t('land.step4Title')}</strong> ${t('land.step4')}</li>
                </ol>
            </section>

            <section class="grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
                <article class="card" style="padding: 1.25rem;">
                    <h3 style="margin-top: 0;">📐 ${t('land.card1Title')}</h3>
                    <p style="color: var(--muted-color); font-size: 0.95rem;">${t('land.card1')}</p>
                </article>
                <article class="card" style="padding: 1.25rem;">
                    <h3 style="margin-top: 0;">🏋️ ${t('land.card2Title')}</h3>
                    <p style="color: var(--muted-color); font-size: 0.95rem;">${t('land.card2')}</p>
                </article>
                <article class="card" style="padding: 1.25rem;">
                    <h3 style="margin-top: 0;">⏱️ ${t('land.card3Title')}</h3>
                    <p style="color: var(--muted-color); font-size: 0.95rem;">${t('land.card3')}</p>
                </article>
            </section>

            <section class="card" style="padding: 1.5rem; margin-bottom: 1rem;">
                <h2>${t('land.forWho')}</h2>
                <p style="line-height: 1.7;">${t('land.forWhoText')}</p>
                <h2>${t('land.faqTitle')}</h2>
                <p><strong>${t('land.equipment')}</strong> ${t('land.equipmentA')}</p>
                <p><strong>${t('land.free')}</strong> ${t('land.freeA')}</p>
                <p><strong>${t('land.data')}</strong> ${t('land.dataA')} <a href="#/privacy">${t('footer.privacy')}</a> ${t('land.and')} <a href="#/terms">${t('footer.terms')}</a>.</p>
            </section>

            <section style="text-align: center; margin-top: 1.5rem;">
                <div style="font-size: 10px; color: var(--muted-color); text-transform: uppercase; letter-spacing: .08em;">${t('land.ad')}</div>
                <ins class="adsbygoogle"
                     style="display:block"
                     data-ad-client="ca-pub-4540036176937342"
                     data-ad-slot="7276396302"
                     data-ad-format="auto"
                     data-full-width-responsive="true"></ins>
            </section>

            <footer style="text-align: center; margin-top: 2rem; color: var(--muted-color); font-size: 0.875rem;">
                ${t('footer.contact')}: <a href="mailto:swimcoach.app@gmail.com">swimcoach.app@gmail.com</a> ·
                <a href="#/privacy">${t('footer.privacy')}</a> · <a href="#/terms">${t('footer.terms')}</a>
            </footer>
        </div>
    `;
    document.getElementById('app').innerHTML = html;
    if (window.refreshAds) setTimeout(window.refreshAds, 100);
}

function renderPrivacy(app) {
    document.getElementById('app').innerHTML = `
        <div style="max-width: 760px; margin: 0 auto; padding: 1rem 0 3rem; line-height: 1.7;">
            <h1>${t('priv.title')}</h1>
            <p style="color: var(--muted-color);">${t('priv.updated')} <a href="mailto:swimcoach.app@gmail.com">swimcoach.app@gmail.com</a></p>
            <h2>${t('priv.s1t')}</h2>
            <p>${t('priv.s1')}</p>
            <h2>${t('priv.s2t')}</h2>
            <p>${t('priv.s2')}</p>
            <h2>${t('priv.s3t')}</h2>
            <p>${t('priv.s3')}</p>
            <ul>
                <li>${t('priv.s3a')} <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">policies.google.com/technologies/ads</a> ${t('priv.and')} <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">${t('priv.policy')}</a>.</li>
                <li>${t('priv.s3b')} <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a> ${t('priv.and')} <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener">aboutads.info/choices</a>.</li>
                <li>${t('priv.s3c')}</li>
            </ul>
            <h2>${t('priv.s4t')}</h2>
            <p>${t('priv.s4')}</p>
            <h2>${t('priv.s5t')}</h2>
            <p>${t('priv.s5')} <a href="mailto:swimcoach.app@gmail.com">swimcoach.app@gmail.com</a>. ${t('priv.s5b')}</p>
            <h2>${t('priv.s6t')}</h2>
            <p>${t('priv.s6')}</p>
            <p><a href="#/">${t('priv.back')}</a></p>
        </div>
    `;
}

function renderTerms(app) {
    document.getElementById('app').innerHTML = `
        <div style="max-width: 760px; margin: 0 auto; padding: 1rem 0 3rem; line-height: 1.7;">
            <h1>${t('terms.title')}</h1>
            <p style="color: var(--muted-color);">${t('terms.updated')}</p>
            <h2>${t('terms.s1t')}</h2>
            <p>${t('terms.s1')}</p>
            <h2>${t('terms.s2t')}</h2>
            <p>${t('terms.s2')}</p>
            <h2>${t('terms.s3t')}</h2>
            <p>${t('terms.s3')}</p>
            <h2>${t('terms.s4t')}</h2>
            <p>${t('terms.s4')}</p>
            <h2>${t('terms.s5t')}</h2>
            <p>${t('terms.s5')}</p>
            <h2>${t('terms.s6t')}</h2>
            <p>${t('terms.s6a')} <a href="mailto:swimcoach.app@gmail.com">swimcoach.app@gmail.com</a>. ${t('terms.s6b')}</p>
            <p><a href="#/">${t('priv.back')}</a> · <a href="#/privacy">${t('footer.privacy')}</a></p>
        </div>
    `;
}

window.renderLanding = renderLanding;
window.renderPrivacy = renderPrivacy;
window.renderTerms = renderTerms;
