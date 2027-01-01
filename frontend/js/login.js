// Login View
function renderLogin(app) {
    if (app.state.user) {
        window.location.hash = '#/dashboard';
        return;
    }

    const html = `
        <div style="max-width: 420px; margin: 3rem auto;">
            <header style="text-align: center; margin-bottom: 2rem;">
                <img src="/assets/icons/icon.svg" alt="MiBrazada" style="width: 72px; height: 72px; margin-bottom: 0.75rem; border-radius: 18px;">
                <h1 style="margin: 0;">${t('login.title')}</h1>
                <p style="color: var(--muted-color); margin: 0.5rem 0 0;">${t('login.subtitle')}</p>
            </header>
            <form id="login-form" class="card" style="padding: 1.5rem;">
                <div style="margin-bottom: 1rem;">
                    <label for="login-email">${t('login.email')}</label>
                    <input type="email" id="login-email" name="email" required autocomplete="email" placeholder="you@example.com">
                </div>
                <div style="margin-bottom: 1.5rem;">
                    <label for="login-password">${t('login.password')}</label>
                    <input type="password" id="login-password" name="password" required autocomplete="current-password" placeholder="••••••••" oninput="hideFieldError('login-error')">
                    <p class="field-error" id="login-error"></p>
                    <p style="text-align: right; margin: 0.5rem 0 0; font-size: 0.875rem;"><a href="#/forgot-password">${t('login.forgot')}</a></p>
                </div>
                <button type="submit" class="primary" id="login-submit" style="width: 100%;">${t('login.submit')}</button>
                <p style="text-align: center; margin: 1rem 0 0; font-size: 0.875rem; color: var(--muted-color);">
                    ${t('login.noAccount')} <a href="#/register">${t('login.create')}</a>
                </p>
            </form>
        </div>
    `;

    document.getElementById('app').innerHTML = html;

    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('login-submit');
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        if (!email || !password) {
            showFieldError('login-error', t('login.missing'));
            return;
        }
        hideFieldError('login-error');
        btn.disabled = true;
        btn.textContent = t('login.submitting');
        try {
            await api.login(email, password);
            await app.checkAuth();
            window.location.hash = '#/dashboard';
        } catch (err) {
            // Every login failure renders UNDER the password field —
            // the top toast is only a fallback if the element is missing.
            const msg = err.message || 'Login failed';
            const el = document.getElementById('login-error');
            if (el) {
                showFieldError('login-error', /invalid credentials|incorrect|401/i.test(msg)
                    ? t('login.invalid')
                    : msg);
            } else {
                app.showError(msg);
            }
        } finally {
            btn.disabled = false;
            btn.textContent = t('login.submit');
        }
    });
}

window.renderLogin = renderLogin;
