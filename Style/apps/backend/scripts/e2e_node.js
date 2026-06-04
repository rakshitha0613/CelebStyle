// Simple E2E script using built-in fetch (Node 18+)
async function run() {
  const base = 'http://localhost:4000';
  const email = `e2e.complete+${Date.now()}@example.com`;
  const registerRes = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'E2E Complete', email, password: 'Password1' }),
  });
  const regBody = await registerRes.json().catch(() => null);
  console.log('register status', registerRes.status, regBody ? regBody.message || '' : '');
  if (!registerRes.ok) process.exitCode = 2;
  const setCookie = registerRes.headers.get('set-cookie');
  console.log('set-cookie:', setCookie);
  const refreshCookie = setCookie ? setCookie.split(';')[0] : null;

  // call refresh with cookie
  const refreshRes = await fetch(`${base}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: refreshCookie || '' },
  });
  const refreshBody = await refreshRes.json().catch(() => null);
  console.log('refresh status', refreshRes.status, refreshBody?.message || '');
  const token = refreshBody?.data?.token;
  console.log('new access token present:', Boolean(token));

  // fetch profile using token
  const userId = regBody?.data?.id;
  if (!token || !userId) {
    console.error('Missing token or userId; aborting');
    process.exitCode = 3;
    return;
  }
  const profileRes = await fetch(`${base}/api/auth/profile/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
  const profileBody = await profileRes.json().catch(() => null);
  console.log('profile status', profileRes.status, profileBody?.data || profileBody?.message || '');
}

run().catch((e) => { console.error(e); process.exitCode = 99; });
