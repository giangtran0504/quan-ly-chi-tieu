FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# This creates the /app/dist folder
RUN npm run build 
EXPOSE 5000
# Ensure this matches where your build output goes
CMD ["node", "dist/index.js"]