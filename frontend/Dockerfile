FROM node:20-alpine AS build

WORKDIR /app

ARG VITE_LOG_LEVEL=info
ENV VITE_LOG_LEVEL=$VITE_LOG_LEVEL

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]