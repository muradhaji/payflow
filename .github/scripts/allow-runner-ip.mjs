// Lets this CI machine reach the test database: adds its address to the Atlas
// access list for 30 minutes and waits until the entry is active (spec 020).
// Atlas deletes the entry by itself, so there is nothing to clean up.
import { isIPv4 } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';

const ATLAS = 'https://cloud.mongodb.com';
const MEDIA_TYPE = 'application/vnd.atlas.2023-01-01+json';
const LIFETIME_MS = 30 * 60_000; // longer than the time limit of the jobs
const TRIES = 5;
const ACTIVE_WITHIN_MS = 2 * 60_000;

// An error that another try can't fix.
class FinalError extends Error {}

function setting(name) {
  const value = process.env[name];
  if (!value) {
    throw new FinalError(`${name} is missing. See "Secrets" in docs/ci.md.`);
  }
  return value;
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(15_000),
  });
  const text = await response.text();
  if (response.ok) return text;

  const message = `${new URL(url).host} answered ${response.status}: ${text.slice(0, 300)}`;
  if (response.status === 401 || response.status === 403) {
    throw new FinalError(
      `${message}\nThe Atlas secret may have expired, or its role is wrong. ` +
        'How to renew it: "Secrets" in docs/ci.md.'
    );
  }
  throw new Error(message);
}

// Atlas refuses additions at the same time, and two jobs start together, so
// the pause grows and is random.
async function retry(what, action) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await action();
    } catch (error) {
      if (error instanceof FinalError || attempt === TRIES) throw error;
      console.log(`${what} failed (try ${attempt}): ${error.message}`);
      await sleep(1000 * 2 ** (attempt - 1) * (0.5 + Math.random()));
    }
  }
}

async function ownAddress() {
  const answer = (await request('https://checkip.amazonaws.com')).trim();
  // Exactly one address: a wrong answer must never open a whole range.
  if (!isIPv4(answer)) throw new Error('the answer is not one IPv4 address');
  return answer;
}

async function accessToken(id, secret) {
  const answer = await request(`${ATLAS}/api/oauth/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  return JSON.parse(answer).access_token;
}

async function main() {
  const id = setting('ATLAS_CLIENT_ID');
  const secret = setting('ATLAS_CLIENT_SECRET');
  const list = `${ATLAS}/api/atlas/v2/groups/${setting('ATLAS_PROJECT_ID')}/accessList`;

  const address = await retry('Finding the address', ownAddress);
  const token = await retry('Logging in to Atlas', () =>
    accessToken(id, secret)
  );
  const headers = { Authorization: `Bearer ${token}`, Accept: MEDIA_TYPE };

  await retry('Adding the address', () =>
    request(list, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': MEDIA_TYPE },
      body: JSON.stringify([
        {
          ipAddress: address,
          comment: `CI ${process.env.GITHUB_RUN_ID ?? 'run'}`,
          deleteAfterDate: new Date(Date.now() + LIFETIME_MS).toISOString(),
        },
      ]),
    })
  );
  console.log(`Added ${address} for 30 minutes.`);

  const start = Date.now();
  while (Date.now() - start < ACTIVE_WITHIN_MS) {
    const answer = await retry('Reading the status', () =>
      request(`${list}/${address}/status`, { headers })
    );
    const { STATUS: status } = JSON.parse(answer);
    if (status === 'ACTIVE') {
      const seconds = Math.round((Date.now() - start) / 1000);
      console.log(`Active after ${seconds} s.`);
      return;
    }
    if (status === 'FAILED') {
      throw new Error('Atlas could not activate the entry. Re-run the job.');
    }
    await sleep(3000);
  }
  throw new Error('The entry is not active after 2 minutes. Re-run the job.');
}

main().catch((error) => {
  console.error(`Atlas access: ${error.message}`);
  process.exit(1);
});
