#!/bin/sh
set -eu

mkdir -p /app/JWT-keys /app/uploads/avatars

if [ ! -f /app/JWT-keys/private.key ] || [ ! -f /app/JWT-keys/public.key ]; then
  openssl genpkey -algorithm RSA -out /app/JWT-keys/private.key -pkeyopt rsa_keygen_bits:2048
  openssl rsa -pubout -in /app/JWT-keys/private.key -out /app/JWT-keys/public.key
fi

exec java -jar /app/app.jar
