export const OWNER_ID = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f';
export const OWNER_EMAIL = 'kaleabawoe@gmail.com';
export const OWNER_SIGN_IN_URL = 'https://kalab-admin.vercel.app/';

export const isPortfolioOwner = user => Boolean(user?.id && user.id === OWNER_ID);

export async function signInOwner(client, email, password) {
  const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
  if (!data?.session?.access_token || !isPortfolioOwner(data.user)) {
    await client.auth.signOut({ scope: 'local' });
    throw new Error('This account does not have access to this portfolio.');
  }
  return data.user;
}

export async function emailOwnerSignInLink(client, email, redirectTo = OWNER_SIGN_IN_URL) {
  if (email.trim().toLowerCase() !== OWNER_EMAIL) {
    throw new Error('Enter the email address for your portfolio owner account.');
  }
  const { error } = await client.auth.signInWithOtp({
    email: OWNER_EMAIL,
    options: { shouldCreateUser: false, emailRedirectTo: redirectTo },
  });
  if (error) throw error;
}

export async function sendOwnerPasswordReset(client, email, redirectTo = OWNER_SIGN_IN_URL) {
  if (email.trim().toLowerCase() !== OWNER_EMAIL) {
    throw new Error('Enter the email address for your portfolio owner account.');
  }
  const { error } = await client.auth.resetPasswordForEmail(OWNER_EMAIL, { redirectTo });
  if (error) throw error;
}

export async function updateOwnerPassword(client, newPassword) {
  if (!newPassword || newPassword.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  await requireOwner(client);
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

export async function requireOwner(client) {
  const { data, error } = await client.auth.getUser();
  if (error || !isPortfolioOwner(data?.user)) {
    throw new Error('Please sign in with your portfolio owner account, then try again.');
  }
  return data.user;
}
