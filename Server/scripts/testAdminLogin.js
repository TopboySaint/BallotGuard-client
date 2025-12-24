require('dotenv').config();

(async () => {
  try {
    const res = await fetch('http://localhost:8888/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      }),
    });
    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Body:', text);
    process.exit(res.ok ? 0 : 1);
  } catch (e) {
    console.error('Request failed:', e);
    process.exit(1);
  }
})();
