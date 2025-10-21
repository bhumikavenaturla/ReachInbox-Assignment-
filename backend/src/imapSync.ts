/**
 * IMAP real-time sync using node-imap with IDLE mode.
 * Provide credentials in .env (see .env.example).
 *
 * This module will:
 * - Connect to configured IMAP accounts
 * - Fetch last 30 days of messages on startup
 * - Listen for new messages via the IDLE/updates mechanism and call indexing
 *
 * Note: For production use, make the reconnect logic robust and handle rate limits.
 */
import Imap from 'node-imap';
import { simpleParser } from 'mailparser';
import { indexEmail } from './elasticsearch';
import dotenv from 'dotenv';
import { inspect } from 'util';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

function createImapConfig(prefix: string) {
  return {
    user: process.env[`IMAP_USER_${prefix}`],
    password: process.env[`IMAP_PASS_${prefix}`],
    host: process.env[`IMAP_HOST_${prefix}`],
    port: Number(process.env[`IMAP_PORT_${prefix}`] || 993),
    tls: (process.env[`IMAP_TLS_${prefix}`] || 'true') === 'true'
  };
}

export function startImapSync() {
  // supports accounts with numeric suffixes 1,2
  ['1','2'].forEach(suffix => {
    const cfg = createImapConfig(suffix);
    if (!cfg.user) {
      console.log(`IMAP account ${suffix} not configured, skipping`);
      return;
    }
    const imap = new Imap(cfg as any);

    function openInbox(cb:any) {
      imap.openBox('INBOX', true, cb);
    }

    imap.once('ready', function() {
      console.log('IMAP ready for', cfg.user);
      openInbox(async function(err:any, box:any) {
        if (err) throw err;
        // fetch last 30 days
        const since = new Date(Date.now() - 30*24*3600*1000);
        const searchCriteria = [['SINCE', since.toISOString()]];
        imap.search(['ALL', ['SINCE', since.toISOString()]], function(err:any, results:any) {
          if (err) { console.error(err); return; }
          if (!results || results.length === 0) return;
          const f = imap.fetch(results.slice(-200), { bodies: '' });
          f.on('message', function(msg:any, seqno:any) {
            let buffer = '';
            msg.on('body', function(stream:any, info:any) {
              stream.on('data', function(chunk:any) {
                buffer += chunk.toString('utf8');
              });
            });
            msg.once('end', async function() {
              const parsed = await simpleParser(buffer);
              const doc = {
                id: uuidv4(),
                account: cfg.user,
                folder: 'INBOX',
                subject: parsed.subject,
                from: parsed.from?.text,
                to: parsed.to?.text,
                date: parsed.date,
                text: parsed.text,
                html: parsed.html
              };
              await indexEmail(doc);
            });
          });
        });
      });
    });

    imap.on('mail', function(numNewMsgs) {
      console.log('New mail event for', cfg.user, numNewMsgs);
    });

    imap.on('update', function(seqno) {
      console.log('Update for', cfg.user, seqno);
    });

    imap.on('error', function(err:any) {
      console.error('IMAP error', err);
    });

    imap.on('end', function() {
      console.log('IMAP ended for', cfg.user);
      // note: add reconnect logic here
    });

    imap.connect();
  });
}
