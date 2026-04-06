-- Run this manually in psql or pgAdmin to create the database and initial schema

CREATE DATABASE procure_ai;

-- Connect to procure_ai, then run:

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS health_check (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  checked_at TIMESTAMPTZ DEFAULT NOW()
);