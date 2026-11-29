const toByte = byte => `<0x${byte.toString(16).toUpperCase().padStart(2, '0')}>`;
const byteEncoder = new TextEncoder();

// Runtime for the normalizer, BPE and byte-fallback settings in the pinned release.
export function createTokenizer(config) {
  const { model, normalizer, pre_tokenizer, added_tokens } = config;
  if (model.type !== 'BPE' || !model.byte_fallback || pre_tokenizer !== null ||
      normalizer.type !== 'Replace' || normalizer.pattern.String !== ' ' || normalizer.content !== '▁' ||
      added_tokens.some(token => token.single_word || token.lstrip || token.rstrip || token.normalized)) {
    throw new Error('This tokenizer file uses a different encoding configuration.');
  }
  const vocab = model.vocab;
  const ranks = new Map(model.merges.map((pair, rank) => [Array.isArray(pair) ? pair.join(' ') : pair, rank]));
  const special = new Map(added_tokens.map(token => [token.content, token.id]));
  const specialPattern = new RegExp(`(${[...special.keys()].map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`);
  const encodeBpe = text => {
    const pieces = Array.from(text.replaceAll(' ', '▁')).flatMap(char =>
      Object.hasOwn(vocab, char) ? [char] : Array.from(byteEncoder.encode(char), toByte));
    while (pieces.length > 1) {
      let best = Infinity;
      let offset = -1;
      for (let i = 0; i < pieces.length - 1; i++) {
        const rank = ranks.get(`${pieces[i]} ${pieces[i + 1]}`);
        if (rank !== undefined && rank < best) {
          best = rank;
          offset = i;
        }
      }
      if (offset < 0) break;
      pieces.splice(offset, 2, pieces[offset] + pieces[offset + 1]);
    }
    return pieces.map(piece => [vocab[piece], piece]);
  };
  return text => text.split(specialPattern).flatMap(part =>
    special.has(part) ? [[special.get(part), part]] : encodeBpe(part));
}
