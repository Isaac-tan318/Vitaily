from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = 'Vitaily API'
    database_url: str
    jwt_secret: str
    access_token_minutes: int = 60
    refresh_token_days: int = 30
    google_client_ids: str = ''
    apple_bundle_id: str = ''
    queue_connection_string: str = ''
    storage_connection_string: str = ''
    queue_name: str = 'checkins'
    r2_account_id: str = ''
    r2_access_key_id: str = ''
    r2_secret_access_key: str = ''
    r2_bucket: str = 'vitaily'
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

    @property
    def resolved_queue_connection_string(self) -> str:
        return self.queue_connection_string or self.storage_connection_string

    @property
    def has_r2_config(self) -> bool:
        return all(
            [
                self.r2_account_id,
                self.r2_access_key_id,
                self.r2_secret_access_key,
                self.r2_bucket,
            ]
        )

    @property
    def r2_endpoint_url(self) -> str:
        return f'https://{self.r2_account_id}.r2.cloudflarestorage.com'


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
