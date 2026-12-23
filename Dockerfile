FROM nginx:alpine

# Copy static frontend assets into Nginx's web root
COPY index.html styles.css app.js /usr/share/nginx/html/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
