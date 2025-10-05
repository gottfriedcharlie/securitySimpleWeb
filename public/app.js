const $ = (id) => document.getElementById(id);

async function getMe() {
  const r = await fetch('/api/me');
  const data = await r.json();
  $('who').textContent = data.username ? `Signed in as ${data.username}` : 'Not signed in';
}

async function post(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {})
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'request failed');
  return data;
}

$('loginBtn').onclick = async () => {
  $('msg').textContent = '';
  try {
    await post('/api/login', { username: $('u').value.trim(), password: $('p').value });
    $('msg').textContent = 'Logged in!';
    await getMe();
  } catch (e) {
    $('msg').textContent = e.message;
  }
};

$('signupBtn').onclick = async () => {
  $('msg').textContent = '';
  try {
    const res = await post('/api/signup', { username: $('u').value.trim(), password: $('p').value });
    $('msg').textContent = res.message;
  } catch (e) {
    $('msg').textContent = e.message;
  }
};

$('logoutBtn').onclick = async () => {
  $('msg').textContent = '';
  try {
    await post('/api/logout');
    $('msg').textContent = 'Logged out';
    await getMe();
  } catch (e) {
    $('msg').textContent = e.message;
  }
};

$('goProtected').onclick = () => {
  window.location.href = '/protected';
};

getMe();
