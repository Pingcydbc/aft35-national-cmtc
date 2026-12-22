#!/bin/sh
set -e

echo "Syncing Prisma schema to PostgreSQL..."
prisma db push --skip-generate

ADMIN_COUNT=$(node -e '
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
p.adminUser.count()
  .then((c) => { console.log(c); return p.$disconnect(); })
  .catch((err) => { console.error(err); process.exit(1); });
')

if [ "$ADMIN_COUNT" = "0" ]; then
  echo "Empty database detected — running initial seed..."
  NODE_PATH=/usr/local/lib/node_modules tsx prisma/seed.ts
else
  echo "Existing database detected ($ADMIN_COUNT admin users) — running non-destructive 35 sync..."
  NODE_PATH=/usr/local/lib/node_modules tsx prisma/update-to-35.ts --skip-if-offline
fi

echo "Starting Next.js server on port ${PORT:-3000}..."
exec node server.js
