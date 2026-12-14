FROM caddy:2-alpine

WORKDIR /srv

COPY *.html favicon.svg share.jpg robots.txt sitemap.xml ./
COPY captures ./captures
COPY video ./video
COPY assets ./assets
COPY Caddyfile /etc/caddy/Caddyfile
