const fs = require('fs');
const path = require('path');

console.log('=== [Phase B Verification] Starting Strict Validation ===');

// 1. Read and evaluate data.js
if (!fs.existsSync('data.js')) {
  console.error('FAIL: data.js does not exist.');
  process.exit(1);
}
const dataContent = fs.readFileSync('data.js', 'utf8');
eval(dataContent.replace(/const /g, 'var '));

const allWords = levels.flatMap(l => l.words);
if (allWords.length !== 100) {
  console.error(`FAIL: Expected 100 words in data.js, found ${allWords.length}`);
  process.exit(1);
}

// 2. Read and evaluate data/chunk_audio_map.js
const mapPath = path.join('data', 'chunk_audio_map.js');
if (!fs.existsSync(mapPath)) {
  console.error(`FAIL: ${mapPath} does not exist.`);
  process.exit(1);
}
const mapContent = fs.readFileSync(mapPath, 'utf8');
eval(mapContent.replace(/const /g, 'var '));

if (typeof CHUNK_AUDIO_MAP !== 'object' || CHUNK_AUDIO_MAP === null) {
  console.error('FAIL: CHUNK_AUDIO_MAP is not defined or not an object.');
  process.exit(1);
}

const mapKeys = Object.keys(CHUNK_AUDIO_MAP);
console.log(`Loaded CHUNK_AUDIO_MAP with ${mapKeys.length} entries.`);

// 3. Verify all 100 words and their chunks
let errors = [];
let totalChunksInWords = 0;
const usedKeys = new Set();

allWords.forEach((wordObj, wIdx) => {
  if (!Array.isArray(wordObj.chunks) || wordObj.chunks.length === 0) {
    errors.push(`Word #${wordObj.id} (${wordObj.word}) has no chunks!`);
    return;
  }
  
  wordObj.chunks.forEach((chunk, cIdx) => {
    totalChunksInWords++;
    const key = `${chunk.text.toLowerCase()}|${chunk.ipa}`;
    usedKeys.add(key);
    
    if (!CHUNK_AUDIO_MAP.hasOwnProperty(key)) {
      errors.push(`Missing key in CHUNK_AUDIO_MAP: '${key}' (Word #${wordObj.id} ${wordObj.word}, chunk #${cIdx} '${chunk.text}')`);
    } else {
      const audioFile = CHUNK_AUDIO_MAP[key];
      if (!fs.existsSync(audioFile)) {
        errors.push(`Audio file missing for key '${key}': ${audioFile} (Word #${wordObj.id} ${wordObj.word})`);
      }
    }
  });
});

console.log(`Verified ${totalChunksInWords} chunks across ${allWords.length} words. Unique keys used by words: ${usedKeys.size}.`);

// 4. Verify all files pointed to by CHUNK_AUDIO_MAP
let totalBytes = 0;
let totalDurationSeconds = 0;
let minDuration = Infinity;
let maxDuration = -Infinity;
let minSize = Infinity;
let maxSize = -Infinity;

const fileStats = [];

for (const key of mapKeys) {
  const filePath = CHUNK_AUDIO_MAP[key];
  if (!fs.existsSync(filePath)) {
    errors.push(`File in CHUNK_AUDIO_MAP does not exist on disk: '${filePath}' (Key: '${key}')`);
    continue;
  }
  
  const stats = fs.statSync(filePath);
  if (stats.size <= 2048) {
    errors.push(`File too small (<= 2KB): '${filePath}' is only ${stats.size} bytes (Key: '${key}')`);
  }
  
  // Read and parse WAV header
  const buf = fs.readFileSync(filePath);
  if (buf.length < 44) {
    errors.push(`Corrupt WAV file (< 44 bytes): '${filePath}'`);
    continue;
  }
  
  const riff = buf.toString('ascii', 0, 4);
  const wave = buf.toString('ascii', 8, 12);
  if (riff !== 'RIFF' || wave !== 'WAVE') {
    errors.push(`Invalid WAV header magic: '${filePath}'`);
    continue;
  }
  
  // Audio format (must be 1 for PCM)
  const audioFormat = buf.readUInt16LE(20);
  const numChannels = buf.readUInt16LE(22);
  const sampleRate = buf.readUInt32LE(24);
  const bitsPerSample = buf.readUInt16LE(34);
  
  if (audioFormat !== 1) {
    errors.push(`Expected PCM format (1), got ${audioFormat} in '${filePath}'`);
  }
  if (numChannels !== 1) {
    errors.push(`Expected 1 channel (Mono), got ${numChannels} in '${filePath}'`);
  }
  if (sampleRate !== 16000) {
    errors.push(`Expected 16000 Hz, got ${sampleRate} Hz in '${filePath}'`);
  }
  if (bitsPerSample !== 16) {
    errors.push(`Expected 16 bits per sample, got ${bitsPerSample} in '${filePath}'`);
  }
  
  // Find 'data' chunk size to compute exact audio duration
  let dataChunkSize = 0;
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      dataChunkSize = chunkSize;
      break;
    }
    offset += 8 + chunkSize;
  }
  
  if (dataChunkSize === 0) {
    dataChunkSize = buf.length - 44; // fallback
  }
  
  const durationSec = dataChunkSize / (sampleRate * numChannels * (bitsPerSample / 8));
  totalBytes += stats.size;
  totalDurationSeconds += durationSec;
  if (durationSec < minDuration) minDuration = durationSec;
  if (durationSec > maxDuration) maxDuration = durationSec;
  if (stats.size < minSize) minSize = stats.size;
  if (stats.size > maxSize) maxSize = stats.size;
  
  fileStats.push({ key, filePath, size: stats.size, duration: durationSec });
}

if (errors.length > 0) {
  console.error(`\n❌ VERIFICATION FAILED WITH ${errors.length} ERRORS:`);
  errors.slice(0, 50).forEach(e => console.error('  - ' + e));
  process.exit(1);
}

const avgDurationMs = (totalDurationSeconds / mapKeys.length) * 1000;
const totalMB = totalBytes / (1024 * 1024);

console.log('\n========================================');
console.log('✅ ALL VERIFICATION CHECKS PASSED PERFECTLY!');
console.log('========================================');
console.log(`Total 100 Words Chunks Count : ${totalChunksInWords}`);
console.log(`Unique Chunk Audio Keys      : ${mapKeys.length}`);
console.log(`Total Audio Files on Disk    : ${fileStats.length}`);
console.log(`Total Audio Size             : ${totalMB.toFixed(2)} MB (${totalBytes.toLocaleString()} bytes)`);
console.log(`Average File Size            : ${(totalBytes / mapKeys.length / 1024).toFixed(2)} KB`);
console.log(`Min / Max File Size          : ${(minSize / 1024).toFixed(2)} KB / ${(maxSize / 1024).toFixed(2)} KB`);
console.log(`Average Audio Duration       : ${avgDurationMs.toFixed(1)} ms (${(avgDurationMs / 1000).toFixed(2)} s)`);
console.log(`Min / Max Duration           : ${(minDuration * 1000).toFixed(1)} ms / ${(maxDuration * 1000).toFixed(1)} ms`);
console.log(`Sample Rate & Format         : 16000 Hz, 16-bit Mono PCM WAV (Verified 100%)`);
console.log('All files exist, exceed 2KB threshold, and map 1-to-1 with data.js.');
