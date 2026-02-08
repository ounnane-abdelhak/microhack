FROM postgres:17-alpine

# Match these exactly to your Backend .env file:
ENV POSTGRES_USER=portflow
ENV POSTGRES_PASSWORD=portflow
ENV POSTGRES_DB=hack_db

# Copy init script (optional, but good for custom setup)
COPY init.sql /docker-entrypoint-initdb.d/

EXPOSE 5432
