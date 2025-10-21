import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import cors from 'cors';
import { startImapSync } from './imapSync';
import { searchEmails, listEmails, indexEmail } from './elasticsearch';
import { markInterested } from './actions';

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(cors());

app.get('/emails', async (req, res) => {
  const from = req.query.from as string | undefined;
  const size = Number(req.query.size || 50);
  const resp = await listEmails({from, size});
  res.json(resp);
});

app.get('/search', async (req, res) => {
  const q = req.query.q as string || '';
  const resp = await searchEmails(q);
  res.json(resp);
});

app.post('/mark-interested', async (req, res) => {
  const id = req.body.id;
  if (!id) return res.status(400).json({error:'id required'});
  const result = await markInterested(id);
  res.json({ok:true, result});
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, async () => {
  console.log(`Backend listening on ${PORT}`);
  // start IMAP sync for two accounts (configured via env)
  startImapSync();
});
