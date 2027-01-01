// Password reset: request a link by email, then choose a new password.
function renderForgotPassword(app) {
    const html = `
        <div style="max-width: 420px; margin: 3rem auto;">
            <header style="text-align: center; margin-bottom: 2rem;">
                <h1 style="margin: 0;">${t('forgot.title')}</h1>
                <p style="color: var(--muted-color); margin: 0.5rem 0 0;">${t('forgot.subtitle')}</p>
            </header>
            <form id="forgot-form" class="card" style="padding: 1.5rem;">
                <div style="margin-bottom: 1.5rem;">
                    <label for="forgot-email">${t('login.email')}</label>
                    <input type="email" id="forgot-email" name="email" required autocomplete="email" placeholder="you@example.com">
                </div>
                <button type="submit" class="primary" id="forgot-submit" style="width: 100%;">${t('forgot.submit')}</button>
                <p id="forgot-result" style="display: none; margin: 1rem 0 0; font-size: 0.875rem;"></p>
                <p style="text-align: center; margin: 1rem 0 0; font-size: 0.875rem;">
                    <a href="#/login">${t('forgot.back')}</a>
                </p>
            </form>
        </div>
    `;

    document.getElementById('app').innerHTML = html;

    document.getElementById('forgot-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('forgot-submit');
        const result = document.getElementById('forgot-result');
        const email = document.getElementById('forgot-email').value.trim();
        btn.disabled = true;
        btn.textContent = t('forgot.submitting');
        result.style.display = 'none';
        try {
            await api.forgotPassword(email);
            result.textContent = t('forgot.sent');
            result.style.color = 'var(--muted-color)';
        } catch (err) {
            result.textContent = t('forgot.error');
            result.style.color = 'var(--error-color)';
        } finally {
            result.style.display = 'block';
            btn.disabled = false;
            btn.textContent = t('forgot.submit');
        }
    });
}

function renderResetPassword(app) {
    const token = new URLSearchParams((window.location.hash.split('?')[1]) || '').get('token') || '';

    const html = `
        <div style="max-width: 420px; margin: 3rem auto;">
            <header style="text-align: center; margin-bottom: 2rem;">
                <h1 style="margin: 0;">${t('reset.title')}</h1>
                <p style="color: var(--muted-color); margin: 0.5rem 0 0;">${t('reset.subtitle')}</p>
            </header>
            <form id="reset-form" class="card" style="padding: 1.5rem;">
                <div style="margin-bottom: 1rem;">
                    <label for="reset-password">${t('reset.new')}</label>
                    <input type="password" id="reset-password" name="password" required minlength="8" autocomplete="new-password" placeholder="••••••••">
                </div>
                <div style="margin-bottom: 1.5rem;">
                    <label for="reset-confirm">${t('reset.confirm')}</label>
                    <input type="password" id="reset-confirm" name="confirm" required minlength="8" autocomplete="new-password" placeholder="••••••••">
                    <p class="field-error" id="reset-error"></p>
                </div>
                <button type="submit" class="primary" id="reset-submit" style="width: 100%;">${t('reset.submit')}</button>
                <p id="reset-done" style="display: none; margin: 1rem 0 0; text-align: center; font-size: 0.875rem;">
                    ${t('reset.done')} <a href="#/login">${t('login.submit')}</a>
                </p>
                <p id="reset-invalid" style="display: none; margin: 1rem 0 0; text-align: center; font-size: 0.875rem;">
                    <a href="#/forgot-password">${t('reset.request')}</a>
                </p>
            </form>
        </div>
    `;

    document.getElementById('app').innerHTML = html;

    if (!token) {
        document.getElementById('reset-form').querySelectorAll('input, button').forEach(el => el.disabled = true);
        showFieldError('reset-error', t('reset.invalid'));
        document.getElementById('reset-invalid').style.display = 'block';
        return;
    }

    document.getElementById('reset-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('reset-submit');
        const password = document.getElementById('reset-password').value;
        const confirm = document.getElementById('reset-confirm').value;
        hideFieldError('reset-error');
        if (password.length < 8) {
            showFieldError('reset-error', t('reset.short'));
            return;
        }
        if (password !== confirm) {
            showFieldError('reset-error', t('reset.mismatch'));
            return;
        }
        btn.disabled = true;
        btn.textContent = t('reset.submitting');
        try {
            await api.resetPassword(token, password);
            document.getElementById('reset-form').querySelectorAll('input, button').forEach(el => el.disabled = true);
            document.getElementById('reset-done').style.display = 'block';
        } catch (err) {
            showFieldError('reset-error', t('reset.invalid'));
            document.getElementById('reset-invalid').style.display = 'block';
            btn.disabled = false;
            btn.textContent = t('reset.submit');
        }
    });
}

window.renderForgotPassword = renderForgotPassword;
window.renderResetPassword = renderResetPassword;
