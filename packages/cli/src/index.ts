
#!/usr/bin/env node
import { resolve } from 'node:path';
import { createReadStream } from 'node:fs';
import { glob } from 'glob';
import { request } from 'undici';
import FormData from 'form-data';

async function main() {
  const cmd = process.argv[2];
  if (cmd === 'sourcemap-upload') {
    const endpoint = process.env.INGEST_URL || 'http://localhost:4001';
    const release = process.env.RELEASE || process.env.SENTRY_RELEASE || 'dev';
    const project = process.env.PROJECT || 'default';
    const dir = process.argv[3] ? resolve(process.argv[3]) : process.cwd();
    const files = await glob('**/*.map', { cwd: dir, nodir: true });
    if (files.length === 0) {
      console.error('No .map files found in', dir);
      process.exit(2);
    }
    const form = new FormData();
    for (const f of files) {
      form.append('file', createReadStream(resolve(dir, f)), { filepath: f, filename: f });
    }
    const url = `${endpoint}/releases/${encodeURIComponent(release)}/sourcemaps?project=${encodeURIComponent(project)}`;
    const res = await request(url, {
      method: 'POST',
      body: form as any,
      headers: form.getHeaders() as any
    });
    const body = await res.body.text();
    console.log(res.statusCode, body);
  } else {
    console.log(`monitoring-cli
Usage:
  monitoring-cli sourcemap-upload [path]   # upload all *.map under path (default: cwd)
ENV:
  INGEST_URL=http://localhost:4001
  RELEASE=<your release>
  PROJECT=<your project>`);
  }
}
main().catch(e => { console.error(e); process.exit(1); });
