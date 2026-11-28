/**
 * verify_courses.js
 * 驗證 Discover 3 (U13~U18) & Reading with Writing 6 (U5~U12) 詞庫與前端多詞庫切換引擎
 */
const fs = require('fs');
const assert = require('assert');

console.log('=== [Courses Verification] Starting Validation ===\n');

// 1. 載入 data.js 與 data_courses.js
const sbDataContent = fs.readFileSync('data.js', 'utf8');
eval(sbDataContent.replace(/const /g, 'var '));
global.levels = levels;

const courseDataContent = fs.readFileSync('data_courses.js', 'utf8');
eval(courseDataContent.replace(/const /g, 'var '));
global.COURSE_CATALOG = COURSE_CATALOG;

// Mock browser globals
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
  querySelectorAll: () => [],
  documentElement: { style: { setProperty: () => {} } }
};
global.Audio = class {
  constructor() { this.onended = null; }
  play() { return Promise.resolve(); }
  pause() {}
};

const app = require('./app.js');

// 2. 驗證 14 單元與 184 筆詞條完全吻合使用者清單
const expectedUnits = [
  { unitId: 'd3_u13', bookId: 'discover3', unitNum: 13, words: ['garbage bag','glider','gramophone','jar lid','seesaw','axe','hammer','light bulb','screw','wedge','glass','globe','gum','nail','wheelchair','doorknob','lever','ramp','stair','wheel and axle'] },
  { unitId: 'd3_u14', bookId: 'discover3', unitNum: 14, words: ['bump','careless','eyeglasses','fearless','frame','glass','glassware','harmless','pound','wire','careful','delicate','fearful','footstep','furnace','glassblower','harmful','pitcher','vase','workshop'] },
  { unitId: 'd3_u15', bookId: 'discover3', unitNum: 15, words: ['flat','important','length','nectar','petal','root','seed','sprout','strength','wide','human','leaves','long','oxygen','pollen','round','soil','stem','strong','width'] },
  { unitId: 'd3_u16', bookId: 'discover3', unitNum: 16, words: ['bean','brave','crowd','empty','gardener','mature','ripe','sweet potato','unafraid','vine','bloom','community','curious','garden','haze','raw','shopping cart','teenager','uncooked','water'] },
  { unitId: 'd3_u17', bookId: 'discover3', unitNum: 17, words: ['clouds','fog','healthy','journey','look after','look for','look through','river','storm','waterfall','coast','hail','island','lightning','look around','look out','look up','sail','strait','windy'] },
  { unitId: 'd3_u18', bookId: 'discover3', unitNum: 18, words: ['clownfish','diver','freezing','hose','kelp','octopus','penguin','seafloor','shipwreck','swordfish','coral','dolphin','goggles','humpback whale','leafy sea dragon','otter','sandcastle','seagull','squid','tethered'] },
  { unitId: 'rww6_u5', bookId: 'rww6', unitNum: 5, words: ['on the left','go straight','go back','read a map','turn right','next to','up the hill','between'] },
  { unitId: 'rww6_u6', bookId: 'rww6', unitNum: 6, words: ['corner','across the street from','in front of','cross the street','go two blocks','around','behind','along a river'] },
  { unitId: 'rww6_u7', bookId: 'rww6', unitNum: 7, words: ['native speaker','Spanish','French','Hindi','official language','Mexican','Chinese','English'] },
  { unitId: 'rww6_u8', bookId: 'rww6', unitNum: 8, words: ['Italian','accent','Australia','bilingual','British','Portuguese','Brazil','Australian'] },
  { unitId: 'rww6_u9', bookId: 'rww6', unitNum: 9, words: ['calm','daring','rude','confident','nervous','shy','thoughtful','friendly'] },
  { unitId: 'rww6_u10', bookId: 'rww6', unitNum: 10, words: ['fit','studious','brave','busy','strong','proud','patient','generous'] },
  { unitId: 'rww6_u11', bookId: 'rww6', unitNum: 11, words: ['Amazon jungle','pyramid','currency','rock climbing','Mt. Everest','culture','go kayaking','national park'] },
  { unitId: 'rww6_u12', bookId: 'rww6', unitNum: 12, words: ['go to Mars','Antarctica','mountain range','the bottom of the ocean','exciting','population','glacier','determined'] }
];

const flatCourseUnits = COURSE_CATALOG.flatMap(b => b.units);
assert.strictEqual(flatCourseUnits.length, 14, 'Expected 14 units total');

const allCourseWords = app.getAllCourseWordsFlat();
assert.strictEqual(allCourseWords.length, 184, 'Expected 184 course words total');

let expId = 101;
flatCourseUnits.forEach((u, idx) => {
  const exp = expectedUnits[idx];
  assert.strictEqual(u.unitId, exp.unitId);
  assert.strictEqual(u.bookId, exp.bookId);
  assert.strictEqual(u.unitNum, exp.unitNum);
  assert.strictEqual(u.words.length, exp.words.length);
  u.words.forEach((w, wIdx) => {
    assert.strictEqual(w.id, expId++);
    assert.strictEqual(w.word, exp.words[wIdx]);
    assert(!/['"]/.test(w.word), `Word ${w.word} contains quote character`);
  });
});
console.log('PASS: 14 units & 184 words match expected list 100% (ID 101..284).');

// 3. 驗證 toProgressKey 對所有 284 詞無 Firebase 非法字元
const allSbWords = app.getAllSpellingBeeWordsFlat();
assert.strictEqual(allSbWords.length, 100);
allSbWords.forEach(w => {
  assert.strictEqual(app.toProgressKey(w.word), w.word.toLowerCase(), `SB key mismatch for ${w.word}`);
});
[...allSbWords, ...allCourseWords].forEach(w => {
  const k = app.toProgressKey(w.word);
  assert(k.length > 0, `Empty key for ${w.word}`);
  assert(!/[.#$[\]/]/.test(k), `Illegal Firebase key char in "${k}" from "${w.word}"`);
});
assert.strictEqual(app.toProgressKey('Mt. Everest'), 'mt_dot_ everest');
console.log('PASS: toProgressKey() safe for Firebase across all 284 words.');

// 4. 驗證打字正規化（大小寫放行、空白、Mt. Everest）
assert.strictEqual(app.normalizeTypingAnswer('spanish'), app.normalizeTypingAnswer('Spanish'));
assert.strictEqual(app.normalizeTypingAnswer('mt.everest'), app.normalizeTypingAnswer('Mt. Everest'));
assert.strictEqual(app.normalizeTypingAnswer('  across   the  street   from '), app.normalizeTypingAnswer('across the street from'));
console.log('PASS: normalizeTypingAnswer() handles case-insensitivity and spacing.');

// 5. 驗證卡片 HTML 與片語拼讀列
let upperWordCount = 0;
allCourseWords.forEach(w => {
  const html = app.generateStudyCardHTML(w);
  assert(!html.includes('undefined'), `Card HTML contains undefined for ${w.word}`);
  assert(!html.includes('null'), `Card HTML contains null for ${w.word}`);
  assert(!html.includes('NaN'), `Card HTML contains NaN for ${w.word}`);
  if (/[A-Z]/.test(w.word)) {
    upperWordCount++;
    assert(html.includes('🅰️ 注意大寫'), `Uppercase word ${w.word} missing capitalization reminder badge`);
  }
  if (w.id === 171 || w.id === 180) {
    assert(html.includes('(v.)'), `Verb ${w.word} missing (v.) badge`);
  }
});
assert.strictEqual(upperWordCount, 16, 'Expected 16 capitalized words/phrases');

class MockEl {
  constructor() {
    this.set = new Set();
    this.innerHTML = '';
    this.classList = {
      add: (...c) => c.forEach(x => this.set.add(x)),
      remove: (...c) => c.forEach(x => this.set.delete(x)),
      contains: (c) => this.set.has(c)
    };
  }
}

const phraseRow = new MockEl();
const phraseRes = app.renderFeedbackLetterRow('the bottom of the ocean', phraseRow);
assert(phraseRow.classList.contains('is-phrase'), 'Phrase row must have .is-phrase');
assert(phraseRes.html.includes('spell-word-group'), 'Phrase row must contain .spell-word-group');
assert(phraseRes.html.includes('id="spell-letter-18">n</span>'), '23-char phrase with 4 spaces has 19 letter boxes (0..18)');

const mtRow = new MockEl();
const mtRes = app.renderFeedbackLetterRow('Mt. Everest', mtRow);
assert(mtRow.classList.contains('is-phrase'));
assert(mtRes.html.includes('preserve-case'), 'Uppercase chars must have .preserve-case');
assert(mtRes.html.includes('>M</span>'), 'Capital M preserved');
assert(mtRes.html.includes('>E</span>'), 'Capital E preserved');

const singleRow = new MockEl();
const singleRes = app.renderFeedbackLetterRow('Spanish', singleRow);
assert(!singleRow.classList.contains('is-phrase'), 'Single word should not have .is-phrase');
assert(singleRes.html.includes('>S</span>'), 'Capital S preserved');
console.log('PASS: Study card HTML and phrase/proper-noun letter rows verified.');

// 6. 驗證詞庫切換與跨課重複詞去重
app.setActiveScopeForTest('spelling_bee');
assert.strictEqual(app.getActiveLevels().length, 10);
assert.strictEqual(app.getActiveWordsFlat().length, 100);

app.setActiveScopeForTest('unit:d3_u13');
assert.strictEqual(app.getActiveLevels().length, 1, 'Discover 3 U13 (20 words) stays 1 unified card');
assert.strictEqual(app.getActiveLevels()[0].words.length, 20);
assert.strictEqual(app.getActiveWordsFlat().length, 20);

app.setActiveScopeForTest('unit:d3_u17');
assert.strictEqual(app.getActiveLevels().length, 1, 'Discover 3 U17 (20 words) stays 1 unified card');
assert.strictEqual(app.getActiveLevels()[0].words.length, 20);

app.setActiveScopeForTest('unit:rww6_u7');
assert.strictEqual(app.getActiveLevels().length, 1, 'RwW6 U7 (8 words) stays 1 card');
assert.strictEqual(app.getActiveWordsFlat().length, 8);

app.setActiveScopeForTest('book:discover3');
assert.strictEqual(app.getActiveLevels().length, 6);
assert.strictEqual(app.getActiveWordsFlat().length, 119, 'Discover 3 deduplicates glass (120 -> 119)');

app.setActiveScopeForTest('custom', ['d3_u13', 'd3_u14']);
const mixLevels = app.getActiveLevels();
assert.strictEqual(mixLevels.length, 3, 'Custom 2 units includes 1 mix-all card + 2 unit cards');
assert.strictEqual(mixLevels[0].isMixAll, true);
assert.strictEqual(mixLevels[0].words.length, 39, 'Mix-all card deduplicates glass (40 -> 39)');
assert.strictEqual(app.getActiveWordsFlat().length, 39, 'D3 U13+U14 deduplicates glass (40 -> 39)');

app.setActiveScopeForTest('custom', ['d3_u16', 'rww6_u10']);
assert.strictEqual(app.getActiveWordsFlat().length, 27, 'D3 U16+RwW6 U10 deduplicates brave (28 -> 27)');

// 7. 驗證測驗題數範圍選項 (前10 / +5遞增 / 全考)
assert.deepStrictEqual(app.getQuizLimitOptions(8), ['all']);
assert.deepStrictEqual(app.getQuizLimitOptions(10), ['all']);
assert.deepStrictEqual(app.getQuizLimitOptions(12), [10, 'all']);
assert.deepStrictEqual(app.getQuizLimitOptions(20), [10, 15, 'all']);
assert.deepStrictEqual(app.getQuizLimitOptions(28), [10, 15, 20, 25, 'all']);
assert.deepStrictEqual(app.getQuizLimitOptions(39), [10, 15, 20, 25, 30, 35, 'all']);

app.setActiveScopeForTest('unit:d3_u17');
const u17Words = app.getActiveLevels()[0].words;
assert.strictEqual(app.sliceQuizWordsByLimit(u17Words, 10).length, 10);
assert.strictEqual(app.sliceQuizWordsByLimit(u17Words, 10)[0].word, 'clouds');
assert.strictEqual(app.sliceQuizWordsByLimit(u17Words, 10)[9].word, 'waterfall');
assert.strictEqual(app.sliceQuizWordsByLimit(u17Words, 15).length, 15);
assert.strictEqual(app.sliceQuizWordsByLimit(u17Words, 15)[14].word, 'look around');
assert.strictEqual(app.sliceQuizWordsByLimit(u17Words, 'all').length, 20);

app.setActiveScopeForTest('spelling_bee');
console.log('PASS: Scope switching, cross-unit deduplication, and quiz limit options verified.');

console.log('\n=========================================');
console.log('🎉 Courses Verification 100% PASSED! 🎉');
console.log('=========================================');
