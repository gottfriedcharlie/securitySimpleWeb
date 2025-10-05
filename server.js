const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;
const USERS_FILE = path.join(__dirname, 'users.json');

function readUsers() { try { return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')); } catch { return {}; } }
function writeUsers(users) { fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2)); }

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  name: 'sid',
  secret: 'change-this-secret-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 }
}));

app.use(express.static(path.join(__dirname, 'public')));

function requireAuth(req, _res, next) {
  if (req.session?.user) return next();
  return _res.status(401).json({ error: 'Not authenticated' });
}

app.get('/api/me', (req, res) => res.json({ username: req.session?.user?.username ?? null }));

app.post('/api/signup', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const users = readUsers();
  if (users[username]) return res.status(409).json({ error: 'username already exists' });
  const passwordHash = await bcrypt.hash(password, 12);
  users[username] = { id: uuidv4(), username, passwordHash };
  writeUsers(users);
  res.json({ ok: true, message: 'account created — you can now log in' });
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body || {};
  const users = readUsers();
  const u = users[username];
  if (!u) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, u.passwordHash);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  req.session.user = { id: u.id, username: u.username };
  res.json({ ok: true });
});

app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

app.get('/api/secret', requireAuth, (req, res) =>
  res.json({ secret: `Hello ${req.session.user.username}! 🎉 This is protected.` })
);

// Serve protected page regardless; it will call /api/secret to verify login.
app.get('/protected', (_req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'protected.html'))
);

app.listen(PORT, () => console.log(`✅ http://localhost:${PORT}`));
