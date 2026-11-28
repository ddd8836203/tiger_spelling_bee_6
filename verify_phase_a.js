const fs = require('fs');

const origDataContent = fs.readFileSync('data.js', 'utf8');
eval(origDataContent.replace(/const /g, 'var '));
const allWords = levels.flatMap(l => l.words);

if (allWords.length !== 100) {
  console.error('FAIL: Total count is not 100:', allWords.length);
  process.exit(1);
}

const validRoleTags = ['onset', 'rime', 'coda', 'compound', 'prefix', 'suffix', 'root', 'syllable'];
const validChunkTypes = ['onset-rime', 'compound', 'morpheme', 'syllable'];

let errors = [];
let singleChunkWords = [];

allWords.forEach((w, idx) => {
  const expectedId = idx + 1;
  if (w.id !== expectedId) errors.push(`[#${w.id}] Expected id ${expectedId}`);
  if (!w.word) errors.push(`[#${w.id}] Missing word`);
  if (!w.meaning) errors.push(`[#${w.id}] Missing meaning`);
  if (!w.mnemonic) errors.push(`[#${w.id}] Missing mnemonic`);
  if (!w.emoji || w.emoji === '日常') errors.push(`[#${w.id}] Invalid emoji: ${w.emoji}`);
  if (!validChunkTypes.includes(w.chunkType)) errors.push(`[#${w.id}] Invalid chunkType: ${w.chunkType}`);
  if (!w.ipa || !w.ipa.startsWith('/') || !w.ipa.endsWith('/')) errors.push(`[#${w.id}] Invalid word IPA: ${w.ipa}`);
  if (!w.uiNote) errors.push(`[#${w.id}] Missing uiNote`);

  if (!Array.isArray(w.chunks) || w.chunks.length < 2) {
    errors.push(`[#${w.id} ${w.word}] Chunks array length < 2 (${w.chunks ? w.chunks.length : 0})`);
    singleChunkWords.push(w.word);
  }

  const combined = w.chunks.map(c => c.text).join('').toLowerCase();
  if (combined !== w.word.toLowerCase()) {
    errors.push(`[#${w.id} ${w.word}] Chunks do not match word: combined '${combined}' !== word '${w.word}'`);
  }

  const segMatch = JSON.stringify(w.segments) === JSON.stringify(w.chunks.map(c => c.text));
  if (!segMatch) {
    errors.push(`[#${w.id} ${w.word}] segments do not match chunks.text`);
  }

  w.chunks.forEach((c, cIdx) => {
    if (!c.text) errors.push(`[#${w.id}] Chunk ${cIdx} missing text`);
    if (!c.ipa) errors.push(`[#${w.id}] Chunk ${cIdx} missing ipa`);
    if (/[\s\/\[\]]/.test(c.ipa)) errors.push(`[#${w.id}] Chunk ${cIdx} '${c.text}' ipa contains illegal chars (space/slash/bracket): '${c.ipa}'`);
    if (!validRoleTags.includes(c.roleTag)) errors.push(`[#${w.id}] Chunk ${cIdx} invalid roleTag: '${c.roleTag}'`);
    if (!c.speakAs) errors.push(`[#${w.id}] Chunk ${cIdx} missing speakAs`);
  });
});

if (errors.length > 0) {
  console.error('=== FOUND ERRORS (' + errors.length + ') ===');
  errors.slice(0, 30).forEach(e => console.error(e));
  process.exit(1);
} else {
  console.log('✅ ALL 100 WORDS IN data.js PASSED STRICT VALIDATION!');
  console.log('Total words:', allWords.length);
  console.log('Single-chunk words count:', singleChunkWords.length, '(0 = perfect)');
  
  const breakdown = {};
  allWords.forEach(w => breakdown[w.chunkType] = (breakdown[w.chunkType] || 0) + 1);
  console.log('Breakdown by chunkType:', breakdown);
}
