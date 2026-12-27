FROM node:22-bookworm

# Dependencias de Cypress (Electron). Playwright instala las de sus navegadores.
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgtk2.0-0 libgtk-3-0 libgbm1 libnotify4 libnss3 libxss1 \
    libasound2 libxtst6 xauth xvfb \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN chown node:node /app
COPY --chown=node:node package*.json ./

# Mantener la caché de Cypress en el HOME del usuario que ejecuta los tests.
USER node
RUN HUSKY=0 npm ci

USER root
RUN ./node_modules/.bin/playwright install-deps chromium firefox \
    && rm -rf /var/lib/apt/lists/*

USER node
RUN ./node_modules/.bin/playwright install chromium firefox \
    && ./node_modules/.bin/cypress verify

COPY --chown=node:node . .

# El runner ejecuta tareas finitas sin servidor HTTP. Comprobar los binarios y permisos.
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD test -w /app && test -x node_modules/.bin/cypress && test -x node_modules/.bin/playwright || exit 1

CMD ["npm", "run", "test:all"]
