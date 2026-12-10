# The upstream S-UI image is Alpine-based and contains the S-UI binary,
# frontend assets, and its required runtime libraries. Add only the small
# Nginx/envsubst layer needed to expose both services on Render's single port.
FROM alireza0/s-ui:latest

USER root
ENV GOMEMLIMIT=350MiB \
    GOGC=50 \
    PORT=10000 \
    PANEL_PATH=/freedom-panel \
    SUI_DB_FOLDER=/app/db

RUN apk add --no-cache nginx gettext-envsubst \
    && mkdir -p /run/nginx /var/log/nginx /etc/nginx/templates

COPY nginx.conf /etc/nginx/templates/nginx.conf.template
COPY entrypoint.sh /entrypoint.sh
RUN chmod 0755 /entrypoint.sh

EXPOSE 10000
ENTRYPOINT ["/entrypoint.sh"]
