FROM node:18-alpine

WORKDIR /app

# Instalar dependencias del sistema
RUN apk add --no-cache \
    chromium \
    firefox-esr \
    ca-certificates

# Copiar package.json
COPY package*.json ./

# Instalar dependencias npm
RUN npm ci

# Copiar proyecto
COPY . .

# Instalar browsers de Playwright
RUN npx playwright install chromium firefox

# Verificar instalación
RUN npm run test:cypress -- --version
RUN npx playwright --version

# Por defecto, ejecutar todos los tests
CMD ["npm", "run", "test:all"]
