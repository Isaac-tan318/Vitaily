from __future__ import annotations

import json
import tempfile
from functools import lru_cache

import boto3
from botocore.client import Config
from azure.storage.queue import QueueClient

from app.core.config import settings


@lru_cache
def get_r2_client():
    if not settings.has_r2_config:
        raise RuntimeError('Missing Cloudflare R2 configuration.')

    return boto3.client(
        's3',
        endpoint_url=settings.r2_endpoint_url,
        aws_access_key_id=settings.r2_access_key_id,
        aws_secret_access_key=settings.r2_secret_access_key,
        region_name='auto',
        config=Config(signature_version='s3v4'),
    )


queue_client = QueueClient.from_connection_string(
    settings.resolved_queue_connection_string,
    queue_name=settings.queue_name,
)


def ensure_storage_ready() -> None:
    try:
        queue_client.create_queue()
    except Exception:  # noqa: BLE001
        pass

    if settings.has_r2_config:
        get_r2_client().head_bucket(Bucket=settings.r2_bucket)


def make_blob_path(user_id: str, check_in_id: str, kind: str) -> str:
    extension = 'mp4' if kind == 'video' else 'm4a'
    return f'{user_id}/{check_in_id}/{kind}.{extension}'


def create_upload_url(blob_path: str) -> str:
    content_type = 'video/mp4' if blob_path.endswith('.mp4') else 'audio/mp4'
    return get_r2_client().generate_presigned_url(
        'put_object',
        Params={
            'Bucket': settings.r2_bucket,
            'Key': blob_path,
            'ContentType': content_type,
        },
        ExpiresIn=1800,
        HttpMethod='PUT',
    )


def download_media_to_temp(blob_path: str) -> str:
    suffix = '.mp4' if blob_path.endswith('.mp4') else '.m4a'
    handle = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    response = get_r2_client().get_object(Bucket=settings.r2_bucket, Key=blob_path)
    handle.write(response['Body'].read())
    handle.close()
    return handle.name


def delete_media_object(blob_path: str) -> None:
    try:
        get_r2_client().delete_object(Bucket=settings.r2_bucket, Key=blob_path)
    except Exception:  # noqa: BLE001
        pass


def enqueue_check_in(check_in_id: str) -> None:
    queue_client.send_message(json.dumps({'check_in_id': check_in_id}))
