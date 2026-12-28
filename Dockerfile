# Self-hosting: docker build -t polar-drift . && docker run -p 8080:80 polar-drift
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html sw.js manifest.webmanifest og-image.jpg /usr/share/nginx/html/
COPY icons /usr/share/nginx/html/icons
COPY models /usr/share/nginx/html/models
RUN rm -f /usr/share/nginx/html/models/assets.js
