FROM caddy:2-alpine

WORKDIR /srv

COPY index.html guide.html privacy.html terms.html favicon.svg share.jpg ./
COPY captures ./captures
COPY assets ./assets
COPY Caddyfile /etc/caddy/Caddyfile
