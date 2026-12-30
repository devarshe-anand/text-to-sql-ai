## Database setup

1. Install PostgreSQL and create an empty database named `text_to_sql_db`.
2. Copy `.env.example` to `.env` and fill in your password and port.
3. Install dependencies and build the database:

```bash
npm install
npx prisma migrate deploy
npx prisma generate
npm run db:seed
```

The seed script wipes and refills the tables, and it refuses to run on any
database not named `text_to_sql_db` or when `NODE_ENV=production`.


## LLM setup

Create a free API key in Google AI Studio and fill in the `LLM_` variables from `.env.example` in your `.env`.

`POST /api/query/generate` with `{"question": "..."}` returns SQL without running it.
