
import requests
from app.core.config import settings


def upload_image(file, object_key: str, content_type: str):
    if not settings.imagekit_private_key:
        raise RuntimeError("ImageKit private key is not configured")

    url = "https://upload.imagekit.io/api/v1/files/upload"

    files = {
        "file": (object_key, file, content_type),
    }

    data = {
        "fileName": object_key,
        "useUniqueFileName": "false",
    }

    response = requests.post(
        url,
        auth=(settings.imagekit_private_key, ""),
        files=files,
        data=data,
        timeout=60,
    )

    response.raise_for_status()
    result = response.json()

    return result["url"]
