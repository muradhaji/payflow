// One-off data migration for spec 006: turns the calendar dates stored as
// Date values (midnight UTC) into YYYY-MM-DD strings, for every installment's
// startDate and each payment's date. The paid date and the timestamps stay
// Date values. It works on the raw collection, so no Mongoose casting.
//
// Run from apps/api (the connection string comes from the environment, never
// from an argument, so it does not end up in the shell history):
//
//   MONGO_URI="..." npx ts-node --transpile-only scripts/migrate-006-dates.ts --db payflow-dev
//   ... --db payflow-dev --apply --backup ~/payflow-dev-before-006.json
//   ... --db payflow-dev --verify
//   ... --db payflow-dev --restore ~/payflow-dev-before-006.json
//
// --db must name the database the connection string points to; the script
// stops otherwise. Without --apply, --verify or --restore it is a dry run.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import mongoose from 'mongoose';

const { EJSON } = mongoose.mongo.BSON;

type Doc = Record<string, unknown> & {
  _id: unknown;
  startDate?: unknown;
  monthlyPayments?: Record<string, unknown>[];
};

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
};
const flag = (name: string) => process.argv.includes(name);

const toDay = (value: unknown) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : value;

// The installments that still hold a Date in a calendar-date field.
const OLD_FORMAT = {
  $or: [
    { startDate: { $type: 'date' } },
    { 'monthlyPayments.date': { $type: 'date' } },
  ],
};

function fail(message: string): never {
  console.error(`Stopped: ${message}`);
  process.exit(1);
}

async function main() {
  const uri = process.env.MONGO_URI;
  const expectedDb = arg('--db');
  if (!uri) fail('set MONGO_URI in the environment.');
  if (!expectedDb) fail('name the database with --db <name>.');

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15_000 });
  const db = mongoose.connection.db!;
  console.log(`Connected to database "${db.databaseName}".`);
  if (db.databaseName !== expectedDb) {
    fail(
      `--db says "${expectedDb}", but the connection string points to "${db.databaseName}".`
    );
  }
  const installments = db.collection<Doc>('installments');

  const total = await installments.countDocuments();
  const old = await installments.find(OLD_FORMAT).toArray();
  console.log(
    `${total} installments, ${old.length} with Date values in calendar dates.`
  );

  if (flag('--verify')) {
    if (old.length > 0)
      fail(`${old.length} installments still hold Date values.`);
    console.log('Verified: every calendar date is a YYYY-MM-DD string.');
    return;
  }

  if (flag('--restore')) {
    const file = arg('--restore');
    if (!file || !existsSync(file)) fail(`backup file not found: ${file}`);
    const docs = EJSON.parse(readFileSync(file, 'utf8')) as Doc[];
    for (const doc of docs) {
      await installments.replaceOne({ _id: doc._id }, doc);
    }
    console.log(`Restored ${docs.length} installments from ${file}.`);
    return;
  }

  const changes = old.map((doc) => ({
    _id: doc._id,
    startDate: toDay(doc.startDate),
    monthlyPayments: (doc.monthlyPayments ?? []).map((p) => ({
      ...p,
      date: toDay(p.date),
    })),
  }));

  for (const change of changes.slice(0, 5)) {
    console.log(
      `  ${String(change._id)}: startDate ${change.startDate}, dates ${change.monthlyPayments.map((p) => p.date).join(', ')}`
    );
  }
  if (changes.length > 5) console.log(`  … and ${changes.length - 5} more`);

  if (!flag('--apply')) {
    console.log(
      'Dry run: nothing changed. Add --apply --backup <file> to write.'
    );
    return;
  }

  const backup = arg('--backup');
  if (!backup) fail('--apply needs --backup <file>.');
  if (existsSync(backup)) fail(`backup file already exists: ${backup}`);
  writeFileSync(backup, EJSON.stringify(old, undefined, 2));
  console.log(`Backed up ${old.length} installments to ${backup}.`);

  for (const { _id, startDate, monthlyPayments } of changes) {
    await installments.updateOne(
      { _id },
      { $set: { startDate, monthlyPayments } }
    );
  }
  console.log(`Updated ${changes.length} installments. Run --verify next.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
