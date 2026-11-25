# Imagen base de Node.js
FROM node:24-alpine

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiar manifiestos e instalar dependencias de producción
COPY package*.json ./
RUN npm ci --omit=dev

# Copiar el código del backend
COPY . .

# Puerto de la API
EXPOSE 3000

# Comando de inicio
CMD ["npm", "start"]