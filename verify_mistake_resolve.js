/**
 * verify_mistake_resolve.js
 * 驗證錯題消除（答對 1 次自動消滅 ＋ 手動「已克服」）、再錯復活、熱力表黃色提醒與 CRDT 雲端合併安全性
 */
const fs = require('fs');
const assert = require('assert');

console.log('=== [Mistake Resolution Verification] Starting Validation ===\n');

// 1. 載入詞庫
const sbDataContent = fs.readFileSync('data.js', 'utf8');
eval(sbDataContent.replace(/const /g, 'var '));
global.levels = levels;

const courseDataContent = fs.readFileSync('data_courses.js', 'utf8');
eval(courseDataContent.replace(/const /g, 'var '));
global.COURSE_CATALOG = COURSE_CATALOG;

// 2. Mock browser globals
global.window = {
  COURSE_CATALOG,
  speechSynthesis: {
    speaking: false,
    cancel: () => {},
    speak: () => {},
    getVoices: () => []
  }
};
global.document = {
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  documentElement: { style: { setProperty: () => {} } }
};
global.Audio = class {
  constructor() { this.onended = null; }
  play() { return Promise.resolve(); }
  pause() {}
};

const app = require('./app.js');
app.setCloudDbUrlForTest('');

const sbWords = app.getAllSpellingBeeWordsFlat();
const courseWords = app.getAllCourseWordsFlat();
const sbWord1 = sbWords.find(w => w.id === 1);
const mtEverest = courseWords.find(w => w.word === 'Mt. Everest');
assert(sbWord1, 'Expected Spelling Bee word id=1');
assert(mtEverest, 'Expected Mt. Everest in courseWords');

// Test 1: Never wrong -> not active mistake, heatmap heat-ok
assert.strictEqual(app.isActiveMistake({ correct: 5, incorrect: 0, resolvedErrCount: 0 }), false);
assert.strictEqual(app.getWordHeatClass(5, 0, false), 'heat-ok');
console.log('PASS 1: Never-wrong word is not active mistake and heat-ok.');

// Test 2: Right 5 times then wrong 1 time -> active mistake & yellow heat-warn-1
const key1 = app.toProgressKey(sbWord1.word);
app.setProgressForTest({
  [key1]: { correct: 5, incorrect: 1, resolvedErrCount: 0 }
}, {});
let st1 = app.getWordStats(sbWord1);
assert.strictEqual(app.isActiveMistake(st1), true, 'Right 5x + wrong 1x must be active mistake');
assert.strictEqual(app.getWordHeatClass(st1.correct, st1.incorrect, app.isActiveMistake(st1)), 'heat-warn-1', 'Active mistake with netErr<=0 must show yellow heat-warn-1');
let payload1 = app.buildPayloadFromList(sbWords, app.getProgressForTest().sb);
assert(payload1.errorBook.includes(sbWord1.id), 'errorBook must include active mistake even when correct > incorrect');
assert.strictEqual(payload1.errorCounts[sbWord1.id], 1);
console.log('PASS 2: Right 5x then wrong 1x -> active mistake, heat-warn-1, and in errorBook.');

// Test 3: recordAnswer(word, true) auto-resolves on 1 correct answer
const resOk = app.recordAnswer(sbWord1, true, sbWord1.word);
assert.strictEqual(resOk.justResolved, true, 'recordAnswer(true) should report justResolved=true');
st1 = app.getWordStats(sbWord1);
assert.strictEqual(st1.correct, 6);
assert.strictEqual(st1.incorrect, 1, 'Historical incorrect count must be preserved');
assert.strictEqual(st1.resolvedErrCount, 1, 'resolvedErrCount should match incorrect');
assert.strictEqual(app.isActiveMistake(st1), false, 'Should no longer be active mistake after 1 correct');
assert.strictEqual(app.getWordHeatClass(st1.correct, st1.incorrect, app.isActiveMistake(st1)), 'heat-ok', 'Heatmap returns to green heat-ok once resolved');
payload1 = app.buildPayloadFromList(sbWords, app.getProgressForTest().sb);
assert(!payload1.errorBook.includes(sbWord1.id), 'Resolved word must leave errorBook');
assert.strictEqual(payload1.errorCounts[sbWord1.id], 1, 'Historical errorCounts must remain 1');
console.log('PASS 3: 1 correct answer auto-resolves mistake while preserving history.');

// Test 4: Re-mistake resurrection even after many correct answers
app.setProgressForTest({
  [key1]: { correct: 50, incorrect: 1, resolvedErrCount: 1 }
}, {});
const resBad = app.recordAnswer(sbWord1, false, 'wronginput');
assert.strictEqual(resBad.justResolved, false);
st1 = app.getWordStats(sbWord1);
assert.strictEqual(st1.correct, 50);
assert.strictEqual(st1.incorrect, 2);
assert.strictEqual(st1.resolvedErrCount, 1);
assert.strictEqual(app.isActiveMistake(st1), true, 'New mistake must resurrect word into Mistake Bank despite 50 prior corrects');
assert.strictEqual(app.getWordHeatClass(st1.correct, st1.incorrect, app.isActiveMistake(st1)), 'heat-warn-1', 'Resurrected mistake must show heat-warn-1');
payload1 = app.buildPayloadFromList(sbWords, app.getProgressForTest().sb);
assert(payload1.errorBook.includes(sbWord1.id), 'Resurrected word must re-enter errorBook');
console.log('PASS 4: Any new mistake resurrects word regardless of 50 prior correct answers.');

// Test 5: Manual resolveMistakeById for both SB word and dotted Course word (Mt. Everest)
const mtKey = app.toProgressKey(mtEverest.word);
app.setProgressForTest({
  [key1]: { correct: 10, incorrect: 3, resolvedErrCount: 1 }
}, {
  [mtKey]: { correct: 4, incorrect: 2, resolvedErrCount: 0 }
});
assert.strictEqual(app.resolveMistakeById(sbWord1.id), true);
assert.strictEqual(app.resolveMistakeById(mtEverest.id), true);
assert.strictEqual(app.resolveMistakeById(mtEverest.id), false, 'Already resolved word returns false');

const stSbAfter = app.getWordStats(sbWord1);
const stMtAfter = app.getWordStats(mtEverest);
assert.strictEqual(stSbAfter.correct, 10);
assert.strictEqual(stSbAfter.incorrect, 3);
assert.strictEqual(stSbAfter.resolvedErrCount, 3);
assert.strictEqual(app.isActiveMistake(stSbAfter), false);
assert.strictEqual(stMtAfter.correct, 4);
assert.strictEqual(stMtAfter.incorrect, 2);
assert.strictEqual(stMtAfter.resolvedErrCount, 2);
assert.strictEqual(app.isActiveMistake(stMtAfter), false);
console.log('PASS 5: Manual resolveMistakeById works for SB & Mt. Everest without touching correct/incorrect.');

// Test 6: CRDT Cloud Merge Safety & Normalization Clamping
const norm = app.normalizeProgressMap({
  legacyBool: true,
  noResolved: { correct: 3, incorrect: 2 },
  overClamped: { correct: 1, incorrect: 2, resolvedErrCount: 99 }
});
assert.deepStrictEqual(norm.legacybool, { correct: 1, incorrect: 0, resolvedErrCount: 0 });
assert.deepStrictEqual(norm.noresolved, { correct: 3, incorrect: 2, resolvedErrCount: 0 });
assert.deepStrictEqual(norm.overclamped, { correct: 1, incorrect: 2, resolvedErrCount: 2 });

// 6a. Local resolved + stale remote (same incorrect, lower resolvedErrCount) -> stays resolved
const mergedStayResolved = app.mergeProgressMaps(
  { [key1]: { correct: 5, incorrect: 2, resolvedErrCount: 2 } },
  { [key1]: { correct: 4, incorrect: 2, resolvedErrCount: 0 } }
);
assert.strictEqual(mergedStayResolved[key1].resolvedErrCount, 2);
assert.strictEqual(app.isActiveMistake(mergedStayResolved[key1]), false);

// 6b. Local resolved + newer remote mistake (higher incorrect) -> becomes active mistake
const mergedNewMistake = app.mergeProgressMaps(
  { [key1]: { correct: 5, incorrect: 2, resolvedErrCount: 2 } },
  { [key1]: { correct: 5, incorrect: 3, resolvedErrCount: 0 } }
);
assert.strictEqual(mergedNewMistake[key1].incorrect, 3);
assert.strictEqual(mergedNewMistake[key1].resolvedErrCount, 2);
assert.strictEqual(app.isActiveMistake(mergedNewMistake[key1]), true);

// 6c. mergeCountsIntoRemoteProgress must NOT drop resolvedErrCount
const withCounts = app.mergeCountsIntoRemoteProgress(
  { [key1]: { correct: 5, incorrect: 2, resolvedErrCount: 2 } },
  { correctCounts: { [sbWord1.id]: 5 }, errorCounts: { [sbWord1.id]: 2 } },
  sbWords
);
assert.strictEqual(withCounts[key1].resolvedErrCount, 2, 'mergeCountsIntoRemoteProgress must preserve resolvedErrCount');
console.log('PASS 6: CRDT cloud merges and normalization clamping work safely.');

// Test 7: generateStudyCardHTML rendering isolation
app.setProgressForTest({
  [key1]: { correct: 5, incorrect: 2, resolvedErrCount: 1 }
}, {
  [mtKey]: { correct: 4, incorrect: 2, resolvedErrCount: 2 }
});
const plainCard = app.generateStudyCardHTML(sbWord1);
assert(!plainCard.includes('btn-resolve-mistake'), 'Default study card must NOT render mistake-bank buttons');
const activeMistakeCard = app.generateStudyCardHTML(sbWord1, { showMistakeActions: true });
assert(activeMistakeCard.includes('btn-resolve-mistake'), 'Active mistake card must render resolve button');
assert(activeMistakeCard.includes(`resolveMistakeById(${sbWord1.id}, event)`));
const resolvedMistakeCard = app.generateStudyCardHTML(mtEverest, { showMistakeActions: true });
assert(!resolvedMistakeCard.includes('btn-resolve-mistake'), 'Already-resolved card should show resolved pill instead of button');
assert(resolvedMistakeCard.includes('mistake-status-pill is-resolved'));
console.log('PASS 7: Study card rendering cleanly isolates mistake-bank actions.');

// Test 8: Version sync check across index.html and app.js
const indexHtml = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('app.js', 'utf8');
const verMatch = appJs.match(/const WORD_DETAILS_VERSION = '([^']+)';/);
assert(verMatch, 'WORD_DETAILS_VERSION constant not found in app.js');
const ver = verMatch[1];
const assetMatches = indexHtml.match(/\?v=[0-9_]+/g) || [];
assert.strictEqual(assetMatches.length, 8, 'Expected 8 versioned assets in index.html');
assert(indexHtml.includes('board_sort_core.js?v=20261220_1'), 'Missing board_sort_core.js?v=20261220_1');
assert(indexHtml.includes('style.css?v=20261220_1'), 'Missing style.css?v=20261220_1');
assert(indexHtml.includes('mistake_sync_core.js?v=20261227_1'), 'Missing mistake_sync_core.js?v=20261227_1');
assert(indexHtml.includes('app.js?v=20261227_1'), 'Missing app.js?v=20261227_1');
assetMatches.forEach(m => {
  assert(m === `?v=${ver}` || m === '?v=20261220_1' || m === '?v=20261227_1', `Unexpected asset version in index.html: ${m}`);
});
assert(indexHtml.includes('id="btn-mistake-tab-active"'), 'Missing active mistake tab button in index.html');
assert(indexHtml.includes('id="btn-mistake-tab-all"'), 'Missing all-history mistake tab button in index.html');
assert(indexHtml.includes('id="home-mistake-badge"'), 'Missing home mistake badge in index.html');
console.log(`PASS 8: Cache-busting version (?v=${ver}) and HTML hooks synced 100%.`);

console.log('\n🎉 ALL MISTAKE RESOLUTION VERIFICATION TESTS PASSED (100% PASS)!');
