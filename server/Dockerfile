# server/Dockerfile

# use Node.js 18 lightweight alpine image
FROM node:18-alpine

# set working directory inside the container
WORKDIR /app

# copy package files first — this way Docker caches npm install
# and only re-runs it if package.json changes
COPY package*.json ./

# install dependencies
RUN npm install --production

# copy the rest of the server files
COPY . .

# expose the port the server runs on
EXPOSE 5000

# start the server
CMD ["node", "server.js"]