#!/bin/bash
set -e

HOST_IP=$(ip route get 1 | awk '{print $7; exit}')
echo "HOST_IP=${HOST_IP}" > .env
echo "IP detectado: $HOST_IP"

docker compose down ${1:+-v}
docker compose up --build
