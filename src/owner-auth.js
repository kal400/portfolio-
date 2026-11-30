export const OWNER_ID = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f';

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

export async function requireOwner(client) {
  const { data, error } = await client.auth.getUser();
  if (error || !isPortfolioOwner(data?.user)) {
    throw new Error('Please sign in with your portfolio owner account, then try again.');
  }
  return data.user;
}
