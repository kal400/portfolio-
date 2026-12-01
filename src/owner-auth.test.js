import test from 'node:test';
import assert from 'node:assert/strict';
import { OWNER_EMAIL, OWNER_ID, emailOwnerSignInLink, isPortfolioOwner, signInOwner, requireOwner } from './owner-auth.js';

test('email sign-in targets only the existing owner and the live admin callback', async () => {
  const requests = [];
  const client = { auth: { signInWithOtp: async input => {
    requests.push(input);
    return { error: null };
  } } };
  await assert.rejects(emailOwnerSignInLink(client, 'other@example.com'), /owner account/);
  assert.equal(requests.length, 0);
  await emailOwnerSignInLink(client, ` ${OWNER_EMAIL.toUpperCase()} `);
  assert.deepEqual(requests, [{ email: OWNER_EMAIL, options: {
    shouldCreateUser: false, emailRedirectTo: 'https://kalab-admin.vercel.app/',
  } }]);
});

test('local admin flags and matching email cannot grant owner access', () => {
  assert.equal(isPortfolioOwner({ email: 'kaleabawoe@gmail.com', role: 'owner' }), false);
  assert.equal(isPortfolioOwner({ id: 'someone-else', email: 'kaleabawoe@gmail.com' }), false);
  assert.equal(isPortfolioOwner({ id: OWNER_ID }), true);
});

test('sign-in requires an actual owner session and preserves password whitespace', async () => {
  let credentials;
  const user = { id: OWNER_ID };
  const client = { auth: { signInWithPassword: async input => {
    credentials = input;
    return { data: { user, session: { access_token: 'test-session' } }, error: null };
  } } };
  assert.equal(await signInOwner(client, ' owner@example.com ', ' password '), user);
  assert.deepEqual(credentials, { email: 'owner@example.com', password: ' password ' });
});

test('another authenticated user is signed out and denied', async () => {
  let signedOut = false;
  const client = { auth: {
    signInWithPassword: async () => ({ data: { user: { id: 'someone-else' }, session: { access_token: 'test-session' } } }),
    signOut: async ({ scope }) => { signedOut = scope === 'local'; },
  } };
  await assert.rejects(signInOwner(client, 'other@example.com', 'password'), /does not have access/);
  assert.equal(signedOut, true);
});

test('uploads require a currently validated owner', async () => {
  await assert.rejects(requireOwner({ auth: { getUser: async () => ({ data: { user: null }, error: new Error('expired') }) } }), /Please sign in/);
  const owner = { id: OWNER_ID };
  assert.equal(await requireOwner({ auth: { getUser: async () => ({ data: { user: owner }, error: null }) } }), owner);
});
