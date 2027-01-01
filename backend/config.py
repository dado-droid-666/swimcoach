from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "MiBrazada"
    environment: str = "development"
    frontend_url: str = "http://localhost:3000"

    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 10080

    database_url: str = "sqlite:///./swim_coach.db"

    mp_access_token: str
    mp_public_key: str
    mp_webhook_secret: str = ""
    mp_preapproval_plan_id: str = ""  # deprecated: Pro uses the no-plan flow
    mp_portal_url: str = "https://www.mercadopago.com.mx/subscriptions"
    mp_mock_checkout: bool = False  # dev-only fake checkout (never in prod)
    backend_url: str = ""  # public backend URL for MP notification_url
    # Public HTTPS URL MercadoPago redirects to after checkout. It cannot
    # contain a fragment (#), so the SPA routes to /#/upgrade from the query
    # params MercadoPago appends. Empty = use frontend_url.
    mp_back_url: str = ""

    resend_api_key: str = ""  # password-reset email (Resend); empty = emails not sent
    email_from: str = "MiBrazada <no-reply@mibrazada.com>"  # domain must be verified in Resend

    adsense_client_id: str = ""
    adsense_slot_banner: str = ""
    adsense_slot_interstitial: str = ""

    umami_website_id: str = ""
    sentry_dsn: str = ""

    vapid_public_key: str = ""
    vapid_private_key: str = ""
    vapid_claims_email: str = "mailto:swimcoach.app@gmail.com"

    cron_secret: str = ""  # shared secret for POST /api/notifications/dispatch-due (external/Render cron)

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache
def get_settings() -> Settings:
    return Settings()