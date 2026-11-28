/**
 * Phase C Verification Script
 * Validates Phonics Chunking Engine, Audio Fallback, Blending Logic, and Study Card HTML Generation.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== [Phase C Verification] Starting Validation ===\n');

// 1. Load data.js
if (!fs.existsSync('data.js')) {
    console.error('FAIL: data.js does not exist.');
    process.exit(1);
}
const dataContent = fs.readFileSync('data.js', 'utf8');
eval(dataContent.replace(/const /g, 'var '));
global.levels = levels;

const allWords = levels.flatMap(l => l.words);
console.log(`Loaded data.js: ${allWords.length} words found.`);
assert.strictEqual(allWords.length, 100, 'Must have exactly 100 words.');

// 2. Load data/chunk_audio_map.js
const mapPath = path.join('data', 'chunk_audio_map.js');
const mapContent = fs.readFileSync(mapPath, 'utf8');
eval(mapContent.replace(/const /g, 'var '));
console.log(`Loaded CHUNK_AUDIO_MAP: ${Object.keys(CHUNK_AUDIO_MAP).length} entries.`);

// 3. Load app.js in mock environment
// Setup DOM & Browser globals
global.window = {
    CHUNK_AUDIO_MAP: CHUNK_AUDIO_MAP,
    speechSynthesis: {
        speaking: false,
        cancel: () => {},
        speak: (u) => {
            setTimeout(() => {
                if (typeof u.onend === 'function') u.onend();
            }, 10);
        }
    }
};
global.document = {
    querySelectorAll: (sel) => [],
    getElementById: (id) => null
};
global.userProgress = {};
global.storySpeedMode = 'normal';

// Load app.js
const appModule = require('./app.js');
const {
    getChunkAudioKey,
    playChunkAudio,
    soundItOutBlending,
    stopBlending,
    generateStudyCardHTML,
    cancelAllSpeech,
    speakWord,
    onChunkChipClick,
    onBlendButtonClick,
    getWordObjByText,
    CHUNK_TYPE_LABELS
} = appModule;

console.log('Successfully loaded functions from app.js.\n');

// ================= TEST SUITE 1: getChunkAudioKey =================
console.log('--- Test Suite 1: getChunkAudioKey ---');
let keyErrors = 0;
allWords.forEach(w => {
    assert(Array.isArray(w.chunks) && w.chunks.length > 0, `Word ${w.word} missing chunks`);
    w.chunks.forEach((c, idx) => {
        const key = getChunkAudioKey(c);
        if (!CHUNK_AUDIO_MAP[key]) {
            console.error(`Key mismatch: Word "${w.word}", chunk #${idx} "${c.text}": key "${key}" not in CHUNK_AUDIO_MAP`);
            keyErrors++;
        }
    });
});
if (keyErrors === 0) {
    console.log('PASS: All chunks in all 100 words match keys in CHUNK_AUDIO_MAP perfectly.');
} else {
    console.error(`FAIL: ${keyErrors} keys failed matching.`);
    process.exit(1);
}

// Edge case tests for getChunkAudioKey
assert.strictEqual(getChunkAudioKey({ text: 'Safe', ipa: '/seɪf/' }), 'safe|seɪf');
assert.strictEqual(getChunkAudioKey({ text: 'AFE', ipa: 'eɪf' }), 'afe|eɪf');
assert.strictEqual(getChunkAudioKey(null), '');
console.log('PASS: getChunkAudioKey edge cases verified.');

// ================= TEST SUITE 2: Audio Playback & TTS Fallback =================
console.log('\n--- Test Suite 2: playChunkAudio & A-rail TTS Fallback ---');

(async function testAudioPlayback() {
    // 2-1: B-rail wav playback mock
    let audioCreatedPath = null;
    let audioPlayed = false;
    global.Audio = class {
        constructor(src) {
            audioCreatedPath = src;
            this.src = src;
        }
        play() {
            audioPlayed = true;
            setTimeout(() => {
                if (typeof this.onended === 'function') this.onended();
            }, 10);
            return Promise.resolve();
        }
        pause() {}
    };

    let testChunk1 = { text: 'ab', ipa: 'æb', speakAs: 'abb' };
    let endCalled = false;
    playChunkAudio(testChunk1, () => {
        endCalled = true;
    });

    await new Promise(r => setTimeout(r, 30));
    assert.strictEqual(audioCreatedPath, 'audio/chunks/chunk_ab_001.wav', 'Audio should load correct wav');
    assert.strictEqual(audioPlayed, true, 'Audio.play() should be called');
    assert.strictEqual(endCalled, true, 'onEndedCallback should be called after audio ends');
    console.log('PASS: B-rail wav playback verified.');

    // 2-2: B-rail fallback to TTS on audio.play() reject
    let ttsSpoke = null;
    global.SpeechSynthesisUtterance = class {
        constructor(text) {
            this.text = text;
            ttsSpoke = text;
        }
    };
    global.Audio = class {
        constructor(src) { this.src = src; }
        play() {
            return Promise.reject(new Error('Autoplay blocked'));
        }
        pause() {}
    };

    let fallbackEndCalled = false;
    playChunkAudio(testChunk1, () => {
        fallbackEndCalled = true;
    });

    await new Promise(r => setTimeout(r, 40));
    assert.strictEqual(ttsSpoke, 'abb', 'Fallback should speak chunk.speakAs');
    assert.strictEqual(fallbackEndCalled, true, 'onEndedCallback should be called after TTS fallback');
    console.log('PASS: A-rail TTS fallback on play() reject verified.');

    // 2-3: B-rail fallback to TTS on missing audio path
    let missingChunk = { text: 'xyz', ipa: 'xyz', speakAs: 'xyz_tts' };
    ttsSpoke = null;
    let missingEndCalled = false;
    playChunkAudio(missingChunk, () => {
        missingEndCalled = true;
    });

    await new Promise(r => setTimeout(r, 40));
    assert.strictEqual(ttsSpoke, 'xyz_tts', 'Fallback should speak chunk.speakAs for unmapped chunk');
    assert.strictEqual(missingEndCalled, true, 'onEndedCallback called for unmapped chunk');
    console.log('PASS: A-rail TTS fallback for unmapped chunk verified.');
})().then(() => {
    // ================= TEST SUITE 3: soundItOutBlending Timings & Interruptions =================
    console.log('\n--- Test Suite 3: soundItOutBlending Timings & Interruption ---');

    // Create a mock DOM container with chunk chips
    const sampleWord = allWords.find(w => w.word === 'safe') || allWords[0];
    
    class MockElement {
        constructor(tag, classes = '') {
            this.tagName = tag;
            this.classList = new Set(classes.split(' ').filter(Boolean));
            this.classList.add = (c) => this.classList.addRaw(c);
            this.classList.remove = (c) => this.classList.delete(c);
            this.classList.contains = (c) => this.classList.has(c);
        }
        classList_addRaw(c) {
            Set.prototype.add.call(this.classList, c);
        }
    }
    // Fix Set helper
    MockElement.prototype.classList_add = function(c) { this.classList.add(c); };

    function createMockChip(idx, wordText) {
        const classes = new Set(['chunk-chip']);
        return {
            dataset: { chunkIdx: idx, word: wordText },
            classList: {
                add: (c) => classes.add(c),
                remove: (c) => classes.delete(c),
                contains: (c) => classes.has(c),
                toString: () => Array.from(classes).join(' ')
            }
        };
    }

    const mockChips = sampleWord.chunks.map((c, i) => createMockChip(i, sampleWord.word));
    const mockContainer = {
        querySelectorAll: (sel) => {
            if (sel === '.chunk-chip') return mockChips;
            return [];
        }
    };

    // Test blending execution sequence
    let wholeWordSpoken = null;
    global.Audio = class {
        constructor(src) { this.src = src; }
        play() {
            setTimeout(() => { if (typeof this.onended === 'function') this.onended(); }, 15);
            return Promise.resolve();
        }
        pause() {}
    };
    global.SpeechSynthesisUtterance = class {
        constructor(text) {
            this.text = text;
            wholeWordSpoken = text;
        }
    };

    soundItOutBlending(sampleWord, mockContainer);

    // After starting, first chip should be blending-active
    setTimeout(() => {
        assert(mockChips[0].classList.contains('blending-active'), 'First chip should be active initially');
        console.log('PASS: Initial chunk activated with .blending-active');
    }, 5);

    // Wait for entire sequence to complete
    // chunks: ~15ms audio + 70ms + 15ms audio + 70ms... + 120ms蓄力 + 10ms speakWord = ~250ms
    setTimeout(() => {
        // Interruption test
        console.log('\n--- Test Suite 4: stopBlending & cancelAllSpeech Interruption ---');
        let interruptedWord = allWords.find(w => w.word === 'absolute');
        const intChips = interruptedWord.chunks.map((c, i) => createMockChip(i, interruptedWord.word));
        const intContainer = { querySelectorAll: () => intChips };

        soundItOutBlending(interruptedWord, intContainer);
        assert(intChips[0].classList.contains('blending-active'), 'Interrupted test: first chip starts active');
        
        // Immediately cancel
        cancelAllSpeech();
        assert(!intChips[0].classList.contains('blending-active'), 'cancelAllSpeech should remove blending-active');
        assert(!intChips.some(c => c.classList.contains('blending-all-highlight')), 'No chips should have blending-all-highlight');
        console.log('PASS: cancelAllSpeech immediately interrupts and cleans up blending state.');

        // ================= TEST SUITE 5: generateStudyCardHTML Structure =================
        console.log('\n--- Test Suite 5: generateStudyCardHTML Validation ---');

        const testTypes = ['onset-rime', 'compound', 'morpheme', 'syllable'];
        testTypes.forEach(type => {
            const word = allWords.find(w => w.chunkType === type);
            assert(word, `Must have word for chunkType ${type}`);
            const html = generateStudyCardHTML(word);

            // 1. Structure tags
            assert(html.includes(`class="study-card"`), `Word ${word.word} missing .study-card`);
            assert(html.includes(`data-word="${word.word}"`), `Word ${word.word} missing data-word`);
            assert(html.includes(`class="study-chunk-bar"`), `Word ${word.word} missing .study-chunk-bar`);
            assert(html.includes(`class="btn-blend-sound"`), `Word ${word.word} missing .btn-blend-sound`);
            assert(html.includes(`onBlendButtonClick('${word.word}', this)`), `Word ${word.word} missing onBlendButtonClick call`);
            assert(html.includes(`class="type-badge badge-${type}"`), `Word ${word.word} missing .type-badge.badge-${type}`);
            assert(html.includes(CHUNK_TYPE_LABELS[type]), `Word ${word.word} missing type label text: ${CHUNK_TYPE_LABELS[type]}`);

            // 2. Chunks verification
            word.chunks.forEach((c, idx) => {
                assert(html.includes(`class="chunk-chip chip-role-${c.roleTag}`), `Word ${word.word} missing chunk-chip with roleTag ${c.roleTag}`);
                assert(html.includes(`data-chunk-idx="${idx}"`), `Word ${word.word} missing data-chunk-idx="${idx}"`);
                assert(html.includes(`onChunkChipClick('${word.word}', ${idx}, this)`), `Word ${word.word} missing onChunkChipClick`);
                assert(html.includes(`class="chunk-text">${c.text}</span>`), `Word ${word.word} missing chunk-text for ${c.text}`);
                assert(html.includes(`class="chunk-ipa">/${c.ipa}/</span>`), `Word ${word.word} missing chunk-ipa for ${c.ipa}`);
            });

            // 3. Anchor & Note verification
            if (word.anchor) {
                assert(html.includes('class="anchor-badge"'), `Word ${word.word} missing .anchor-badge`);
                assert(html.includes(`🧲 記憶錨點:`), `Word ${word.word} missing anchor label`);
                assert(html.includes(word.anchor), `Word ${word.word} missing anchor content`);
            }
            const noteExpected = word.uiNote || word.mnemonic;
            assert(html.includes(noteExpected), `Word ${word.word} missing note/mnemonic`);
            assert(html.includes(word.meaning), `Word ${word.word} missing meaning`);
            assert(html.includes(`speakWord('${word.word}')`), `Word ${word.word} missing speakWord button`);

            console.log(`PASS: Card structure verified for chunkType: "${type}" (Sample: ${word.word})`);
        });

        // Test with custom word having siblings
        const siblingWord = {
            id: 999,
            word: 'testword',
            chunkType: 'onset-rime',
            ipa: '/tɛst/',
            chunks: [
                { text: 't', ipa: 't', roleTag: 'onset', speakAs: 't' },
                { text: 'est', ipa: 'ɛst', roleTag: 'rime', speakAs: 'est' }
            ],
            anchor: '-est',
            siblings: ['best', 'nest', 'rest'],
            uiNote: 'test note',
            meaning: '測試單字',
            emoji: '🧪'
        };
        const siblingHtml = generateStudyCardHTML(siblingWord);
        assert(siblingHtml.includes('同族字: best, nest, rest'), 'Should display siblings if provided');
        console.log('PASS: Siblings display in anchor-badge verified.');

        // Verify ALL 100 words in dataset generate clean HTML
        let allWordsPassed = 0;
        allWords.forEach(w => {
            const h = generateStudyCardHTML(w);
            assert(!h.includes('undefined'), `HTML for word ${w.word} contains undefined!`);
            assert(!h.includes('null'), `HTML for word ${w.word} contains null!`);
            assert(!h.includes('NaN'), `HTML for word ${w.word} contains NaN!`);
            allWordsPassed++;
        });
        console.log(`PASS: All ${allWordsPassed}/100 words successfully generate valid study card HTML with zero errors.`);

        console.log('\n=========================================');
        console.log('🎉 Phase C Verification 100% PASSED! 🎉');
        console.log('=========================================');
    }, 400);
});
