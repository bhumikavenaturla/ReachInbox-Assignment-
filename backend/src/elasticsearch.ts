/**
 * Minimal Elasticsearch integration using @elastic/elasticsearch client.
 * Indexes emails into index `emails`.
 */
import { Client } from '@elastic/elasticsearch';
import dotenv from 'dotenv';
dotenv.config();

const client = new Client({ node: process.env.ELASTIC_URL || 'http://localhost:9200' });

export async function ensureIndex() {
  const exists = await client.indices.exists({ index: 'emails' });
  if (!exists) {
    await client.indices.create({
      index: 'emails',
      body: {
        mappings: {
          properties: {
            id: { type: 'keyword' },
            account: { type: 'keyword' },
            folder: { type: 'keyword' },
            subject: { type: 'text' },
            from: { type: 'text' },
            to: { type: 'text' },
            date: { type: 'date' },
            text: { type: 'text' },
            ai_label: { type: 'keyword' }
          }
        }
      }
    });
  }
}

export async function indexEmail(doc:any) {
  await ensureIndex();
  await client.index({
    index: 'emails',
    id: doc.id,
    body: doc
  });
  await client.indices.refresh({ index: 'emails' });
  console.log('Indexed email', doc.subject || doc.id);
}

export async function searchEmails(q:string) {
  await ensureIndex();
  const resp = await client.search({
    index: 'emails',
    body: {
      size: 50,
      query: {
        multi_match: {
          query: q,
          fields: ['subject', 'from', 'to', 'text']
        }
      }
    }
  });
  return resp.hits.hits.map((h:any) => h._source);
}

export async function listEmails(opts:{from?:string,size?:number}) {
  await ensureIndex();
  const resp = await client.search({
    index: 'emails',
    body: {
      size: opts.size || 50,
      sort: [{ date: { order: 'desc' } }]
    }
  });
  return resp.hits.hits.map((h:any) => h._source);
}
