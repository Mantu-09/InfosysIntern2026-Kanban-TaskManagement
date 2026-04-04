const BASE_URL = process.env.AUTH_API_BASE_URL || 'http://localhost:4000';

function getHeader(headers, name) {
  for (const [key, value] of headers.entries()) {
    if (key.toLowerCase() === name.toLowerCase()) {
      return value;
    }
  }
  return null;
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options);
  const text = await response.text();
  let body = null;

  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  return {
    status: response.status,
    body,
    headers: response.headers
  };
}

async function run() {
  const email = `smoke_${Date.now()}@example.com`;
  const password = 'Password123';

  console.log(`[smoke] Using API base URL: ${BASE_URL}`);

  const health = await requestJson('/api/health');
  if (health.status !== 200) {
    throw new Error(`Health check failed. Status: ${health.status}`);
  }

  const signup = await requestJson('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Smoke User',
      email,
      password,
      confirmPassword: password
    })
  });

  if (signup.status !== 201) {
    throw new Error(`Signup failed. Status: ${signup.status} Body: ${JSON.stringify(signup.body)}`);
  }

  const signupCookie = getHeader(signup.headers, 'set-cookie');
  if (!signupCookie) {
    throw new Error('Signup did not return refresh cookie.');
  }

  const login = await requestJson('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (login.status !== 200 || !login.body?.token) {
    throw new Error(`Login failed. Status: ${login.status} Body: ${JSON.stringify(login.body)}`);
  }

  const accessToken = login.body.token;
  const loginCookie = getHeader(login.headers, 'set-cookie') || signupCookie;

  const me = await requestJson('/api/auth/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (me.status !== 200 || me.body?.user?.email !== email) {
    throw new Error(`Me endpoint failed. Status: ${me.status} Body: ${JSON.stringify(me.body)}`);
  }

  const refresh = await requestJson('/api/auth/refresh', {
    method: 'POST',
    headers: {
      Cookie: loginCookie
    }
  });

  if (refresh.status !== 200 || !refresh.body?.token) {
    throw new Error(`Refresh failed. Status: ${refresh.status} Body: ${JSON.stringify(refresh.body)}`);
  }

  const logout = await requestJson('/api/auth/logout', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Cookie: loginCookie
    }
  });

  if (logout.status !== 204) {
    throw new Error(`Logout failed. Status: ${logout.status} Body: ${JSON.stringify(logout.body)}`);
  }

  console.log('[smoke] PASS: signup/login/me/refresh/logout flow is working.');
}

run().catch((error) => {
  console.error(`[smoke] FAIL: ${error.message}`);
  process.exit(1);
});
