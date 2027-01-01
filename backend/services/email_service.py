import logging

import requests

from ..config import get_settings

log = logging.getLogger(__name__)

RESEND_URL = "https://api.resend.com/emails"


def send_password_reset_email(to_email: str, link: str) -> bool:
    settings = get_settings()
    if not settings.resend_api_key:
        if settings.environment == "development":
            log.warning("RESEND_API_KEY not set; reset link for %s: %s", to_email, link)
        else:
            log.error("RESEND_API_KEY not set; password reset email not sent")
        return False

    subject = "Restablece tu contraseña / Reset your password"
    text = (
        "Recibimos una solicitud para restablecer tu contraseña de MiBrazada.\n"
        f"Usa este enlace (válido 30 minutos): {link}\n\n"
        "If you did not request this, you can ignore this email.\n"
    )
    html = (
        "<p>Recibimos una solicitud para restablecer tu contraseña de MiBrazada.</p>"
        f'<p><a href="{link}">Restablecer contraseña / Reset password</a></p>'
        "<p>El enlace es válido 30 minutos. / The link expires in 30 minutes.</p>"
        "<p>Si no lo pediste, ignora este correo. / If you did not request this, ignore this email.</p>"
    )
    try:
        resp = requests.post(
            RESEND_URL,
            headers={"Authorization": f"Bearer {settings.resend_api_key}"},
            json={
                "from": settings.email_from,
                "to": [to_email],
                "subject": subject,
                "html": html,
                "text": text,
            },
            timeout=10,
        )
        resp.raise_for_status()
        return True
    except requests.RequestException:
        log.exception("Password reset email failed")
        return False
