# ===================================================
# Dockerfile for Datacomp PostgreSQL 16 Database
# ===================================================
FROM postgres:16-alpine

ENV POSTGRES_USER=postgres
ENV POSTGRES_PASSWORD=postgrespassword
ENV POSTGRES_DB=datacomp_db

COPY backend/prisma/migrations/0001_baseline/migration.sql /docker-entrypoint-initdb.d/01_init.sql
COPY backend/prisma/init_sequence.sql /docker-entrypoint-initdb.d/02_sequence.sql

EXPOSE 5432

HEALTHCHECK --interval=10s --timeout=5s --start-period=10s --retries=5 \
  CMD pg_isready -U ${POSTGRES_USER:-postgres} -d ${POSTGRES_DB:-datacomp_db} || exit 1
