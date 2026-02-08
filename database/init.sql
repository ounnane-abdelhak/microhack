-- 1. Create the Database
-- (Docker creates 'hack_db' automatically via ENV, but this is a fallback)
CREATE DATABASE hack_db;

-- 2. Connect to it
\c hack_db;

-- 3. We don't need to create the table or admin user here!
-- Your .env has "SEED_ADMIN=true" and "SEED_DEMO=true".
-- This means your NestJS Backend will automatically create the tables 
-- and the "admin@portflow.ma" user when it connects.
-- We just need to provide an empty, accessible database.
