FROM node:20

WORKDIR /app

# Copiar dependencias e instalarlas
COPY package*.json ./
RUN npm install --force

# Copiar todo el código
COPY . .

# Exponer el puerto
EXPOSE 3000

# Arrancar en modo producción
CMD ["npm", "run", "dev"]
