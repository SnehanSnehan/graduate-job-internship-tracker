# client/Dockerfile

# stage 1 — build the React app
FROM node:20-alpine AS builder

WORKDIR /app

# copy package files and install dependencies
COPY package*.json ./
RUN npm install

# copy all source files
COPY . .

# build the React app for production
RUN npm run build

# stage 2 — serve the built files with nginx
FROM nginx:1.25-alpine

# copy the built React files into nginx's serving folder
COPY --from=builder /app/dist /usr/share/nginx/html

# copy our custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# expose port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]