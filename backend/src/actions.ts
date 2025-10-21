/**
 * Actions like marking Interested: triggers Slack and external webhook.
 * Also updates the ES document (adds ai_label=Interested).
 */
import axios from 'axios';
import dotenv from 'dotenv';
import { Client } from '@elastic/elasticsearch';
dotenv.config();
const client = new Client({ node: process.env.ELASTIC_URL || 'http://localhost:9200' });

export async function markInterested(id: string) {
  // update the ES document
  await client.update({
    index: 'emails',
    id,
    body: {
      doc: { ai_label: 'Interested' }
    }
  });

  // fetch doc for payload
  const { body } = await client.get({ index: 'emails', id });
  const doc = body._source;

  // send Slack notification
  const slackUrl = process.env.SLACK_WEBHOOK_URL;
  if (slackUrl) {
    await axios.post(slackUrl, { text: `*Interested Email*\nSubject: ${doc.subject}\nFrom: ${doc.from}` });
  }

  // trigger external webhook (webhook.site recommended)
  const webhook = process.env.WEBHOOK_URL;
  if (webhook) {
    await axios.post(webhook, { event: 'interested_email', doc });
  }

  return { updated: true };
}
