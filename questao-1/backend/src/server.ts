import express from 'express';

const app = express();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const port = Number(process.env.PORT) || 3333;

app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`API em http://127.0.0.1:${port}`);
});
