from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible
from django.conf import settings
import cloudinary
import cloudinary.uploader
import cloudinary.api


@deconstructible
class MediaCloudinaryStorage(Storage):
    def __init__(self):
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_STORAGE['CLOUD_NAME'],
            api_key=settings.CLOUDINARY_STORAGE['API_KEY'],
            api_secret=settings.CLOUDINARY_STORAGE['API_SECRET'],
            secure=True,
        )

    def _save(self, name, content):
        clean_name = name.replace('\\', '/')
        if '.' in clean_name:
            public_id, ext = clean_name.rsplit('.', 1)
        else:
            public_id, ext = clean_name, ''

        result = cloudinary.uploader.upload(
            content,
            public_id=public_id,
            overwrite=True,
            resource_type='auto',
        )
        return f"{result['public_id']}.{ext}" if ext else result['public_id']

    def _open(self, name, mode='rb'):
        return None

    def url(self, name):
        if not name:
            return ''
        if name.startswith('http'):
            return name
        cloud_name = settings.CLOUDINARY_STORAGE['CLOUD_NAME']
        return f"https://res.cloudinary.com/{cloud_name}/image/upload/{name}"

    def exists(self, name):
        return False

    def delete(self, name):
        if not name:
            return
        public_id = name.rsplit('.', 1)[0] if '.' in name else name
        try:
            cloudinary.uploader.destroy(public_id)
        except Exception:
            pass