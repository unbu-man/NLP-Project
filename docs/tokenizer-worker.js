import { createTokenizer } from './tokenizer-engine.js';

const revision = '5d4c0d04ed7bb32857114a2a61878997d1b7858c';
const url = `https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5/resolve/${revision}/tokenizer.json`;
const sha256 = 'd0d908b4f9326e0998815690e325b6abbd378978553e10627924dd825db7e243';
let pending;

async function loadTokenizer() {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error(`Tokenizer download returned HTTP ${response.status}.`);
  const bytes = await response.arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  if (hex !== sha256) throw new Error('The downloaded tokenizer did not match the pinned revision.');
  return createTokenizer(JSON.parse(new TextDecoder().decode(bytes)));
}

self.onmessage = async ({ data: { id, input } }) => {
  try {
    pending ??= loadTokenizer().catch(error => { pending = undefined; throw error; });
    const encode = await pending;
    self.postMessage({ id, pieces: encode(input) });
  } catch (error) {
    self.postMessage({ id, error: error.message });
  }
};
