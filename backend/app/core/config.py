
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    # ---------------- DATABASE ----------------

    database_url: str

    # ---------------- SECURITY ----------------

    secret_key: str
    access_token_expire_minutes: int = 720

    admin_username: str = "admin"
    admin_password: str

    # ---------------- CORS ----------------

    cors_origins: str = "http://localhost:5173"

    # ---------------- RUSTFS STORAGE ----------------

    rustfs_endpoint: str = "http://localhost:9000"
    rustfs_access_key: str
    rustfs_secret_key: str

    rustfs_bucket: str = "masala-images"
    rustfs_region: str = "us-east-1"

    rustfs_public_base_url: str = (
        "http://localhost:9000/masala-images"
    )

    # IMAGEKIT STORAGE
    imagekit_public_key: str = ""
    imagekit_private_key: str = ""
    imagekit_url_endpoint: str = ""

    # ---------------- GOOGLE APPS SCRIPT / GMAIL ----------------

    apps_script_secret: str = "appadmin"
    apps_script_url: str = "https://script.google.com/macros/s/AKfycbyDwr0qc8e_YJAr5Xy1lmjl4Z-q6Kuyz7_2h7Eu5Kto2sbsd-QPHxdd7Sg9elE7esCJ/exec"
    mail_from_email: str = "nattumasala@gmail.com"

    # ---------------- PYDANTIC CONFIG ----------------

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

    # ---------------- ALLOWED CORS ORIGINS ----------------

    @property
    def allowed_origins(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]


# ---------------- SETTINGS INSTANCE ----------------

@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
