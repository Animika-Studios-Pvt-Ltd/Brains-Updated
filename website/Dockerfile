FROM nginx:alpine
RUN rm -rf /usr/share/nginx/html/*
COPY *.html *.css *.js *.json robots.txt sitemap.xml llms.txt /usr/share/nginx/html/
COPY Brains /usr/share/nginx/html/Brains
COPY static /usr/share/nginx/html/static
COPY .well-known /usr/share/nginx/html/.well-known
EXPOSE 8080
CMD ["sh", "-c", "sed -i 's/listen  *80;/listen 8080;/g' /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]
