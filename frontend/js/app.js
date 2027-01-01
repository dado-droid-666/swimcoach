// MiBrazada Main App
class App {
    constructor() {
        this.state = {
            user: null,
            profile: null,
            profileError: null,
            competition: null,
            macrocycle: null,
            currentWeek: null,
            todaySession: null,
            tier: 'free'
        };
        this.currentRoute = null;
        this.init();
    }

    async init() {
        // Check for existing session
        await this.checkAuth();
        
        // Set up router
        window.addEventListener('hashchange', () => { this.handleRoute(); this.updateNav(); });
        window.addEventListener('load', () => this.handleRoute());

        // Bottom nav wiring
        document.querySelectorAll('#bottomnav .navbtn').forEach(btn => {
            btn.addEventListener('click', () => { window.location.hash = btn.dataset.route; });
        });
        
        // Handle install prompt
        this.setupInstallPrompt();

        // Preload ML models (silent fail -> heuristic/rules fallback)
        if (window.loadModel1) window.loadModel1();
        if (window.loadModel2) window.loadModel2();

        // Initial route
        this.handleRoute();
    }

    async checkAuth() {
        try {
            const user = await api.getMe();
            this.state.user = user;
            this.state.tier = user.subscription_tier || 'free';
            
            // Load profile and competition
            await this.loadProfile();
            await this.loadCompetition();
        } catch (error) {
            // Not authenticated
            this.state.user = null;
            this.state.profile = null;
            this.state.profileError = null;
            this.state.tier = 'free';
        }
        this.updateNav();
    }

    async loadProfile() {
        try {
            this.state.profile = await api.getProfile();
            this.state.profileError = null;
        } catch (error) {
            this.state.profile = null;
            // 404 = profile not created yet (onboarding is correct).
            // 401 = api.js already redirected to login.
            // Anything else (500/network) is an outage, NOT onboarding.
            const noProfile = error.status === 404 || error.status === 401;
            this.state.profileError = noProfile ? null : error;
        }
    }

    async retryProfile() {
        await this.loadProfile();
        if (this.state.profileError) {
            this.showError(t('app.stillDown'));
            return;
        }
        await this.loadCompetition();
        this.handleRoute();
        this.updateNav();
    }

    renderServiceError() {
        const detail = this.state.profileError && this.state.profileError.message
            ? ` (${this.state.profileError.message})`
            : '';
        document.getElementById('app').innerHTML = `
            <section class="container" style="padding: 2rem 1rem; max-width: 560px; margin: 0 auto;">
                <div class="card" style="padding: 1.5rem;">
                    <h2 style="margin-top: 0;">${t('app.svcTitle')}</h2>
                    <p style="color: var(--muted-color);">
                        ${t('app.svcBody', { detail })}
                    </p>
                    <p style="color: var(--muted-color); font-size: 0.875rem;">
                        ${t('app.svcHint')}
                    </p>
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        <button class="primary" onclick="app.retryProfile()">${t('app.retry')}</button>
                        <button class="secondary" onclick="logOut()">${t('prof.logout')}</button>
                    </div>
                </div>
            </section>
        `;
    }

    async loadCompetition() {
        try {
            this.state.competition = await api.getCompetition();
            if (this.state.competition) {
                await this.loadMacrocycle();
            }
        } catch (error) {
            this.state.competition = null;
            this.state.macrocycle = null;
        }
    }

    async loadMacrocycle() {
        try {
            this.state.macrocycle = await api.getMacrocycle();
        } catch (error) {
            this.state.macrocycle = null;
        }
    }

    updateNav() {
        const navLinks = document.getElementById('nav-links');
        if (navLinks) {
            navLinks.style.display = this.state.user ? 'flex' : 'none';
        }
        const bottom = document.getElementById('bottomnav');
        if (bottom) {
            // NOTE: '#/' must be exact-match — startsWith('#/') is true for
            // every hash (e.g. '#/dashboard') and would hide the bottomnav.
            const publicPrefixes = ['#/login', '#/register', '#/onboarding', '#/privacy', '#/terms', '#/forgot-password', '#/reset-password'];
            const hash = window.location.hash || '#/';
            const isPublic = hash === '#/' || hash === '#' ||
                publicPrefixes.some(r => hash.startsWith(r));
            bottom.style.display = (this.state.user && !isPublic && !this.state.profileError) ? 'flex' : 'none';
            bottom.querySelectorAll('.navbtn').forEach(btn => {
                const route = btn.dataset.route;
                btn.classList.toggle('active', hash.startsWith(route));
            });
        }
    }

    setupInstallPrompt() {
        let deferredPrompt;
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            this.showInstallButton(deferredPrompt);
        });
    }

    showInstallButton(deferredPrompt) {
        // Create install banner
        const banner = document.createElement('div');
        banner.id = 'install-banner';
        banner.className = 'container';
        banner.style.cssText = 'margin-top: 1rem; padding: 1rem; background: var(--primary); color: #06333b; border-radius: 14px; display: flex; justify-content: space-between; align-items: center;';
        banner.innerHTML = `
            <span>${t('app.installMsg')}</span>
            <div>
                <button class="secondary" id="install-btn">${t('app.install')}</button>
                <button class="secondary" id="dismiss-install" style="margin-left: 0.5rem;">${t('app.dismiss')}</button>
            </div>
        `;
        
        const main = document.getElementById('app');
        main.insertBefore(banner, main.firstChild);
        
        document.getElementById('install-btn').addEventListener('click', async () => {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                banner.remove();
            }
            deferredPrompt = null;
        });
        
        document.getElementById('dismiss-install').addEventListener('click', () => {
            banner.remove();
        });
    }

    // Routing
    handleRoute() {
        // MercadoPago cannot redirect to a URL with a fragment, so it returns
        // to the bare back_url with query params (e.g. ?preapproval_id=...).
        // Send authenticated users to the upgrade view, which confirms the
        // subscription and then cleans the query string. Wait until login if
        // the return lands on a logged-out session.
        const returnParams = new URLSearchParams(window.location.search);
        const returningFromCheckout =
            returnParams.has('preapproval_id')
            || returnParams.get('status') === 'success';
        if (
            returningFromCheckout
            && this.state.user
            && !window.location.hash.startsWith('#/upgrade')
        ) {
            window.location.hash = '#/upgrade';
            return;
        }

        const publicPath = ['/privacy', '/terms'].includes(window.location.pathname)
            ? window.location.pathname
            : '/';
        const hash = window.location.hash.slice(1) || publicPath;
        const [path, queryString] = hash.split('?');
        const query = new URLSearchParams(queryString);
        
        // Parse route with params
        // NOTE: '/' must be LAST — matching is prefix-based (startsWith)
        // and every path starts with '/', so it would swallow all routes.
        const routes = {
            '/login': () => this.renderLogin(),
            '/forgot-password': () => this.renderForgotPassword(),
            '/reset-password': () => this.renderResetPassword(),
            '/register': () => this.renderRegister(),
            '/onboarding': () => this.renderOnboarding(),
            '/dashboard': () => this.renderDashboard(),
            '/macrocycle': () => this.renderMacrocycle(),
            '/week': (params) => this.renderWeek(params.get('start') || null),
            '/plan': () => this.renderPlanOverview(),
            '/session': (params) => this.renderSession(params.get('date') || 'today'),
            '/feedback': () => this.renderFeedback(),
            '/profile': () => this.renderProfile(),
            '/upgrade': () => this.renderUpgrade(),
            '/settings': () => this.renderSettings(),
            '/privacy': () => this.renderPrivacy(),
            '/terms': () => this.renderTerms(),
            '/': () => this.renderLanding()
        };
        
        // Match route
        let matched = false;
        for (const [routePath, handler] of Object.entries(routes)) {
            if (path.startsWith(routePath)) {
                // Check auth for protected routes
                const protectedRoutes = ['/dashboard', '/macrocycle', '/week', '/plan', '/session', '/feedback', '/profile', '/upgrade', '/settings'];
                const isProtected = protectedRoutes.some(r => path.startsWith(r));
                
                if (isProtected && !this.state.user) {
                    window.location.hash = '#/login';
                    return;
                }
                
                // Check if onboarding needed (skip for public auth routes)
                if (path === '/' || path === '/privacy' || path === '/terms' || path === '/login' || path === '/register') {
                    const params = new URLSearchParams(queryString);
                    handler(params);
                    matched = true;
                    break;
                }

                // A server failure is not "no profile": never trap the
                // athlete in onboarding when the real problem is a 500.
                if (this.state.user && this.state.profileError) {
                    this.renderServiceError();
                    matched = true;
                    break;
                }

                if (path !== '/onboarding' && this.state.user && !this.state.profile) {
                    window.location.hash = '#/onboarding';
                    return;
                }
                
                // Check if competition needed for dashboard
                if (path === '/dashboard' && this.state.user && this.state.profile && !this.state.competition) {
                    window.location.hash = '#/onboarding?step=4';
                    return;
                }
                
                // Pro-only routes (no dedicated views yet -> send to upgrade with notice)
                const proRoutes = ['/stats/readiness', '/stats/progress'];
                const isProRoute = proRoutes.some(r => path.startsWith(r));
                if (isProRoute) {
                    if (this.state.tier !== 'pro') {
                        window.location.hash = '#/upgrade';
                    } else {
                        window.location.hash = '#/dashboard';
                    }
                    return;
                }
                
                // Execute handler
                const params = new URLSearchParams(queryString);
                handler(params);
                matched = true;
                break;
            }
        }
        
        if (!matched) {
            window.location.hash = this.state.user ? '#/dashboard' : '#/';
        }
    }

    // Render methods - will be implemented in separate files
    renderLanding() { renderLanding(this); }
    renderPrivacy() { renderPrivacy(this); }
    renderTerms() { renderTerms(this); }
    renderLogin() { renderLogin(this); }
    renderForgotPassword() { renderForgotPassword(this); }
    renderResetPassword() { renderResetPassword(this); }
    renderRegister() { renderRegister(this); }
    renderOnboarding() { renderOnboarding(this); }
    renderDashboard() { renderDashboard(this); }
    renderMacrocycle() { renderMacrocycle(this); }
    renderWeek(start) { renderWeek(this, start); }
    renderPlanOverview() { renderPlanOverview(this); }
    renderSession(date) { renderSession(this, date); }
    renderFeedback() { renderFeedback(this); }
    renderProfile() { renderProfile(this); }
    renderUpgrade() { renderUpgrade(this); }
    renderSettings() { renderSettings(this); }

    // Helper
    showError(message) {
        message = tr(message);
        const alert = document.createElement('div');
        alert.className = 'alert alert-error';
        alert.style.cssText = 'padding: 1rem; background: var(--error-background); color: var(--error-color); border-radius: 0.5rem; margin-bottom: 1rem;';
        alert.textContent = message;
        
        const main = document.getElementById('app');
        main.insertBefore(alert, main.firstChild);
        
        setTimeout(() => alert.remove(), 5000);
    }

    showSuccess(message) {
        const alert = document.createElement('div');
        alert.className = 'alert alert-success';
        alert.style.cssText = 'padding: 1rem; background: var(--success-background); color: var(--success-color); border-radius: 0.5rem; margin-bottom: 1rem;';
        alert.textContent = message;
        
        const main = document.getElementById('app');
        main.insertBefore(alert, main.firstChild);
        
        setTimeout(() => alert.remove(), 3000);
    }

    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString(currentLang === 'es' ? 'es-MX' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    formatDuration(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    }

    getPhaseColor(phaseName) {
        const colors = {
            'Base': '#10b981',
            'Build': '#f59e0b',
            'Peak': '#ef4444',
            'Taper': '#8b5cf6',
            'Race': '#ec4899'
        };
        return colors[phaseName] || '#6b7280';
    }
}

// Initialize app when DOM ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize AdSense for free tier
    initAdSense();
    window.app = new App();
});

// AdSense initialization — push only unfilled slots to avoid double-fill errors
function pushUnfilledAds() {
    if (!window.adsbygoogle || !window.app || window.app.state.tier !== 'free') return;
    const unfilled = document.querySelectorAll('ins.adsbygoogle:not([data-ad-status])');
    if (!unfilled.length) return;
    try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
        // Ignore AdSense errors (adblock, offline)
    }
}

function initAdSense() {
    // Each view pushes its own <ins> right after render.
    // Global hashchange is a safety net with a tick delay — no blind push.
    window.addEventListener('hashchange', () => {
        setTimeout(pushUnfilledAds, 300);
    });
}

// Function to refresh AdSense ads (called after route changes for free tier)
window.refreshAds = function() {
    pushUnfilledAds();
}

// Export for other modules
window.App = App;