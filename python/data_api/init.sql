DROP DATABASE IF EXISTS test_db;    

CREATE DATABASE test_db;

\c test_db;

CREATE TABLE IF NOT EXISTS "unusual_trade" (
    "createdAt" integer,
    "updatedAt" integer DEFAULT '0',
    "id" SERIAL NOT NULL,
    "ts" bigint NOT NULL,
    "date" character varying(10) NOT NULL,
    "ticker" character varying(10) NOT NULL,
    "contract" character varying(21) NOT NULL,
    "expiration" character varying(10) NOT NULL,
    "strike" real NOT NULL,
    "last_price" real NOT NULL,
    "sentiment" smallint NOT NULL,
    "otm" real NOT NULL,
    "trade" character varying(100) NOT NULL,
    "pop" real NOT NULL,
    "premium" real NOT NULL,
    "less_than_million" boolean NOT NULL,
    "size" smallint NOT NULL,
    "relative_size" smallint NOT NULL,
    CONSTRAINT "PK_0c817f8989b87d3b38c73b1d4e0" PRIMARY KEY ("id")
)