/**
 * verify_word_details.js
 * 驗證全站單字深度詳解系統 (data/word_details_sb.js 100詞 + data/word_details_courses.js 181詞 + 表層結構列 + 分頁彈窗 + Lazy Load)
 */
const fs = require('fs');
const assert = require('assert');

console.log('=== [Word Details Verification] Starting Full 281-Word Validation ===\n');

// 1. 載入 data.js, data_courses.js, 兩份詳解庫
eval(fs.readFileSync('data.js', 'utf8').replace(/const /g, 'var '));
global.levels = levels;

eval(fs.readFileSync('data_courses.js', 'utf8').replace(/const /g, 'var '));
global.COURSE_CATALOG = COURSE_CATALOG;

global.window = {
  COURSE_CATALOG,
  WORD_DETAILS_MAP: {},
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

const { WORD_DETAILS_SB } = require('./data/word_details_sb.js');
const { WORD_DETAILS_COURSES } = require('./data/word_details_courses.js');
global.window.WORD_DETAILS_MAP = Object.assign({}, WORD_DETAILS_SB, WORD_DETAILS_COURSES);
global.WORD_DETAILS_MAP = global.window.WORD_DETAILS_MAP;

const app = require('./app.js');

const allSbWords = app.getAllSpellingBeeWordsFlat();
const allCourseWords = app.getAllCourseWordsFlat();

assert.strictEqual(Object.keys(WORD_DETAILS_SB).length, 100, 'WORD_DETAILS_SB must have exactly 100 entries');
assert.strictEqual(Object.keys(WORD_DETAILS_COURSES).length, 181, 'WORD_DETAILS_COURSES must have exactly 181 unique entries');

function validateDetailEntry(key, d, expectedPhrase) {
  assert(d, `Missing detail entry for "${key}"`);
  assert(d.posTag && d.posTag.trim(), `${key}: missing posTag`);
  assert(d.posBadgeText && d.posBadgeText.trim(), `${key}: missing posBadgeText`);
  assert(d.posDetail && d.posDetail.trim(), `${key}: missing posDetail`);

  const rawJson = JSON.stringify(d);
  assert(!rawJson.includes('非動詞'), `${key}: must NOT contain the phrase "非動詞"`);
  assert(!rawJson.includes('undefined') && !rawJson.includes('NaN'), `${key}: contains undefined/NaN`);

  assert.strictEqual(Boolean(d.isPhrase), expectedPhrase, `${key}: isPhrase mismatch (expected ${expectedPhrase})`);
  assert(d.structure && d.structure.parts && d.structure.origin && d.structure.explanation, `${key}: incomplete structure`);
  assert(d.homophone && d.homophone.sound && d.homophone.association, `${key}: incomplete homophone`);
  assert(d.scenario && d.scenario.trim(), `${key}: missing scenario`);
  assert(Array.isArray(d.logicLinks) && d.logicLinks.length >= 2, `${key}: logicLinks must have >= 2 items`);
  d.logicLinks.forEach(l => assert(l.label && l.content, `${key}: logicLink missing label/content`));

  assert(Array.isArray(d.confusables) && d.confusables.length >= 2, `${key}: confusables must have >= 2 items`);
  d.confusables.forEach(c => {
    assert(c.word && c.ipa && c.meaning && c.diff, `${key}: confusable missing fields`);
  });

  assert(d.finalFormula && d.finalFormula.trim(), `${key}: missing finalFormula`);
  assert(d.example && d.example.en && d.example.zh, `${key}: missing example`);
}

function validateCardAndModal(w) {
  const d = app.getWordDetail(w);
  assert(d, `getWordDetail failed for "${w.word}"`);

  const html = app.generateStudyCardHTML(w);
  assert(!html.includes('undefined') && !html.includes('NaN'), `${w.word}: study card HTML contains undefined/NaN`);
  if (!w.pos) {
    assert(html.includes('pos-detail-pill'), `${w.word}: missing .pos-detail-pill`);
  }
  assert(html.includes('study-structure-line'), `${w.word}: missing .study-structure-line`);
  const safeParts = String(d.structure.parts).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  assert(html.includes(safeParts), `${w.word}: main card should show structure.parts`);
  const safeFormula = String(d.finalFormula).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  assert(html.includes(safeFormula) || html.includes(d.finalFormula), `${w.word}: main card should show finalFormula`);
  assert(html.includes('detail-tags-row'), `${w.word}: missing .detail-tags-row`);
  assert(html.includes('🧬 字源記憶'), `${w.word}: missing memory tag`);
  assert(html.includes('🔗 比較延伸'), `${w.word}: missing compare tag`);
  assert(html.includes('💬 例句點讀'), `${w.word}: missing example tag`);

  ['memory', 'compare', 'example'].forEach(tab => {
    const modalHtml = app.renderWordDetailModalContent(w, d, tab);
    assert(modalHtml.includes('word-detail-panel'), `${w.word} (${tab}): missing panel`);
    assert(!modalHtml.includes('undefined') && !modalHtml.includes('NaN'), `${w.word} (${tab}): contains undefined/NaN`);
    if (tab === 'compare') {
      assert(modalHtml.includes('speakDetailText('), `${w.word}: compare tab must include speakDetailText audio buttons`);
    }
    if (tab === 'example') {
      assert(modalHtml.includes('正常朗讀') && modalHtml.includes('慢速朗讀'), `${w.word}: example tab missing audio speed buttons`);
    }
  });
}

// 2. 驗證全數 100 題 Spelling Bee 詳解與渲染
app.setActiveScopeForTest('spelling_bee');
allSbWords.forEach(w => {
  const k = app.toProgressKey(w.word);
  validateDetailEntry(k, WORD_DETAILS_SB[k], false);
  validateCardAndModal(w);
});
console.log('PASS: All 100 Spelling Bee word details, surface cards, and 3-tab modals verified.');

// 3. 驗證全數 184 筆課本詞條（181 不重複鍵）詳解與渲染
allCourseWords.forEach(w => {
  const k = app.toProgressKey(w.word);
  validateDetailEntry(k, WORD_DETAILS_COURSES[k], w.word.includes(' '));
  validateCardAndModal(w);
});
assert.strictEqual(WORD_DETAILS_COURSES['bloom'].posTag, 'v.');
assert(WORD_DETAILS_COURSES['bloom'].verbForms);
assert.strictEqual(WORD_DETAILS_COURSES['water'].posTag, 'v.');
assert(WORD_DETAILS_COURSES['water'].verbForms);
assert(WORD_DETAILS_COURSES['mt_dot_ everest'].example.en.includes('Mt. Everest'));
console.log('PASS: All 184 Course entries (181 unique keys), surface cards, and 3-tab modals verified.');

// 4. 驗證 index.html 未靜態引入詳解檔 (確保 Lazy Load)
const indexHtml = fs.readFileSync('index.html', 'utf8');
assert(!indexHtml.includes('word_details_courses.js'), 'index.html must NOT statically include word_details_courses.js');
assert(!indexHtml.includes('word_details_sb.js'), 'index.html must NOT statically include word_details_sb.js');
console.log('PASS: Lazy Load check (neither detail bundle is statically included in index.html) verified.');

console.log('\n=========================================');
console.log('🎉 Full 281-Word Details Verification 100% PASSED! 🎉');
console.log('=========================================');
