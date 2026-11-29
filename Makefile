.PHONY: all certs up down logs build-check clear-images clean fclean re

all: up

certs:
	@if [ ! -f infrastructure/nginx/certs/cert.pem ] || [ ! -f infrastructure/nginx/certs/key.pem ]; then \
		echo "Generating self-signed SSL certificates..."; \
		sh infrastructure/nginx/gen-certs.sh; \
	fi

# Production: the frontend's last Dockerfile stage (next build + standalone server).
up: certs
	docker compose up -d --build

down:
	docker compose down

# Production build check without starting anything: builds the image up to its last stage (type check included).
build-check:
	docker compose build frontend

# Drop Next's resized-image cache (needed after replacing a public/ image but keeping its file name).
clear-images:
	docker compose exec frontend rm -rf /app/.next/dev/cache/images /app/.next/cache/images

logs:
	docker compose logs -f

clean:
	docker compose down -v --remove-orphans

fclean: clean
	docker compose down --rmi all -v --remove-orphans

re: fclean up