/**
 * verify_phase_d.js
 * Phase D Verification Script: UI Semantic Colors & Anti-Wrapping Responsive Slot Layout
 */

const fs = require('fs');
const assert = require('assert');

console.log('=== [Phase D Verification] Starting Strict Validation ===\n');

// 1. Verify style.css rules and classes
console.log('--- Test Suite 1: style.css Specification & CSS Rules ---');
const cssContent = fs.readFileSync('style.css', 'utf8');

// 1-1. .spelling-letters-row container properties
assert(cssContent.includes('.spelling-letters-row'), 'Missing .spelling-letters-row rule');
const rowMatch = cssContent.match(/\.spelling-letters-row\s*\{([^}]+)\}/);
assert(rowMatch, 'Could not match .spelling-letters-row block');
const rowBlock = rowMatch[1];
assert(rowBlock.includes('flex-wrap: nowrap') || rowBlock.includes('flex-wrap:nowrap'), '.spelling-letters-row must have flex-wrap: nowrap');
assert(rowBlock.includes('overflow-x: auto') || rowBlock.includes('overflow-x:auto'), '.spelling-letters-row must have overflow-x: auto');
assert(rowBlock.includes('max-width: 100%') || rowBlock.includes('max-width:100%'), '.spelling-letters-row must have max-width: 100%');
assert(rowBlock.includes('justify-content: safe center'), '.spelling-letters-row must have justify-content: safe center');
console.log('PASS: .spelling-letters-row container has nowrap, overflow-x: auto, max-width: 100%, safe center.');

// 1-2. .spell-letter-box flex-shrink: 0
const boxMatch = cssContent.match(/\.spell-letter-box\s*\{([^}]+)\}/);
assert(boxMatch, 'Could not match .spell-letter-box block');
const boxBlock = boxMatch[1];
assert(boxBlock.includes('flex-shrink: 0'), '.spell-letter-box must have flex-shrink: 0');
console.log('PASS: .spell-letter-box has flex-shrink: 0.');

// 1-3. 3-tier length adaptive scaling
assert(cssContent.includes('.letter-len-short'), 'Missing .letter-len-short');
assert(cssContent.includes('.letter-len-medium'), 'Missing .letter-len-medium');
assert(cssContent.includes('.letter-len-long'), 'Missing .letter-len-long');

assert(cssContent.includes('calc(38px * var(--font-scale))'), 'Missing short min-width 38px');
assert(cssContent.includes('calc(44px * var(--font-scale))'), 'Missing short height 44px');
assert(cssContent.includes('calc(24px * var(--font-scale))'), 'Missing short font-size 24px');

assert(cssContent.includes('calc(30px * var(--font-scale))'), 'Missing medium min-width 30px');
assert(cssContent.includes('calc(38px * var(--font-scale))'), 'Missing medium height 38px');
assert(cssContent.includes('calc(19px * var(--font-scale))'), 'Missing medium font-size 19px');

assert(cssContent.includes('calc(23px * var(--font-scale))'), 'Missing long min-width 23px');
assert(cssContent.includes('calc(32px * var(--font-scale))'), 'Missing long height 32px');
assert(cssContent.includes('calc(15px * var(--font-scale))'), 'Missing long font-size 15px');
console.log('PASS: 3-tier length adaptive scaling rules accurately defined with var(--font-scale).');

// 1-4. Semantic color tokens in style.css
const roleTokens = [
    { name: 'Onset/Prefix', selector: 'chip-role-onset', bg: '#dbeafe', color: '#1e40af' },
    { name: 'Rime/Root', selector: 'chip-role-rime', bg: '#fef3c7', color: '#92400e' },
    { name: 'Coda', selector: 'chip-role-coda', bg: '#ffedd5', color: '#9a3412' },
    { name: 'Compound', selector: 'chip-role-compound', bg: '#f3e8ff', color: '#6b21a8' },
    { name: 'Suffix', selector: 'chip-role-suffix', bg: '#d1fae5', color: '#065f46' },
    { name: 'Syllable', selector: 'chip-role-syllable', bg: '#e0f2fe', color: '#0369a1' }
];

roleTokens.forEach(t => {
    assert(cssContent.includes(t.selector), `Missing selector ${t.selector}`);
    assert(cssContent.toLowerCase().includes(t.bg.toLowerCase()), `Missing color token ${t.bg} for ${t.name}`);
    assert(cssContent.toLowerCase().includes(t.color.toLowerCase()), `Missing text color ${t.color} for ${t.name}`);
    console.log(`PASS: ${t.name} (${t.selector}) semantic colors verified (${t.bg}, ${t.color}).`);
});

// 1-5. .study-chunk-bar graceful wrap & center
const chunkBarMatch = cssContent.match(/\.study-chunk-bar\s*\{([^}]+)\}/);
assert(chunkBarMatch, 'Could not match .study-chunk-bar');
const chunkBarBlock = chunkBarMatch[1];
assert(chunkBarBlock.includes('gap: 8px') || chunkBarBlock.includes('gap:8px'), '.study-chunk-bar must have gap: 8px');
assert(chunkBarBlock.includes('flex-wrap: wrap') || chunkBarBlock.includes('flex-wrap:wrap'), '.study-chunk-bar must have flex-wrap: wrap');
assert(chunkBarBlock.includes('justify-content: center'), '.study-chunk-bar must have justify-content: center');
console.log('PASS: .study-chunk-bar has gap: 8px, flex-wrap: wrap, justify-content: center.');

// 1-6. .chunk-chip font-scale responsive padding and typography
assert(cssContent.includes('calc(6px * var(--font-scale))'), '.chunk-chip missing font-scale vertical padding');
assert(cssContent.includes('calc(12px * var(--font-scale))'), '.chunk-chip missing font-scale horizontal padding');
assert(cssContent.includes('calc(44px * var(--font-scale))'), '.chunk-chip missing font-scale min-width');
assert(cssContent.includes('calc(14px * var(--font-scale))'), '.chunk-chip missing font-scale border-radius');
assert(cssContent.includes('calc(22px * var(--font-scale))'), '.chunk-chip .chunk-text missing font-scale font-size');
assert(cssContent.includes('calc(12px * var(--font-scale))'), '.chunk-chip .chunk-ipa missing font-scale font-size');
console.log('PASS: .chunk-chip fully integrates var(--font-scale) for padding, min-width, radius, and font-size.\n');

// 2. Load dataset and app module for renderFeedbackLetterRow tests
console.log('--- Test Suite 2: app.js & renderFeedbackLetterRow Testing ---');

// Mock browser globals for app.js
global.window = {
    speechSynthesis: {
        speak: () => {},
        cancel: () => {},
        getVoices: () => []
    }
};
global.document = {
    getElementById: (id) => null,
    querySelectorAll: () => [],
    documentElement: { style: { setProperty: () => {} } }
};
global.Audio = class {
    constructor() { this.onended = null; }
    play() { return Promise.resolve(); }
    pause() {}
};

const origDataContent = fs.readFileSync('data.js', 'utf8');
eval(origDataContent.replace(/const /g, 'var '));
const allWords = levels.flatMap(l => l.words);
assert.strictEqual(allWords.length, 100, 'Must have 100 words in data.js');

const appModule = require('./app.js');
const { renderFeedbackLetterRow, getWordLengthTier } = appModule;
assert(typeof renderFeedbackLetterRow === 'function', 'renderFeedbackLetterRow must be exported function');
assert(typeof getWordLengthTier === 'function', 'getWordLengthTier must be exported function');

// 2-1. Specifically test benchmark words
const benchmarkWords = [
    { word: 'ox', tier: 'letter-len-short' },
    { word: 'pig', tier: 'letter-len-short' },
    { word: 'safe', tier: 'letter-len-short' },
    { word: 'cat', tier: 'letter-len-short' },
    { word: 'apple', tier: 'letter-len-medium' },
    { word: 'jacket', tier: 'letter-len-medium' },
    { word: 'rabbit', tier: 'letter-len-medium' },
    { word: 'magnet', tier: 'letter-len-medium' },
    { word: 'monster', tier: 'letter-len-long' },
    { word: 'applesauce', tier: 'letter-len-long' },
    { word: 'greenhouse', tier: 'letter-len-long' },
    { word: 'instrument', tier: 'letter-len-long' }
];

benchmarkWords.forEach(bm => {
    const tier = getWordLengthTier(bm.word);
    assert.strictEqual(tier, bm.tier, `Word "${bm.word}" length ${bm.word.length} should be "${bm.tier}", got "${tier}"`);
    
    // Test rendering without DOM container
    const res = renderFeedbackLetterRow(bm.word);
    assert.strictEqual(res.lenClass, bm.tier, `Result lenClass for "${bm.word}" should match tier`);
    assert(res.html.includes(`spell-letter-box ${bm.tier}`), `HTML for "${bm.word}" must include "spell-letter-box ${bm.tier}"`);
});
console.log(`PASS: All ${benchmarkWords.length} benchmark words (short/medium/long) correctly categorized and rendered.`);

// 2-2. Test mock DOM container interaction
class MockElement {
    constructor() {
        this.classes = new Set();
        this.innerHTML = '';
        this.classList = {
            add: (...cls) => cls.forEach(c => this.classes.add(c)),
            remove: (...cls) => cls.forEach(c => this.classes.delete(c)),
            contains: (c) => this.classes.has(c),
            toggle: (c, force) => {
                if (force === undefined) {
                    this.classes.has(c) ? this.classes.delete(c) : this.classes.add(c);
                } else if (force) {
                    this.classes.add(c);
                } else {
                    this.classes.delete(c);
                }
            }
        };
    }
}

const mockRow = new MockElement();
// Render short word first
renderFeedbackLetterRow('safe', mockRow);
assert(mockRow.classList.contains('letter-len-short'), 'Row must contain letter-len-short for "safe"');
assert(!mockRow.classList.contains('letter-len-medium'), 'Row must not contain letter-len-medium');
assert(!mockRow.classList.contains('letter-len-long'), 'Row must not contain letter-len-long');
assert(mockRow.innerHTML.includes('id="spell-letter-0">s</span>'), 'Box 0 must be s');
assert(mockRow.innerHTML.includes('id="spell-letter-3">e</span>'), 'Box 3 must be e');

// Now render long word on same row to verify clean class replacement
renderFeedbackLetterRow('applesauce', mockRow);
assert(mockRow.classList.contains('letter-len-long'), 'Row must now contain letter-len-long for "applesauce"');
assert(!mockRow.classList.contains('letter-len-short'), 'Old letter-len-short must be removed');
assert(!mockRow.classList.contains('letter-len-medium'), 'Row must not contain letter-len-medium');
assert(mockRow.innerHTML.includes('letter-len-long'), 'Boxes must contain letter-len-long');
console.log('PASS: Mock DOM row dynamically updates classes and cleans up previous tier classes.');

// 2-3. Verify all 100 words in data.js
console.log('\n--- Test Suite 3: Full 100-Word Dataset Slot Verification ---');
let shortCount = 0;
let mediumCount = 0;
let longCount = 0;

allWords.forEach(w => {
    const chars = w.word.split('');
    const len = chars.length;
    const tier = getWordLengthTier(w.word);
    
    if (len <= 4) {
        assert.strictEqual(tier, 'letter-len-short', `Word "${w.word}" (len ${len}) should be short`);
        shortCount++;
    } else if (len <= 6) {
        assert.strictEqual(tier, 'letter-len-medium', `Word "${w.word}" (len ${len}) should be medium`);
        mediumCount++;
    } else {
        assert.strictEqual(tier, 'letter-len-long', `Word "${w.word}" (len ${len}) should be long`);
        longCount++;
    }

    const mockContainer = new MockElement();
    const { lenClass, html } = renderFeedbackLetterRow(w.word, mockContainer);

    assert.strictEqual(lenClass, tier, `lenClass mismatch for ${w.word}`);
    assert(mockContainer.classList.contains(tier), `Mock element class mismatch for ${w.word}`);

    // Verify box count and structure
    chars.forEach((ch, idx) => {
        const expectedBox = `<span class="spell-letter-box ${tier}" id="spell-letter-${idx}">${ch.toLowerCase()}</span>`;
        assert(html.includes(expectedBox), `Missing expected box ${expectedBox} for word ${w.word}`);
    });

    // Verify dash count = len - 1
    const dashMatches = html.match(/<span class="spell-dash">-<\/span>/g);
    const expectedDashes = len - 1;
    const actualDashes = dashMatches ? dashMatches.length : 0;
    assert.strictEqual(actualDashes, expectedDashes, `Dash count mismatch for word ${w.word}`);
});

console.log(`PASS: All 100 words verified!`);
console.log(`  - Short words (<= 4 chars):  ${shortCount}`);
console.log(`  - Medium words (5~6 chars): ${mediumCount}`);
console.log(`  - Long words (>= 7 chars):  ${longCount}`);

console.log('\n=========================================');
console.log('🎉 Phase D Verification 100% PASSED! 🎉');
console.log('=========================================');
