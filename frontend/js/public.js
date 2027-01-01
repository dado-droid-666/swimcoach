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
            <h1>Privacy Policy</h1>
            <p style="color: var(--muted-color);">Last updated: September 30, 2026. Contact: <a href="mailto:swimcoach.app@gmail.com">swimcoach.app@gmail.com</a></p>
            <h2>1. What we collect</h2>
            <p>Account data (email, password hash), training profile (level, CSS test results, availability, equipment), generated plans, session feedback (RPE, completed distances) and optional per-exercise logs (weight, reps, effort). We do not collect payment card data directly — payments are processed by MercadoPago.</p>
            <h2>2. How we use it</h2>
            <p>To generate and adapt your training plan, show your dashboard and week views, and improve pacing zones. Anonymous training data is used for research <strong>only with your explicit consent</strong> (opt-in).</p>
            <h2>3. Advertising and cookies — Google AdSense</h2>
            <p>MiBrazada shows ads on the free tier via Google AdSense. Google and its partners use cookies and similar technologies to serve personalized or non-personalized ads, measure performance and prevent fraud. Data collected may include cookie identifiers, IP address, device info and pages visited.</p>
            <ul>
                <li>Learn how Google uses data: <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">policies.google.com/technologies/ads</a> and <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</li>
                <li>Manage or opt out of personalized ads: <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a> and <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener">aboutads.info/choices</a>.</li>
                <li>Pro subscribers ($100 MXN/month) see no ads.</li>
            </ul>
            <h2>4. Third parties</h2>
            <p>Hosting and database (Render, Supabase), payments (MercadoPago). Each processes data under its own policy and only as needed to operate the service.</p>
            <h2>5. Your rights</h2>
            <p>You may request access, correction or deletion of your data at <a href="mailto:swimcoach.app@gmail.com">swimcoach.app@gmail.com</a>. Deleting your account removes profile, plans and logs within 30 days, except anonymized research data previously consented.</p>
            <h2>6. Children</h2>
            <p>MiBrazada is not directed at children under 13. Accounts for minors require a parent or guardian.</p>
            <p><a href="#/">← Back to home</a></p>
        </div>
    `;
}

function renderTerms(app) {
    document.getElementById('app').innerHTML = `
        <div style="max-width: 760px; margin: 0 auto; padding: 1rem 0 3rem; line-height: 1.7;">
            <h1>Terms of Service</h1>
            <p style="color: var(--muted-color);">Last updated: September 30, 2026.</p>
            <h2>1. Service</h2>
            <p>MiBrazada provides automated swim training plans for informational purposes. It is not medical advice. Consult a physician before starting intense exercise; stop and seek care if you feel pain, dizziness or unusual fatigue. Never swim alone in open water.</p>
            <h2>2. Plans and billing</h2>
            <p>Free tier includes training generation with ads and a 1-month free trial of Pro features where offered. Pro ($100 MXN/month, via MercadoPago) removes ads and unlocks session rescheduling and week regeneration. You may cancel anytime; Pro stays active until the end of the billing period. Prices in Mexican pesos, taxes where applicable.</p>
            <h2>3. Acceptable use</h2>
            <p>One account per person; do not share credentials, scrape, or misuse the service. We may suspend accounts for abuse or payment failure.</p>
            <h2>4. Intellectual property</h2>
            <p>Training methodology text, drill library and software are owned by MiBrazada. You may use generated plans for personal training.</p>
            <h2>5. Warranty and liability</h2>
            <p>Service provided "as is" without warranties. To the maximum extent permitted by law, MiBrazada is not liable for injuries or indirect damages from following generated plans. You train at your own risk.</p>
            <h2>6. Contact and governing</h2>
            <p>Contact <a href="mailto:swimcoach.app@gmail.com">swimcoach.app@gmail.com</a>. These terms are governed by the laws of Mexico; disputes resolved in competent courts of Mexico City unless mandatory consumer rules provide otherwise.</p>
            <p><a href="#/">← Back to home</a> · <a href="#/privacy">Privacy Policy</a></p>
        </div>
    `;
}

window.renderLanding = renderLanding;
window.renderPrivacy = renderPrivacy;
window.renderTerms = renderTerms;
