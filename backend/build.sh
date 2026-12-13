#!/usr/bin/env bash
# Script de build Render — backend GGBS Boutique
set -o errexit
pip install -r requirements.txt
python manage.py collectstatic --noinput
python manage.py migrate --noinput
python manage.py seed_ggbs                      # sans effet si les produits existent déjà
if [ -n "$DJANGO_SUPERUSER_USERNAME" ]; then
  python manage.py createsuperuser --noinput || true   # ignore si l'admin existe déjà
fi
