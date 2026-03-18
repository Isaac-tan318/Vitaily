from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = 'Vitaily API'
    database_url: str
    jwt_secret: str
    access_token_minutes: int = 60
    refresh_token_days: int = 30
    demo_access_code: str = 'vitaily-demo'
    google_client_ids: str = ''
    apple_bundle_id: str = ''
    storage_connection_string: str
    storage_container: str = 'raw-checkins'
    queue_name: str = 'checkins'
    openrouter_api_key: str = ''
    openrouter_model: str = 'openai/gpt-oss-120b:free'
    openrouter_fallback_model: str = 'openrouter/free'
    allowed_origins: str = '*'

    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

    @property
    def google_client_id_list(self) -> list[str]:
        return [item.strip() for item in self.google_client_ids.split(',') if item.strip()]

    @property
    def allowed_origin_list(self) -> list[str]:
        if self.allowed_origins.strip() == '*':
            return ['*']
        return [item.strip() for item in self.allowed_origins.split(',') if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
