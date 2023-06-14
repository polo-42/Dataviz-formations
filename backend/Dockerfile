FROM node

WORKDIR /usr/src/app

COPY package*.json ./
COPY graphdb ./graphdb

RUN npm install

COPY serverFormations.js ./

EXPOSE 3000

CMD ["node", "serverFormations.js"]