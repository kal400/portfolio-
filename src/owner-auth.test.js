import test from 'node:test';
import assert from 'node:assert/strict';
import { OWNER_ID, isPortfolioOwner, signInOwner, requireOwner } from './owner-auth.js';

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
