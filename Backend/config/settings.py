"""
Django settings for config project.
"""

import os
from pathlib import Path
from datetime import timedelta

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Detect environment: Local Windows (nt) vs Live Linux (PythonAnywhere)
IS_LOCAL_WINDOWS = os.name == 'nt'
IS_PRODUCTION = not IS_LOCAL_WINDOWS

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = os.environ.get(
    'DJANGO_SECRET_KEY',
    'django-insecure-2+$&1xpcvnmsv0egb)f^2idq30x%m8$r67c7abh52td2^46uip'
)

# DEBUG only on local Windows; False on live server
DEBUG = IS_LOCAL_WINDOWS

ALLOWED_HOSTS = [
    'fooddonationhub.pythonanywhere.com',
    '127.0.0.1',
    'localhost',
]

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'corsheaders',
    'rest_framework',
    'accounts',
    'donations',
    'deliveries',
]

# Cloudinary apps only on live server
if IS_PRODUCTION:
    INSTALLED_APPS.insert(6, 'cloudinary_storage')  # must be before staticfiles
    INSTALLED_APPS.append('cloudinary')

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# CORS (Local Vite + Vercel Live Frontend)
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://arslan-food-share-hub-cz2a.vercel.app",
]

CSRF_TRUSTED_ORIGINS = [
    "https://fooddonationhub.pythonanywhere.com",
    "https://arslan-food-share-hub-cz2a.vercel.app",
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'

# ================= DATABASE =================
if IS_LOCAL_WINDOWS:
    # LOCAL WINDOWS MYSQL
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.mysql',
            'NAME': 'food_donation_db',
            'USER': 'root',
            'PASSWORD': 'arslan_1122',
            'HOST': '127.0.0.1',
            'PORT': '3306',
        }
    }
else:
    

    # LIVE PYTHONANYWHERE SETTINGS (SQLite)
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }



# LIVE PYTHONANYWHERE -> TiDB CLOUD (MySQL Compatible)
    # DATABASES = {
    #     'default': {
    #         'ENGINE': 'django.db.backends.mysql',
    #         'NAME': 'test',
    #         'USER': 'eVcjAk7JcayZNUR.root',
    #         'PASSWORD': 'Zy2AwOLephERxHLZ',
    #         'HOST': 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
    #         'PORT': '4000',
    #         'OPTIONS': {
    #             'ssl': {
    #                 'ca': '/etc/ssl/certs/ca-certificates.crt',
    #             },
    #         },
    #     }
    # }

AUTH_USER_MODEL = 'accounts.User'

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# ================= STATIC & MEDIA =================
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

# Cloudinary Media Storage on Live Server (Django 5.2+ STORAGES format)
if IS_PRODUCTION:
    CLOUDINARY_STORAGE = {
        'CLOUD_NAME': 'fjojkqvi',
        'API_KEY': '932764226964987',
        'API_SECRET': '**********',
    }

    # STORAGES = {
    #     "default": {
    #         "BACKEND": "config.cloudinary_storage.MediaCloudinaryStorage",
    #     },
    #     "staticfiles": {
    #         "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
    #     },
    # }

    # HTTPS proxy ke liye (taake build_absolute_uri https:// de)
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')






# if IS_PRODUCTION:
#     CLOUDINARY_STORAGE = {
#         'CLOUD_NAME': os.environ.get('CLOUDINARY_CLOUD_NAME', 'REPLACE_WITH_YOUR_CLOUD_NAME'),
#         'API_KEY': os.environ.get('CLOUDINARY_API_KEY', 'REPLACE_WITH_YOUR_API_KEY'),
#         'API_SECRET': os.environ.get('CLOUDINARY_API_SECRET', 'REPLACE_WITH_YOUR_API_SECRET'),
#     }

#     STORAGES = {
#         "default": {
#             "BACKEND": "cloudinary_storage.storage.MediaCloudinaryStorage",
#         },
#         "staticfiles": {
#             "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
#         },
#     }

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# ================= AUTH & JWT =================
AUTHENTICATION_BACKENDS = [
    'accounts.backend.EmailBackend',
    'django.contrib.auth.backends.ModelBackend',
]

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=4),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
}





































# """
# Django settings for config project.

# Generated by 'django-admin startproject' using Django 5.2.17.

# For more information on this file, see
# https://docs.djangoproject.com/en/5.2/topics/settings/

# For the full list of settings and their values, see
# https://docs.djangoproject.com/en/5.2/ref/settings/
# """

# from pathlib import Path

# # Build paths inside the project like this: BASE_DIR / 'subdir'.
# BASE_DIR = Path(__file__).resolve().parent.parent


# # Quick-start development settings - unsuitable for production
# # See https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/

# # SECURITY WARNING: keep the secret key used in production secret!
# SECRET_KEY = 'django-insecure-2+$&1xpcvnmsv0egb)f^2idq30x%m8$r67c7abh52td2^46uip'

# # SECURITY WARNING: don't run with debug turned on in production!
# DEBUG = True

# ALLOWED_HOSTS = []


# # Application definition

# INSTALLED_APPS = [
#     'django.contrib.admin',
#     'django.contrib.auth',
#     'django.contrib.contenttypes',
#     'django.contrib.sessions',
#     'django.contrib.messages',
#     'django.contrib.staticfiles',
#     'corsheaders',
#     'accounts',
#     'donations',
#     'deliveries',
#     'rest_framework', 
# ]

# MIDDLEWARE = [
#     'corsheaders.middleware.CorsMiddleware',
#     'django.middleware.security.SecurityMiddleware',
#     'django.contrib.sessions.middleware.SessionMiddleware',
#     'django.middleware.common.CommonMiddleware',
#     'django.middleware.csrf.CsrfViewMiddleware',
#     'django.contrib.auth.middleware.AuthenticationMiddleware',
#     'django.contrib.messages.middleware.MessageMiddleware',
#     'django.middleware.clickjacking.XFrameOptionsMiddleware',
# ]
# CORS_ALLOWED_ORIGINS = [
#     "http://localhost:5173",
# ]

# ROOT_URLCONF = 'config.urls'

# TEMPLATES = [
#     {
#         'BACKEND': 'django.template.backends.django.DjangoTemplates',
#         'DIRS': [],
#         'APP_DIRS': True,
#         'OPTIONS': {
#             'context_processors': [
#                 'django.template.context_processors.request',
#                 'django.contrib.auth.context_processors.auth',
#                 'django.contrib.messages.context_processors.messages',
#             ],
#         },
#     },
# ]

# WSGI_APPLICATION = 'config.wsgi.application'


# # Database
# # https://docs.djangoproject.com/en/5.2/ref/settings/#databases

# DATABASES = {
#     'default': {
#         'ENGINE': 'django.db.backends.mysql',
#         'NAME': 'food_donation_db',
#         'USER': 'root',
#         'PASSWORD': 'arslan_1122',
#         'HOST': '127.0.0.1',
#         'PORT': '3306',
#     }
# }
# AUTH_USER_MODEL = 'accounts.User'


# # Password validation
# # https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

# AUTH_PASSWORD_VALIDATORS = [
#     {
#         'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
#     },
#     {
#         'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
#     },
#     {
#         'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
#     },
#     {
#         'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
#     },
# ]


# # Internationalization
# # https://docs.djangoproject.com/en/5.2/topics/i18n/

# LANGUAGE_CODE = 'en-us'

# TIME_ZONE = 'UTC'

# USE_I18N = True

# USE_TZ = True


# # Static files (CSS, JavaScript, Images)
# # https://docs.djangoproject.com/en/5.2/howto/static-files/

# STATIC_URL = 'static/'

# # Default primary key field type
# # https://docs.djangoproject.com/en/5.2/ref/settings/#default-auto-field

# DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'





# AUTHENTICATION_BACKENDS = [
#     'accounts.backend.EmailBackend',
#     'django.contrib.auth.backends.ModelBackend',
# ]



# from datetime import timedelta
# SIMPLE_JWT = {
#     "ACCESS_TOKEN_LIFETIME": timedelta(hours=4),
#     "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
# }





# REST_FRAMEWORK = {
#     'DEFAULT_AUTHENTICATION_CLASSES': (
#         'rest_framework_simplejwt.authentication.JWTAuthentication',
#     ),
# }



# # Media files (user uploads)
# MEDIA_URL = '/media/'
# MEDIA_ROOT = BASE_DIR / 'media'