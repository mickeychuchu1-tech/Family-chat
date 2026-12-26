from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "Family Chat API"
    app_env: str = "development"
    # Comma-separated list of allowed browser origins (CORS / CSRF origin checks)
    cors_origin: str = "http://localhost:5173"
    # Backward-compat aliases
    cors_origins: str = ""
    frontend_origin: str = ""

    jwt_secret_key: str = "change-me"
    jwt_algorithm: str = "HS256"
    jwt_access_ttl_min: int = 60 * 24 * 7  # 7 days

    cookie_name: str = "familychat_token"
    cookie_secure: bool = False
    cookie_samesite: str = "lax"
    cookie_domain: str | None = None

    # Astra DB (Data API)
    astra_db_api_endpoint: str = ""
    astra_db_application_token: str = ""
    astra_db_keyspace: str = "default_keyspace"
    astra_db_users_collection: str = "users"
    astra_db_password_resets_collection: str = "password_resets"
    astra_db_messages_collection: str = "messages"

    def allowed_origins(self) -> list[str]:
        """Allowed browser origins for CORS and CSRF origin checks.

        Supports comma-separated CORS_ORIGIN(S) (or FRONTEND_ORIGIN fallback)
        and always includes common local dev origins (localhost/127.0.0.1 on
        Vite dev/preview ports).
        """
        raw = self.cors_origin or self.cors_origins or self.frontend_origin or "http://localhost:5173"
        configured = [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]
        origins: list[str] = []
        for origin in configured:
            if origin not in origins:
                origins.append(origin)
            # Add localhost <-> 127.0.0.1 variant for convenience.
            if origin.startswith("http://localhost:"):
                variant = "http://127.0.0.1:" + origin.split(":", 2)[2]
                if variant not in origins:
                    origins.append(variant)
            elif origin.startswith("http://127.0.0.1:"):
                variant = "http://localhost:" + origin.split(":", 2)[2]
                if variant not in origins:
                    origins.append(variant)
            elif origin.startswith("https://localhost:"):
                variant = "https://127.0.0.1:" + origin.split(":", 2)[2]
                if variant not in origins:
                    origins.append(variant)
            elif origin.startswith("https://127.0.0.1:"):
                variant = "https://localhost:" + origin.split(":", 2)[2]
                if variant not in origins:
                    origins.append(variant)

        for default_origin in (
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:4173",
            "http://127.0.0.1:4173",
        ):
            if default_origin not in origins:
                origins.append(default_origin)
        return origins


settings = Settings()
