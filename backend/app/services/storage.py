import boto3
from botocore.exceptions import ClientError
from app.core.config import settings

def get_s3():
    return boto3.client(
        "s3",
        endpoint_url=settings.rustfs_endpoint,
        aws_access_key_id=settings.rustfs_access_key,
        aws_secret_access_key=settings.rustfs_secret_key,
        region_name=settings.rustfs_region,
    )

def ensure_bucket():
    try:
        s3 = get_s3()
        s3.head_bucket(Bucket=settings.rustfs_bucket)
    except ClientError:
        get_s3().create_bucket(Bucket=settings.rustfs_bucket)

def upload_image(file, object_key: str, content_type: str):
    s3 = get_s3()
    s3.upload_fileobj(
        file, settings.rustfs_bucket, object_key,
        ExtraArgs={"ContentType": content_type}
    )
    return f"{settings.rustfs_public_base_url.rstrip('/')}/{object_key}"
