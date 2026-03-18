from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
from urllib.parse import parse_qsl

from azure.storage.blob import BlobSasPermissions, BlobServiceClient, generate_blob_sas
from azure.storage.queue import QueueClient

from app.core.config import settings


def _connection_bits() -> dict[str, str]:
    return dict(parse_qsl(settings.storage_connection_string.replace(';', '&')))


blob_service = BlobServiceClient.from_connection_string(settings.storage_connection_string)
queue_client = QueueClient.from_connection_string(settings.storage_connection_string, queue_name=settings.queue_name)


def ensure_storage_ready() -> None:
    container = blob_service.get_container_client(settings.storage_container)
    try:
        container.create_container()
    except Exception:  # noqa: BLE001
        pass

    try:
        queue_client.create_queue()
    except Exception:  # noqa: BLE001
        pass


def make_blob_path(user_id: str, check_in_id: str, kind: str) -> str:
    extension = 'mp4' if kind == 'video' else 'm4a'
    return f'{user_id}/{check_in_id}/{kind}.{extension}'


def create_upload_url(blob_path: str) -> str:
    bits = _connection_bits()
    account_name = bits['AccountName']
    account_key = bits['AccountKey']
    sas = generate_blob_sas(
        account_name=account_name,
        container_name=settings.storage_container,
        blob_name=blob_path,
        account_key=account_key,
        permission=BlobSasPermissions(read=True, write=True, create=True),
        expiry=datetime.now(timezone.utc) + timedelta(minutes=30),
        content_disposition='inline',
    )
    return f"{blob_service.primary_endpoint}/{settings.storage_container}/{blob_path}?{sas}"


def enqueue_check_in(check_in_id: str) -> None:
    queue_client.send_message(json.dumps({'check_in_id': check_in_id}))
