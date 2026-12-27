// ============================================================================
// Spelling Bee 終極特訓 (app.js)
// Phase 1: 5段字級縮放 + 4人學習帳號隔離 (Rex / Test 1~3) + Firebase 雲端讀寫分離同步
// ============================================================================

const STORAGE_PREFIX = 'g6_spelling_';
const ACTIVE_USER_KEY = 'g6_spelling_active_user';
const LEGACY_MIGRATED_KEY = 'g6_spelling_legacy_migrated_v1';
const FONT_SCALE_KEY = 'g6_spelling_font_scale';
const ANIME_VOICE_KEY = 'g6_spelling_anime_voice';
const CLOUD_SYNC_URL_KEY = 'g6_spelling_firebase_db_url';
const ACTIVE_SCOPE_KEY = 'g6_spelling_active_scope';
const CUSTOM_UNITS_KEY = 'g6_spelling_custom_units';
const WORD_DETAILS_VERSION = '20261218_1';
const DEFAULT_FIREBASE_DB_URL = 'https://math-review-6-default-rtdb.asia-southeast1.firebasedatabase.app';

const USERS = [
    { id: 'rex',   name: 'Rex',    role: '正式學員', icon: '🦖', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.2)', isTest: false },
    { id: 'test1', name: 'Test 1', role: '測試帳號', icon: '🧪', color: '#0d9488', bg: 'rgba(13, 148, 136, 0.2)', isTest: true },
    { id: 'test2', name: 'Test 2', role: '測試帳號', icon: '🔬', color: '#d97706', bg: 'rgba(217, 119, 6, 0.2)', isTest: true },
    { id: 'test3', name: 'Test 3', role: '測試帳號', icon: '🛠️', color: '#e11d48', bg: 'rgba(225, 29, 72, 0.2)', isTest: true }
];

const FONT_SCALES = {
    1: { scale: 1.00, maxW: '600px' },
    2: { scale: 1.12, maxW: '680px' },
    3: { scale: 1.25, maxW: '780px' },
    4: { scale: 1.40, maxW: '880px' },
    5: { scale: 1.55, maxW: '980px' }
};

function loadCustomUnits() {
    try {
        if (typeof localStorage === 'undefined') return ['d3_u13'];
        const raw = localStorage.getItem(CUSTOM_UNITS_KEY);
        if (!raw) return ['d3_u13'];
        const arr = JSON.parse(raw);
        return Array.isArray(arr) && arr.length > 0 ? arr : ['d3_u13'];
    } catch (e) {
        return ['d3_u13'];
    }
}

// App State
let currentUser = (typeof localStorage !== 'undefined' ? localStorage.getItem(ACTIVE_USER_KEY) : null) || 'rex';
let fontScaleLevel = parseInt((typeof localStorage !== 'undefined' ? localStorage.getItem(FONT_SCALE_KEY) : null) || '1', 10);
let animeVoiceEnabled = JSON.parse((typeof localStorage !== 'undefined' ? localStorage.getItem(ANIME_VOICE_KEY) : null) || 'false'); // 預設 false (不唸卡通台詞)
let cloudDbUrl = (typeof localStorage !== 'undefined' ? localStorage.getItem(CLOUD_SYNC_URL_KEY) : null) || DEFAULT_FIREBASE_DB_URL;
let activeScope = (typeof localStorage !== 'undefined' ? localStorage.getItem(ACTIVE_SCOPE_KEY) : null) || 'spelling_bee';
let customUnitIds = loadCustomUnits();

let currentLevelIndex = 0;
let quizWords = [];
let quizCurrentIndex = 0;
let quizMode = 'paper'; // 'typing' or 'paper' (預設紙筆)
let isMistakeQuiz = false;
let isHeatmapQuiz = false;
let mistakeBankFilter = 'active'; // 'active' (待消滅錯題) | 'all' (全部歷史錯題)
let studyFromHome = false;
let selectedQuizLimit = 'all';
let quizDrawerOpen = false;
const BOARD_SORT_STORAGE_KEY = 'g6_spelling_board_sort';
let heatmapSortMode = (typeof window !== 'undefined' && window.BoardSortCore && typeof window.BoardSortCore.loadMode === 'function')
    ? window.BoardSortCore.loadMode('g6_spelling_board_sort', 'id')
    : 'id'; // 'id' (題號順序) | 'net' (錯-對排序) | 'err' (答錯數排序)
let peekWordsEnabled = false;
let quizQuestionStartTime = Date.now();
let userProgress = {};
let userCourseProgress = {};

// Story Reading State
let storySpeedMode = 'normal'; // normal or slow
let storyPlayId = 0;

// Colors for segments
const segmentColors = ['#38bdf8', '#f43f5e', '#22c55e', '#facc15', '#a855f7'];

// ================= 1. 字體大小 5 段控制 =================
function setFontScale(level, showMsg = false) {
    const lv = FONT_SCALES[level] ? level : 1;
    fontScaleLevel = lv;
    localStorage.setItem(FONT_SCALE_KEY, String(lv));

    const cfg = FONT_SCALES[lv];
    document.documentElement.style.setProperty('--font-scale', String(cfg.scale));
    document.documentElement.style.setProperty('--container-max-w', cfg.maxW);

    document.querySelectorAll('.fs-btn').forEach(btn => {
        const bLv = parseInt(btn.getAttribute('data-fs-level'), 10);
        btn.classList.toggle('active', bLv === lv);
    });

    if (showMsg) {
        showToast(`🔠 字體大小已切換為：第 ${lv} 級 (${Math.round(cfg.scale * 100)}%)`);
    }
}

// ================= 2. 帳號隔離、舊資料遷移與 Firebase 雲端同步 =================
function getUserKey(key, uid = currentUser) {
    return `${STORAGE_PREFIX}u_${uid}_${key}`;
}

function getCurrentUserObj() {
    return USERS.find(u => u.id === currentUser) || USERS[0];
}

function toProgressKey(wordText) {
    return String(wordText || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\./g, '_dot_')
        .replace(/[#$[\]/]/g, '_');
}

function isCourseWord(wordObj) {
    return Boolean(wordObj && (Number(wordObj.id) > 100 || wordObj.bookId || wordObj.unitId));
}

function isSpellingBeeScope() {
    return activeScope === 'spelling_bee';
}

function getCourseCatalog() {
    if (typeof COURSE_CATALOG !== 'undefined' && Array.isArray(COURSE_CATALOG)) return COURSE_CATALOG;
    if (typeof window !== 'undefined' && Array.isArray(window.COURSE_CATALOG)) return window.COURSE_CATALOG;
    return [];
}

function getAllCourseUnits() {
    return getCourseCatalog().flatMap(book => Array.isArray(book.units) ? book.units : []);
}

function getAllCourseWordsFlat() {
    const list = [];
    getAllCourseUnits().forEach(u => {
        (u.words || []).forEach(w => {
            list.push({
                ...w,
                bookId: u.bookId,
                bookTitle: u.bookTitle,
                unitId: u.unitId,
                unitTitle: u.unitTitle,
                unitLabel: `${u.bookTitle} ${u.unitTitle}`
            });
        });
    });
    return list;
}

function getAllSpellingBeeWordsFlat() {
    const list = [];
    if (typeof levels === 'undefined' || !Array.isArray(levels)) return list;
    levels.forEach((lvl, lIdx) => {
        (lvl.words || []).forEach(w => {
            list.push({
                ...w,
                levelIndex: lIdx,
                levelNum: lvl.level,
                theme: lvl.theme,
                unitLabel: `Level ${lvl.level}`,
                displayNum: w.id
            });
        });
    });
    return list;
}

function getActiveLevels() {
    if (isSpellingBeeScope()) {
        return typeof levels !== 'undefined' && Array.isArray(levels) ? levels : [];
    }
    const allUnits = getAllCourseUnits();
    if (!allUnits.length) {
        return typeof levels !== 'undefined' && Array.isArray(levels) ? levels : [];
    }

    if (activeScope.startsWith('unit:')) {
        const uid = activeScope.slice(5);
        const unit = allUnits.find(u => u.unitId === uid) || allUnits[0];
        if (!unit) return [];
        const enrichWords = (arr) => arr.map(w => ({
            ...w,
            bookId: unit.bookId,
            bookTitle: unit.bookTitle,
            unitId: unit.unitId,
            unitTitle: unit.unitTitle,
            unitLabel: `${unit.bookTitle} ${unit.unitTitle}`
        }));
        return [{
            level: unit.unitTitle,
            theme: unit.bookTitle,
            unitId: unit.unitId,
            bookId: unit.bookId,
            words: enrichWords(unit.words)
        }];
    }

    if (activeScope.startsWith('book:')) {
        const bid = activeScope.slice(5);
        const book = getCourseCatalog().find(b => b.bookId === bid);
        if (!book) return [];
        return (book.units || []).map(u => ({
            level: u.unitTitle,
            theme: book.bookTitle,
            unitId: u.unitId,
            bookId: book.bookId,
            words: u.words.map(w => ({
                ...w,
                bookId: u.bookId,
                bookTitle: u.bookTitle,
                unitId: u.unitId,
                unitTitle: u.unitTitle,
                unitLabel: `${u.bookTitle} ${u.unitTitle}`
            }))
        }));
    }

    if (activeScope === 'custom') {
        const validSet = new Set(allUnits.map(u => u.unitId));
        let picked = (customUnitIds || []).filter(id => validSet.has(id));
        if (picked.length === 0 && allUnits.length > 0) {
            picked = [allUnits[0].unitId];
        }
        const unitLevels = picked.map(uid => {
            const u = allUnits.find(x => x.unitId === uid);
            const shortBook = u.bookId === 'discover3' ? 'D3' : 'RwW6';
            return {
                level: `${shortBook} ${u.unitTitle}`,
                theme: u.bookTitle,
                unitId: u.unitId,
                bookId: u.bookId,
                words: u.words.map(w => ({
                    ...w,
                    bookId: u.bookId,
                    bookTitle: u.bookTitle,
                    unitId: u.unitId,
                    unitTitle: u.unitTitle,
                    unitLabel: `${u.bookTitle} ${u.unitTitle}`
                }))
            };
        });
        if (unitLevels.length >= 2) {
            const seen = new Set();
            const mergedWords = [];
            unitLevels.forEach(lvl => {
                lvl.words.forEach(w => {
                    const k = toProgressKey(w.word);
                    if (!seen.has(k)) {
                        seen.add(k);
                        mergedWords.push(w);
                    }
                });
            });
            const mixLabel = unitLevels.map(l => l.level).join(' + ');
            return [
                {
                    level: '🎯 全部混考合輯',
                    theme: mixLabel,
                    isMixAll: true,
                    words: mergedWords
                },
                ...unitLevels
            ];
        }
        return unitLevels;
    }

    return typeof levels !== 'undefined' && Array.isArray(levels) ? levels : [];
}

function getActiveWordsFlat() {
    if (isSpellingBeeScope()) {
        return getAllSpellingBeeWordsFlat();
    }
    const activeLvls = getActiveLevels();
    const list = [];
    const seenKeys = new Set();
    activeLvls.forEach((lvl, lIdx) => {
        (lvl.words || []).forEach(w => {
            const k = toProgressKey(w.word);
            if (seenKeys.has(k)) return;
            seenKeys.add(k);
            list.push({
                ...w,
                levelIndex: lIdx,
                levelNum: lvl.level,
                theme: lvl.theme,
                displayNum: list.length + 1
            });
        });
    });
    return list;
}

function getAllWordsFlat() {
    return getActiveWordsFlat();
}

function getScopeMetaInfo() {
    if (isSpellingBeeScope()) {
        return { mainTitle: '🐝 Spelling Bee', subTitle: '特訓班' };
    }
    const allUnits = getAllCourseUnits();
    if (activeScope.startsWith('unit:')) {
        const u = allUnits.find(x => x.unitId === activeScope.slice(5));
        if (u) {
            return { mainTitle: `📘 ${u.bookTitle}`, subTitle: u.unitTitle };
        }
    }
    if (activeScope.startsWith('book:')) {
        const b = getCourseCatalog().find(x => x.bookId === activeScope.slice(5));
        if (b) {
            return { mainTitle: `${b.icon || '📚'} ${b.bookTitle}`, subTitle: `全冊複習 (${b.units.length} 課)` };
        }
    }
    if (activeScope === 'custom') {
        const valid = (customUnitIds || []).map(id => allUnits.find(u => u.unitId === id)).filter(Boolean);
        const label = valid.map(u => `${u.bookId === 'discover3' ? 'D3' : 'RwW6'} U${u.unitNum}`).join(' + ') || '未選課';
        return { mainTitle: '🎯 本週混考特訓', subTitle: label };
    }
    return { mainTitle: '🐝 Spelling Bee', subTitle: '特訓班' };
}

function isActiveMistake(stats) {
    if (!stats) return false;
    const err = Number(stats.incorrect) || 0;
    const resolved = Number(stats.resolvedErrCount) || 0;
    return err > resolved;
}

function getWordStats(wordObj, sbMap = userProgress, courseMap = userCourseProgress) {
    if (!wordObj || !wordObj.word) return { correct: 0, incorrect: 0, resolvedErrCount: 0 };
    const k = toProgressKey(wordObj.word);
    const map = isCourseWord(wordObj) ? (courseMap || {}) : (sbMap || {});
    const found = map[k] || map[wordObj.word.toLowerCase()];
    if (!found) return { correct: 0, incorrect: 0, resolvedErrCount: 0 };
    const correct = Number(found.correct) || 0;
    const incorrect = Number(found.incorrect) || 0;
    const resolvedErrCount = Math.min(incorrect, Math.max(0, Number(found.resolvedErrCount) || 0));
    return { correct, incorrect, resolvedErrCount };
}

function normalizeProgressMap(rawMap) {
    const clean = {};
    if (!rawMap || typeof rawMap !== 'object') return clean;
    for (let key in rawMap) {
        const k = toProgressKey(key);
        if (!k) continue;
        let nextStats = null;
        if (typeof rawMap[key] === 'boolean') {
            nextStats = { correct: rawMap[key] ? 1 : 0, incorrect: 0, resolvedErrCount: 0 };
        } else if (rawMap[key] && typeof rawMap[key] === 'object') {
            const correct = Number(rawMap[key].correct) || 0;
            const incorrect = Number(rawMap[key].incorrect) || 0;
            const resolvedErrCount = Math.min(incorrect, Math.max(0, Number(rawMap[key].resolvedErrCount) || 0));
            nextStats = { correct, incorrect, resolvedErrCount };
        }
        if (nextStats) {
            const cur = clean[k] || { correct: 0, incorrect: 0, resolvedErrCount: 0 };
            const incorrect = Math.max(cur.incorrect, nextStats.incorrect);
            clean[k] = {
                correct: Math.max(cur.correct, nextStats.correct),
                incorrect,
                resolvedErrCount: Math.min(incorrect, Math.max(cur.resolvedErrCount, nextStats.resolvedErrCount))
            };
        }
    }
    return clean;
}

function migrateLegacyDataToRex() {
    if (localStorage.getItem(LEGACY_MIGRATED_KEY)) return;
    try {
        const legacyRaw = localStorage.getItem('spellingProgress');
        if (legacyRaw && !localStorage.getItem(getUserKey('progress', 'rex'))) {
            const parsed = normalizeProgressMap(JSON.parse(legacyRaw));
            localStorage.setItem(getUserKey('progress', 'rex'), JSON.stringify(parsed));
        }
        localStorage.setItem(LEGACY_MIGRATED_KEY, '1');
    } catch (e) {
        console.warn('Legacy migration warning:', e);
    }
}

function loadUserProgress(uid = currentUser) {
    try {
        if (typeof localStorage === 'undefined') {
            return uid === currentUser ? normalizeProgressMap(userProgress) : {};
        }
        const raw = localStorage.getItem(getUserKey('progress', uid));
        return raw ? normalizeProgressMap(JSON.parse(raw)) : {};
    } catch (e) {
        return {};
    }
}

function saveUserProgress(prog = userProgress, uid = currentUser) {
    const normalized = normalizeProgressMap(prog);
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem(getUserKey('progress', uid), JSON.stringify(normalized));
    }
    if (uid === currentUser) {
        userProgress = normalized;
    }
}

function loadUserCourseProgress(uid = currentUser) {
    try {
        if (typeof localStorage === 'undefined') {
            return uid === currentUser ? normalizeProgressMap(userCourseProgress) : {};
        }
        const raw = localStorage.getItem(getUserKey('course_progress', uid));
        return raw ? normalizeProgressMap(JSON.parse(raw)) : {};
    } catch (e) {
        return {};
    }
}

function saveUserCourseProgress(prog = userCourseProgress, uid = currentUser) {
    const normalized = normalizeProgressMap(prog);
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem(getUserKey('course_progress', uid), JSON.stringify(normalized));
    }
    if (uid === currentUser) {
        userCourseProgress = normalized;
    }
}

function mergeProgressMaps(localMap = {}, remoteMap = {}) {
    const merged = { ...normalizeProgressMap(localMap) };
    const rem = normalizeProgressMap(remoteMap);
    for (const [wordKey, rStats] of Object.entries(rem)) {
        const lStats = merged[wordKey] || { correct: 0, incorrect: 0, resolvedErrCount: 0 };
        const correct = Math.max(lStats.correct || 0, rStats.correct || 0);
        const incorrect = Math.max(lStats.incorrect || 0, rStats.incorrect || 0);
        const resolvedErrCount = Math.min(
            incorrect,
            Math.max(lStats.resolvedErrCount || 0, rStats.resolvedErrCount || 0)
        );
        merged[wordKey] = { correct, incorrect, resolvedErrCount };
    }
    return merged;
}

function buildPayloadFromList(wordsList, prog) {
    const correctCounts = {};
    const errorCounts = {};
    const errorBook = [];
    const masteredIds = [];
    const seenKeys = new Set();

    wordsList.forEach(w => {
        const k = toProgressKey(w.word);
        const st = prog[k] || { correct: 0, incorrect: 0, resolvedErrCount: 0 };
        if (st.correct > 0) {
            correctCounts[w.id] = st.correct;
            masteredIds.push(w.id);
        }
        if (st.incorrect > 0) {
            errorCounts[w.id] = st.incorrect;
            if (isActiveMistake(st) && !seenKeys.has(w.id)) {
                errorBook.push(w.id);
                seenKeys.add(w.id);
            }
        }
    });

    return {
        updatedAt: new Date().toISOString(),
        progress: prog,
        correctCounts,
        errorCounts,
        errorBook,
        masteredIds
    };
}

function buildCloudPayload(uid = currentUser) {
    return buildPayloadFromList(getAllSpellingBeeWordsFlat(), loadUserProgress(uid));
}

function buildCourseCloudPayload(uid = currentUser) {
    return buildPayloadFromList(getAllCourseWordsFlat(), loadUserCourseProgress(uid));
}

function setCloudStatusUI(status, text) {
    const dot = document.getElementById('cloud-status-dot');
    const txt = document.getElementById('cloud-status-text');
    if (dot) {
        dot.className = 'cloud-dot ' + (status || '');
    }
    if (txt && text) {
        txt.innerText = text;
    }
}

let cloudTimer = null;
const hasSyncedOnceMap = {};

function getMistakeSyncCore() {
    if (typeof window !== 'undefined' && window.MistakeSyncCore) return window.MistakeSyncCore;
    if (typeof globalThis !== 'undefined' && globalThis.MistakeSyncCore) return globalThis.MistakeSyncCore;
    if (typeof require === 'function') {
        try { return require('./mistake_sync_core.js'); } catch (e) {}
    }
    return null;
}

function isPayloadEmpty(payload) {
    const core = getMistakeSyncCore();
    if (core && typeof core.isSnapshotEmpty === 'function') {
        return core.isSnapshotEmpty(payload);
    }
    if (typeof MistakeSyncCore !== 'undefined' && typeof MistakeSyncCore.isSnapshotEmpty === 'function') {
        return MistakeSyncCore.isSnapshotEmpty(payload);
    }
    return true;
}

function scheduleCloudPush() {
    if (!cloudDbUrl) return;
    setCloudStatusUI('syncing', '同步中');
    if (cloudTimer) clearTimeout(cloudTimer);
    const targetUid = currentUser;
    cloudTimer = setTimeout(() => pushToCloud(targetUid), 800);
}

async function pullAndMergeCloudData(uid = currentUser) {
    const base = cloudDbUrl.replace(/\/+$/, '');
    const [resSb, resCourse] = await Promise.all([
        fetch(`${base}/g6_spelling_users/${uid}.json`),
        fetch(`${base}/g6_spelling_courses_users/${uid}.json`).catch(() => null)
    ]);
    if (!resSb.ok) throw new Error('HTTP ' + resSb.status);
    const dataSb = await resSb.json();
    const dataCourse = (resCourse && resCourse.ok) ? await resCourse.json().catch(() => null) : null;

    let hadRemote = false;
    if (dataSb && typeof dataSb === 'object') {
        hadRemote = true;
        const remoteSb = mergeCountsIntoRemoteProgress(dataSb.progress || {}, dataSb, getAllSpellingBeeWordsFlat());
        const mergedSb = mergeProgressMaps(loadUserProgress(uid), remoteSb);
        saveUserProgress(mergedSb, uid);
    }

    if (dataCourse && typeof dataCourse === 'object') {
        hadRemote = true;
        const remoteCourse = mergeCountsIntoRemoteProgress(dataCourse.progress || {}, dataCourse, getAllCourseWordsFlat());
        const mergedCourse = mergeProgressMaps(loadUserCourseProgress(uid), remoteCourse);
        saveUserCourseProgress(mergedCourse, uid);
    }

    hasSyncedOnceMap[uid] = true;
    return { hadRemote, dataSb, dataCourse };
}

async function syncBeforePush(uid = currentUser) {
    if (!cloudDbUrl) return false;
    await pullAndMergeCloudData(uid);
    return true;
}

async function pushToCloud(uid = currentUser, options = {}) {
    if (!cloudDbUrl) return;
    const base = cloudDbUrl.replace(/\/+$/, '');
    const opts = options && typeof options === 'object' ? options : {};

    // 守衛 1：空本機防覆蓋（禁止尚未載入或空白本機 PUT 覆蓋雲端）
    const preSbPayload = buildCloudPayload(uid);
    const courseWords = getAllCourseWordsFlat();
    const preCoursePayload = courseWords.length > 0 ? buildCourseCloudPayload(uid) : null;

    const allowSb = opts.pushSb !== undefined ? Boolean(opts.pushSb) : !isPayloadEmpty(preSbPayload);
    const allowCourse = opts.pushCourse !== undefined
        ? Boolean(opts.pushCourse)
        : (Boolean(preCoursePayload) && !isPayloadEmpty(preCoursePayload));

    if (!allowSb && !allowCourse) {
        return;
    }

    try {
        setCloudStatusUI('syncing', '上傳中');

        // 守衛 2：syncBeforePush 先拉後推（未完成首次同步或推送前一律先 GET 合併再 PUT）
        if (!hasSyncedOnceMap[uid] || !opts.skipSyncBeforePush) {
            await syncBeforePush(uid);
        }

        const payload = buildCloudPayload(uid);
        const coursePayload = courseWords.length > 0 ? buildCourseCloudPayload(uid) : null;

        const reqs = [];
        if (allowSb && !isPayloadEmpty(payload)) {
            reqs.push(fetch(`${base}/g6_spelling_users/${uid}.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }));
        }
        if (allowCourse && coursePayload && !isPayloadEmpty(coursePayload)) {
            reqs.push(fetch(`${base}/g6_spelling_courses_users/${uid}.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(coursePayload)
            }));
        }

        if (reqs.length === 0) {
            setCloudStatusUI('synced', '已同步');
            return;
        }

        const results = await Promise.all(reqs);
        const failed = results.find(r => !r || !r.ok);
        if (failed) throw new Error('HTTP ' + (failed ? failed.status : 'unknown'));
        setCloudStatusUI('synced', '已同步');
    } catch (e) {
        setCloudStatusUI('error', '離線');
    }
}

function mergeCountsIntoRemoteProgress(remoteProg, data, wordsList) {
    const next = { ...(remoteProg || {}) };
    if (data && (data.correctCounts || data.errorCounts)) {
        wordsList.forEach(w => {
            const key = toProgressKey(w.word);
            const c = Number((data.correctCounts || {})[w.id]) || 0;
            const ic = Number((data.errorCounts || {})[w.id]) || 0;
            if (c > 0 || ic > 0) {
                const cur = next[key] || { correct: 0, incorrect: 0, resolvedErrCount: 0 };
                const incorrect = Math.max(cur.incorrect || 0, ic);
                const resolvedErrCount = Math.min(incorrect, Math.max(0, Number(cur.resolvedErrCount) || 0));
                next[key] = {
                    correct: Math.max(cur.correct || 0, c),
                    incorrect,
                    resolvedErrCount
                };
            }
        });
    }
    return next;
}

async function syncFromCloud(uid = currentUser, notify = false) {
    if (!cloudDbUrl) {
        setCloudStatusUI('', '本機');
        return;
    }
    try {
        setCloudStatusUI('syncing', '同步中');
        const preSbEmpty = isPayloadEmpty(buildCloudPayload(uid));
        const courseWords = getAllCourseWordsFlat();
        const preCourseEmpty = courseWords.length === 0 || isPayloadEmpty(buildCourseCloudPayload(uid));

        const { hadRemote } = await pullAndMergeCloudData(uid);

        const canPushSb = !preSbEmpty;
        const canPushCourse = !preCourseEmpty && courseWords.length > 0;
        if (canPushSb || canPushCourse) {
            await pushToCloud(uid, {
                skipSyncBeforePush: true,
                pushSb: canPushSb,
                pushCourse: canPushCourse
            });
        } else {
            setCloudStatusUI('synced', '已同步');
        }

        refreshCurrentScreenUI();
        if (notify) {
            if (hadRemote) {
                showToast(`✅ 已從雲端同步【${getCurrentUserObj().name}】最新累積紀錄！`);
            } else if (canPushSb || canPushCourse) {
                showToast(`☁️ 已將【${getCurrentUserObj().name}】本機進度備份至雲端！`);
            } else {
                showToast(`☁️ 【${getCurrentUserObj().name}】雲端與本機目前皆無紀錄`);
            }
        }
    } catch (e) {
        setCloudStatusUI('error', '離線');
        if (notify) showToast('⚠️ 雲端連線失敗，目前使用本機儲存');
    }
}

// 做法 B：自給自足 AI 診斷日誌 (寫入 /g6_spelling_logs/{uid}/{timestamp}_{wordId}.json)
async function pushSlimLogToCloud(wordObj, isCorrect, mode, userInput = '', durationSec = 1) {
    if (!wordObj) return;
    const st = getWordStats(wordObj);
    const nowTs = Date.now();
    const nowStr = (window.AIExportCore && typeof window.AIExportCore.formatTaipeiTime === 'function')
        ? window.AIExportCore.formatTaipeiTime(nowTs)
        : new Date(nowTs).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false });
    const unitLabel = wordObj.unitLabel
        || (wordObj.bookTitle && wordObj.unitTitle ? `${wordObj.bookTitle} ${wordObj.unitTitle}` : '')
        || (wordObj.levelNum ? `Level ${wordObj.levelNum}` : '');

    const entry = {
        v: 2,
        ts: nowTs,
        t: nowStr,
        subj: 'g6_spelling',
        id: wordObj.id,
        word: wordObj.word,
        meaning: wordObj.meaning,
        q: wordObj.meaning,
        correct: wordObj.word,
        unit: unitLabel,
        cat: mode,
        mode: mode, // 'paper' | 'typing'
        ans: userInput || (isCorrect ? '紙筆答對' : '紙筆答錯'),
        res: isCorrect ? 'ok' : 'bad',
        okCnt: st.correct,
        errCnt: st.incorrect,
        sec: durationSec
    };

    // 1. 本地保存最近 200 筆日誌
    try {
        const raw = localStorage.getItem(getUserKey('recent_logs', currentUser)) || '[]';
        const arr = JSON.parse(raw);
        arr.unshift(entry);
        if (arr.length > 200) arr.length = 200;
        localStorage.setItem(getUserKey('recent_logs', currentUser), JSON.stringify(arr));
    } catch (e) {}

    // 2. 背景直推 Firebase /g6_spelling_logs/{uid}
    if (!cloudDbUrl) return;
    const base = cloudDbUrl.replace(/\/+$/, '');
    const logKey = `${nowTs}_W${String(wordObj.id).padStart(3, '0')}`;
    try {
        await fetch(`${base}/g6_spelling_logs/${currentUser}/${logKey}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        });
    } catch (e) {}
}

window.openAiExportModal = function() {
    if (!window.AIExportCore || typeof window.AIExportCore.openExportModal !== 'function') {
        showToast('⚠️ AI 匯出核心尚未載入，請重新整理頁面');
        return;
    }

    const catalogWords = [...getAllSpellingBeeWordsFlat(), ...getAllCourseWordsFlat()];
    const activeWords = getActiveWordsFlat();
    const allQuestionsMap = {};
    const errorBookIds = [];
    const errorCounts = {};

    catalogWords.forEach(w => {
        const qId = String(w.id);
        allQuestionsMap[qId] = {
            id: qId,
            unit: w.unitLabel || (w.levelNum ? `Level ${w.levelNum} (${w.theme || ''})` : ''),
            cat: w.chunkType || 'spelling',
            q: `請拼出「${w.meaning}」的英文單字${w.ipa ? ` ${w.ipa}` : ''}`,
            opts: `音節切塊: ${(w.segments || []).join(' - ')}｜正解: ${w.word}`,
            correct: w.word,
            trap: w.uiNote || w.mnemonic || '',
            concept: w.anchor ? `發音/字根錨點: ${w.anchor}` : (w.mnemonic || '')
        };
    });

    activeWords.forEach(w => {
        const qId = String(w.id);
        const st = getWordStats(w);
        if ((Number(st.incorrect) || 0) > 0) {
            errorCounts[qId] = Number(st.incorrect) || 0;
            if (isActiveMistake(st)) {
                errorBookIds.push(qId);
            }
        }
    });

    let localLogs = [];
    try {
        const raw = localStorage.getItem(getUserKey('recent_logs', currentUser)) || '[]';
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) localLogs = parsed;
    } catch (e) {}

    window.AIExportCore.openExportModal({
        subjectKey: 'g6_spelling',
        dbUrl: cloudDbUrl,
        logsNode: 'g6_spelling_logs',
        uid: currentUser,
        user: getCurrentUserObj(),
        supportsSlow: false,
        allQuestionsMap,
        errorBookIds,
        errorCounts,
        localLogs,
        onToast: showToast,
        downloadFilenamePrefix: 'SpellingBee_AI練習'
    });
};

function getUserStatsSummary(uid) {
    const sbProg = loadUserProgress(uid);
    const courseProg = loadUserCourseProgress(uid);
    const activeWords = getActiveWordsFlat();
    let mastered = 0;
    let errWords = 0;
    let totalAnswered = 0;

    activeWords.forEach(w => {
        const st = getWordStats(w, sbProg, courseProg);
        if (st) {
            if (st.correct > 0) mastered++;
            if (isActiveMistake(st)) errWords++;
            totalAnswered += (st.correct || 0) + (st.incorrect || 0);
        }
    });

    const pct = activeWords.length > 0 ? Math.round((mastered / activeWords.length) * 100) : 0;
    return { mastered, total: activeWords.length, pct, errWords, totalAnswered };
}

function switchUser(uid) {
    if (!USERS.some(u => u.id === uid)) return;
    currentUser = uid;
    localStorage.setItem(ACTIVE_USER_KEY, uid);
    userProgress = loadUserProgress(uid);
    userCourseProgress = loadUserCourseProgress(uid);

    updateTopbarUserUI();
    renderUserSwitcherBar();
    refreshCurrentScreenUI();
    syncFromCloud(uid, false);

    const u = getCurrentUserObj();
    showToast(`👤 已切換為：${u.icon} ${u.name} (${u.role})`);
}

function resetTestUser(uid) {
    const uObj = USERS.find(x => x.id === uid);
    if (!uObj || !uObj.isTest) {
        showToast('🔒 正式學員 Rex 資料受保護，禁止清空！');
        return;
    }

    localStorage.removeItem(getUserKey('progress', uid));
    localStorage.removeItem(getUserKey('course_progress', uid));
    localStorage.removeItem(getUserKey('recent_logs', uid));
    delete hasSyncedOnceMap[uid];
    if (cloudTimer) {
        clearTimeout(cloudTimer);
        cloudTimer = null;
    }
    if (uid === currentUser) {
        userProgress = {};
        userCourseProgress = {};
    }

    if (cloudDbUrl) {
        const base = cloudDbUrl.replace(/\/+$/, '');
        fetch(`${base}/g6_spelling_users/${uid}.json`, { method: 'DELETE' }).catch(() => {});
        fetch(`${base}/g6_spelling_courses_users/${uid}.json`, { method: 'DELETE' }).catch(() => {});
        fetch(`${base}/g6_spelling_logs/${uid}.json`, { method: 'DELETE' }).catch(() => {});
    }

    updateTopbarUserUI();
    renderUserSwitcherBar();
    refreshCurrentScreenUI();
    showToast(`🧹 已徹底清空測試帳號【${uObj.name}】的所有紀錄！`);
}

function updateTopbarUserUI() {
    const cur = getCurrentUserObj();
    const btn = document.getElementById('btn-nav-user');
    const iconEl = document.getElementById('nav-user-icon');
    const nameEl = document.getElementById('nav-user-name');
    if (iconEl) iconEl.textContent = cur.icon;
    if (nameEl) nameEl.textContent = cur.name;
    if (btn) {
        btn.style.borderColor = cur.color;
        btn.style.background = cur.bg;
    }
}

function renderUserSwitcherBar() {
    const bar = document.getElementById('home-user-bar');
    if (!bar) return;
    const curUser = getCurrentUserObj();
    bar.style.setProperty('--active-user-color', curUser.color);

    const pillsHtml = USERS.map(u => {
        const active = u.id === currentUser;
        const st = getUserStatsSummary(u.id);
        return `
            <button type="button" class="user-pill-btn ${active ? 'active' : ''}" onclick="switchUser('${u.id}')" style="--u-color: ${u.color};">
                <span>${u.icon} ${u.name}</span>
                ${st.errWords > 0 ? `<b class="u-err-dot" title="曾答錯單字數：${st.errWords}">${st.errWords}</b>` : ''}
            </button>
        `;
    }).join('');

    bar.innerHTML = `
        <div class="user-bar-left">
            <span class="user-bar-label">👤 學習人員：</span>
            <div class="user-pills-row">${pillsHtml}</div>
        </div>
        <div class="user-bar-right">
            ${curUser.isTest ? `
                <span class="test-mode-tag">🧪 測試隔離中（不影響 Rex）</span>
                <button type="button" class="btn-sm-ghost btn-clear-cur-test" onclick="confirmResetTestUser('${curUser.id}')">🧹 清空 ${curUser.name}</button>
            ` : `
                <span class="rex-mode-tag">🦖 Rex 正式紀錄（保護中）</span>
            `}
            <button type="button" class="btn-sm-ghost" onclick="openUserModal()">⚙️ 帳號與雲端</button>
        </div>
    `;
}

function confirmResetTestUser(uid) {
    const uObj = USERS.find(x => x.id === uid);
    if (!uObj || !uObj.isTest) return;
    if (confirm(`確定要清空測試帳號【${uObj.name}】在本機與 Firebase 雲端的所有作答紀錄嗎？`)) {
        resetTestUser(uid);
    }
}

function openUserModal() {
    let modal = document.getElementById('user-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'user-modal';
        modal.className = 'user-modal-backdrop';
        document.body.appendChild(modal);
    }

    const renderContent = () => {
        const cardsHtml = USERS.map(u => {
            const isCur = u.id === currentUser;
            const st = getUserStatsSummary(u.id);
            return `
                <div class="user-profile-card ${isCur ? 'active' : ''}" style="--u-color: ${u.color}; --u-bg: ${u.bg};">
                    <div class="u-card-left" data-pick-user="${u.id}">
                        <span class="u-avatar">${u.icon}</span>
                        <div class="u-info">
                            <div class="u-name-row">
                                <b>${u.name}</b>
                                <span class="u-role-tag" style="background: ${u.bg}; color: #fff; border: 1px solid ${u.color};">${u.role}</span>
                                ${isCur ? `<span class="u-cur-badge">✔ 使用中</span>` : ''}
                            </div>
                            <div class="u-stats-row">
                                <span>已掌握 <b>${st.mastered}/${st.total}</b> (${st.pct}%)</span>
                                <span>·</span>
                                <span class="${st.errWords > 0 ? 'err-txt' : ''}">錯題字 <b>${st.errWords}</b></span>
                                <span>·</span>
                                <span>累計作答 <b>${st.totalAnswered}</b> 次</span>
                            </div>
                        </div>
                    </div>
                    <div class="u-card-actions">
                        ${!isCur ? `<button type="button" class="btn-sm-ghost" style="border-color:${u.color};" data-pick-user="${u.id}">切換</button>` : ''}
                        ${u.isTest ? `
                            <button type="button" class="btn-sm-ghost btn-clear-cur-test" data-reset-user="${u.id}">🧹 清空</button>
                        ` : `
                            <span class="u-protect-tag">🔒 保護中</span>
                        `}
                    </div>
                </div>
            `;
        }).join('');

        modal.innerHTML = `
            <div class="user-modal-panel" role="dialog" aria-label="切換學習帳號與雲端設定">
                <div class="user-modal-head">
                    <div>
                        <h3>👥 切換使用人員與 Firebase 雲端同步</h3>
                        <p style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">
                            測試帳號（Test 1 ~ 3）與正式學員 Rex 的對錯紀錄完全獨立隔離，測試完可隨時一鍵清空。
                        </p>
                    </div>
                    <button type="button" class="btn-close-modal" id="user-modal-close">✕</button>
                </div>

                <div class="user-cards-list">${cardsHtml}</div>

                <div class="cloud-sync-box">
                    <div class="cloud-sync-head">
                        <span>☁️ 跨裝置雲端同步（Firebase Realtime DB）</span>
                        <span class="cloud-badge ${cloudDbUrl ? 'on' : ''}">${cloudDbUrl ? '🟢 已掛載 /g6_spelling_users' : '⚪ 本機儲存'}</span>
                    </div>
                    <div class="cloud-input-row">
                        <input type="url" id="input-cloud-url" placeholder="https://math-review-6-default-rtdb.asia-southeast1.firebasedatabase.app" value="${cloudDbUrl || ''}">
                        <button type="button" class="btn-sm-ghost" style="background: var(--primary); color: #0f172a; border: none;" id="btn-save-cloud">儲存並同步</button>
                    </div>
                    <div class="cloud-sync-hint">
                        統計路徑：<code>/g6_spelling_users/${currentUser}.json</code><br>
                        日誌路徑：<code>/g6_spelling_logs/${currentUser}/</code>（每次答題自動寫入 Log）
                    </div>
                </div>
            </div>
        `;

        document.getElementById('user-modal-close').onclick = () => { modal.style.display = 'none'; };
        modal.querySelectorAll('[data-pick-user]').forEach(el => {
            el.onclick = () => {
                switchUser(el.getAttribute('data-pick-user'));
                modal.style.display = 'none';
            };
        });
        modal.querySelectorAll('[data-reset-user]').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const uid = btn.getAttribute('data-reset-user');
                const uObj = USERS.find(x => x.id === uid);
                if (uObj && confirm(`確定要清空測試帳號【${uObj.name}】的所有錯題與練習進度嗎？`)) {
                    resetTestUser(uid);
                    renderContent();
                }
            };
        });

        const saveBtn = document.getElementById('btn-save-cloud');
        if (saveBtn) {
            saveBtn.onclick = async () => {
                const val = (document.getElementById('input-cloud-url')?.value || '').trim();
                cloudDbUrl = val;
                localStorage.setItem(CLOUD_SYNC_URL_KEY, val);
                if (val) {
                    saveBtn.disabled = true;
                    saveBtn.textContent = '同步中...';
                    await syncFromCloud(currentUser, true);
                }
                renderContent();
            };
        }
    };

    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    renderContent();
    modal.style.display = 'flex';
}

let toastTimer = null;
function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function refreshCurrentScreenUI() {
    renderScopeSelector();
    updateHomeScopeHeader();
    renderLevels();
    updateOverallProgress();
    renderUserSwitcherBar();
    renderHomeHeatmap();
    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen) {
        if (activeScreen.id === 'study-screen') {
            if (studyFromHome) openScopeStudyAll();
            else startStudy();
        }
        else if (activeScreen.id === 'mistake-screen') openMistakeBank();
    }
}

// ================= 3. 首頁 1~100 單字答題累積熱力表 & 詞庫切換 =================
function renderScopeSelector() {
    const sel = document.getElementById('scope-select');
    const mixBtn = document.getElementById('btn-open-mix-modal');
    if (mixBtn) {
        mixBtn.classList.toggle('active', activeScope === 'custom');
    }
    if (!sel) return;

    const catalog = getCourseCatalog();
    const allUnits = getAllCourseUnits();
    const validCustom = (customUnitIds || []).map(id => allUnits.find(u => u.unitId === id)).filter(Boolean);
    const customLabel = validCustom.length > 0
        ? `🎯 本週混考 (${validCustom.map(u => `${u.bookId === 'discover3' ? 'D3' : 'RwW6'} U${u.unitNum}`).join(' + ')})`
        : '🎯 自訂本週混考（點選課次）';

    let html = `
        <optgroup label="🏆 年度競賽">
            <option value="spelling_bee">🏆 Spelling Bee 年度特訓 (100詞)</option>
        </optgroup>
        <optgroup label="🎯 每週考試範圍">
            <option value="custom">${customLabel}</option>
        </optgroup>
    `;

    catalog.forEach(book => {
        const totalInBook = (book.units || []).reduce((sum, u) => sum + (u.words ? u.words.length : 0), 0);
        html += `<optgroup label="${book.icon || '📚'} ${book.bookTitle}">`;
        html += `<option value="book:${book.bookId}">${book.icon || '📚'} ${book.bookTitle} 全冊 (${totalInBook}詞)</option>`;
        (book.units || []).forEach(u => {
            html += `<option value="unit:${u.unitId}">${book.shortTitle || book.bookTitle} ${u.unitTitle} (${u.words.length}詞)</option>`;
        });
        html += `</optgroup>`;
    });

    sel.innerHTML = html;
    if (Array.from(sel.options).some(o => o.value === activeScope)) {
        sel.value = activeScope;
    } else {
        sel.value = 'spelling_bee';
    }
}

function updateHomeScopeHeader() {
    const mainEl = document.getElementById('home-main-title');
    if (!mainEl) return;
    const meta = getScopeMetaInfo();
    mainEl.innerHTML = `${meta.mainTitle}<br><span class="highlight" id="home-sub-title">${meta.subTitle}</span>`;
}

function setActiveScope(nextScope) {
    activeScope = nextScope || 'spelling_bee';
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem(ACTIVE_SCOPE_KEY, activeScope);
    }
    wordsCacheMap = null;
    currentLevelIndex = 0;
    cancelAllSpeech();
    ensureActiveScopeDetailsLoaded();
    renderScopeSelector();
    updateHomeScopeHeader();
    goHome();
}

function onScopeSelectChange(val) {
    if (val === 'custom') {
        const allUnits = getAllCourseUnits();
        const valid = (customUnitIds || []).filter(id => allUnits.some(u => u.unitId === id));
        if (valid.length === 0) {
            openCustomScopeModal();
            return;
        }
    }
    setActiveScope(val);
    const meta = getScopeMetaInfo();
    showToast(`📚 已切換詞庫：${meta.mainTitle} · ${meta.subTitle}`);
}

function openCustomScopeModal() {
    const allUnits = getAllCourseUnits();
    if (!allUnits.length) {
        showToast('⚠️ 課本詞庫尚未載入');
        return;
    }

    let modal = document.getElementById('custom-scope-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'custom-scope-modal';
        modal.className = 'user-modal-backdrop';
        document.body.appendChild(modal);
    }

    let tempPicked = new Set((customUnitIds || []).filter(id => allUnits.some(u => u.unitId === id)));

    const renderModal = () => {
        const catalog = getCourseCatalog();
        const pickedUnits = allUnits.filter(u => tempPicked.has(u.unitId));
        const dedupCount = new Set(pickedUnits.flatMap(u => u.words.map(w => toProgressKey(w.word)))).size;

        const booksHtml = catalog.map(book => {
            const unitsHtml = (book.units || []).map(u => {
                const isSel = tempPicked.has(u.unitId);
                return `
                    <button type="button" class="mix-unit-chip ${isSel ? 'selected' : ''}" data-mix-unit="${u.unitId}">
                        <span class="m-title">${isSel ? '✅ ' : ''}${u.unitTitle}</span>
                        <span class="m-sub">${u.words.length} 詞</span>
                    </button>
                `;
            }).join('');
            return `
                <div class="mix-book-group">
                    <div class="mix-book-title">
                        <span>${book.icon || '📚'} ${book.bookTitle}</span>
                    </div>
                    <div class="mix-unit-grid">${unitsHtml}</div>
                </div>
            `;
        }).join('');

        modal.innerHTML = `
            <div class="user-modal-panel" role="dialog" aria-label="自訂本週混考課次">
                <div class="user-modal-head">
                    <div>
                        <h3>🎯 自訂本週考試範圍（多選混考）</h3>
                        <p style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">
                            勾選本週小考要考的 1～2 課（也可跨書混選），系統會合併為專屬熱力表與混考題庫。
                        </p>
                    </div>
                    <button type="button" class="btn-close-modal" id="mix-modal-close">✕</button>
                </div>

                ${booksHtml}

                <div class="mix-footer-bar">
                    <span class="mix-summary-text">已選 ${pickedUnits.length} 課 · 共 ${dedupCount} 個不重複單字</span>
                    <div style="display:flex; gap:8px;">
                        <button type="button" class="btn-sm-ghost" id="mix-modal-clear">清除重選</button>
                        <button type="button" class="btn-sm-ghost" id="mix-modal-apply" style="background: var(--primary); color: #0f172a; border: none; padding: 8px 16px;">開始練習 ➜</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('mix-modal-close').onclick = () => {
            modal.style.display = 'none';
            renderScopeSelector();
        };
        document.getElementById('mix-modal-clear').onclick = () => {
            tempPicked.clear();
            renderModal();
        };
        document.getElementById('mix-modal-apply').onclick = () => {
            if (tempPicked.size === 0) {
                showToast('⚠️ 請至少勾選 1 課！');
                return;
            }
            customUnitIds = allUnits.filter(u => tempPicked.has(u.unitId)).map(u => u.unitId);
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(CUSTOM_UNITS_KEY, JSON.stringify(customUnitIds));
            }
            modal.style.display = 'none';
            setActiveScope('custom');
            showToast(`🎯 已套用本週混考範圍：共 ${customUnitIds.length} 課 (${dedupCount} 詞)`);
        };
        modal.querySelectorAll('[data-mix-unit]').forEach(btn => {
            btn.onclick = () => {
                const uid = btn.getAttribute('data-mix-unit');
                if (tempPicked.has(uid)) tempPicked.delete(uid);
                else tempPicked.add(uid);
                renderModal();
            };
        });
    };

    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            renderScopeSelector();
        }
    };
    renderModal();
    modal.style.display = 'flex';
}

function getWordHeatClass(okCnt, errCnt, isActive = false) {
    if (okCnt === 0 && errCnt === 0) return 'heat-none';
    const netErr = errCnt - okCnt;
    if (netErr <= 0) return isActive ? 'heat-warn-1' : 'heat-ok';
    if (netErr === 1) return 'heat-warn-1';
    if (netErr === 2) return 'heat-warn-2';
    if (netErr === 3) return 'heat-warn-3';
    return 'heat-bad-heavy';
}

function syncHeatmapSortButtonsUI(mode = heatmapSortMode) {
    document.querySelectorAll('[data-hm-sort]').forEach(btn => {
        const isAct = btn.getAttribute('data-hm-sort') === mode;
        btn.classList.toggle('active', isAct);
        if (typeof btn.setAttribute === 'function') {
            btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        }
    });
}

function sortWordList(rawList, sortMode = heatmapSortMode) {
    if (!Array.isArray(rawList)) return [];
    if (typeof window !== 'undefined' && window.BoardSortCore && typeof window.BoardSortCore.sortItems === 'function') {
        return window.BoardSortCore.sortItems(rawList, sortMode, {
            getStats: (w) => {
                const st = getWordStats(w);
                return { ok: st.correct || 0, err: st.incorrect || 0, slow: 0 };
            },
            getOrigNo: (w, i) => (w.displayNum || w.id || (i + 1))
        });
    }

    const list = [...rawList];
    if (sortMode === 'net') {
        // 依 (答錯 - 答對) 由大到小排，同分時答錯次數多者優先，再同分依題號
        list.sort((a, b) => {
            const stA = getWordStats(a);
            const stB = getWordStats(b);
            const netA = (stA.incorrect || 0) - (stA.correct || 0);
            const netB = (stB.incorrect || 0) - (stB.correct || 0);
            if (netB !== netA) return netB - netA;
            if ((stB.incorrect || 0) !== (stA.incorrect || 0)) return (stB.incorrect || 0) - (stA.incorrect || 0);
            return (a.displayNum || a.id) - (b.displayNum || b.id);
        });
    } else if (sortMode === 'err') {
        // 依答錯數量由大到小排，同分時答對少者優先，再同分依題號
        list.sort((a, b) => {
            const stA = getWordStats(a);
            const stB = getWordStats(b);
            if ((stB.incorrect || 0) !== (stA.incorrect || 0)) return (stB.incorrect || 0) - (stA.incorrect || 0);
            if ((stA.correct || 0) !== (stB.correct || 0)) return (stA.correct || 0) - (stB.correct || 0);
            return (a.displayNum || a.id) - (b.displayNum || b.id);
        });
    } else {
        // 預設依題號順序
        list.sort((a, b) => (a.displayNum || a.id) - (b.displayNum || b.id));
    }
    return list;
}

function getSortedAllWords(sortMode = heatmapSortMode) {
    return sortWordList(getActiveWordsFlat(), sortMode);
}

function setHeatmapSort(mode, fromQuizDrawer = false) {
    const core = (typeof window !== 'undefined' && window.BoardSortCore) ? window.BoardSortCore : null;
    const normalized = (core && typeof core.normalizeMode === 'function')
        ? core.normalizeMode(mode, 'id')
        : (['id', 'net', 'err'].includes(mode) ? mode : 'id');

    heatmapSortMode = (core && typeof core.saveMode === 'function')
        ? window.BoardSortCore.saveMode(BOARD_SORT_STORAGE_KEY, normalized)
        : normalized;

    syncHeatmapSortButtonsUI(heatmapSortMode);
    renderHomeHeatmap();

    if (fromQuizDrawer && quizWords.length > 0) {
        const curWordId = quizWords[quizCurrentIndex] ? quizWords[quizCurrentIndex].id : null;
        if (core && typeof core.reorderAndTrack === 'function') {
            const tracked = window.BoardSortCore.reorderAndTrack(quizWords, heatmapSortMode, curWordId, {
                getStats: (w) => {
                    const st = getWordStats(w);
                    return { ok: st.correct || 0, err: st.incorrect || 0, slow: 0 };
                },
                getOrigNo: (w, i) => (w.displayNum || w.id || (i + 1)),
                getId: (w) => w.id
            });
            quizWords = tracked.list;
            if (curWordId !== null && curWordId !== undefined) {
                quizCurrentIndex = tracked.newIndex;
            }
        } else {
            quizWords = sortWordList(quizWords, heatmapSortMode);
            if (curWordId !== null && curWordId !== undefined) {
                const newIdx = quizWords.findIndex(w => w.id === curWordId);
                if (newIdx !== -1) quizCurrentIndex = newIdx;
            }
        }
        updateQuizNavStatus();
        renderQuizDrawerGrid();
        showToast(heatmapSortMode === 'net' ? '⚖️ 已依「錯−對」重新排序測驗清單' : heatmapSortMode === 'err' ? '🔥 已依「答錯數排序」重新排序測驗清單' : '🔢 已依「題號順序」重新排序測驗清單');
    }
}

function togglePeekWords() {
    peekWordsEnabled = !peekWordsEnabled;
    ['home-heatmap-grid', 'quiz-drawer-grid'].forEach(id => {
        const grid = document.getElementById(id);
        if (grid) grid.classList.toggle('show-word-mode', peekWordsEnabled);
    });

    ['btn-home-peek-word', 'btn-quiz-peek-word'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.classList.toggle('active', peekWordsEnabled);
            btn.innerText = peekWordsEnabled ? '🙈 隱藏單字' : '👀 偷看單字';
        }
    });
}

function renderHomeHeatmap() {
    const grid = document.getElementById('home-heatmap-grid');
    if (!grid) return;

    grid.classList.toggle('show-word-mode', peekWordsEnabled);
    const sortedWords = getSortedAllWords(heatmapSortMode);

    grid.innerHTML = sortedWords.map(w => {
        const st = getWordStats(w);
        const okCnt = st.correct || 0;
        const errCnt = st.incorrect || 0;
        const netErr = errCnt - okCnt;
        const activeErr = isActiveMistake(st);
        const heatCls = getWordHeatClass(okCnt, errCnt, activeErr);
        const numDisplay = w.displayNum || w.id;

        return `
            <button type="button" class="drawer-q-btn ${heatCls}" onclick="startHeatmapWordQuiz(${w.id})" title="#${numDisplay} ${w.word} (${w.meaning})｜答對 ${okCnt} 次 · 答錯 ${errCnt} 次 (錯−對 = ${netErr})${activeErr ? '｜🔥 待消滅錯題' : ''}">
                ${okCnt > 0 ? `<span class="q-badge-ok">${okCnt}</span>` : ''}
                ${errCnt > 0 ? `<span class="q-badge-bad">${errCnt}</span>` : ''}
                <span class="q-num-center">${numDisplay}</span>
                <span class="q-word-peek">
                    <span class="peek-en">${w.word}</span>
                    <span class="peek-zh">${w.meaning}</span>
                </span>
            </button>
        `;
    }).join('');
}

function startHeatmapWordQuiz(wordId) {
    const sortedList = getSortedAllWords(heatmapSortMode);
    const targetIdx = sortedList.findIndex(w => w.id === wordId);
    if (targetIdx === -1) return;

    isHeatmapQuiz = true;
    isMistakeQuiz = false;
    quizMode = 'paper'; // 點題號預設進入「紙筆模式」
    quizWords = sortedList;
    quizCurrentIndex = targetIdx;
    setupQuizUI();
}

// ================= INITIALIZATION & NAVIGATION =================
function init() {
    migrateLegacyDataToRex();
    setFontScale(fontScaleLevel, false);
    userProgress = loadUserProgress(currentUser);
    userCourseProgress = loadUserCourseProgress(currentUser);
    updateTopbarUserUI();
    updateAnimeVoiceButtonsUI();
    syncHeatmapSortButtonsUI(heatmapSortMode);
    renderScopeSelector();
    updateHomeScopeHeader();
    renderUserSwitcherBar();
    renderHomeHeatmap();
    renderLevels();
    updateOverallProgress();
    syncFromCloud(currentUser, false);
    ensureActiveScopeDetailsLoaded();
}

function saveProgress() {
    saveUserProgress(userProgress, currentUser);
    saveUserCourseProgress(userCourseProgress, currentUser);
    updateOverallProgress();
    renderUserSwitcherBar();
    renderHomeHeatmap();
    renderQuizDrawerGrid();
    scheduleCloudPush();
}

function showScreen(screenId) {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function goHome() {
    renderScopeSelector();
    updateHomeScopeHeader();
    renderUserSwitcherBar();
    renderHomeHeatmap();
    renderLevels();
    updateOverallProgress();
    showScreen('home-screen');
}

// Progress & Levels
function renderLevels() {
    const grid = document.getElementById('level-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const activeLvls = getActiveLevels();
    activeLvls.forEach((level, index) => {
        const masteredCount = getMasteredCountForLevel(index, activeLvls);
        const total = level.words.length;
        const isNumericLevel = typeof level.level === 'number';
        const displayTheme = isNumericLevel ? (level.theme || '').split(' ')[0] : (level.theme || '');
        const titleText = isNumericLevel ? `Level ${level.level}` : level.level;
        
        grid.innerHTML += `
            <div class="level-card" onclick="showLevel(${index})">
                <span class="theme-tag">${displayTheme}</span>
                <h3>${titleText}</h3>
                <span class="mastery">${masteredCount} / ${total}</span>
            </div>
        `;
    });
}

function getMasteredCountForLevel(levelIdx, activeLvls = getActiveLevels()) {
    const lvl = activeLvls[levelIdx];
    if (!lvl) return 0;
    return lvl.words.filter(w => {
        let stats = getWordStats(w);
        return stats && stats.correct > 0;
    }).length;
}

function updateOverallProgress() {
    const activeWords = getActiveWordsFlat();
    let totalMastered = 0;
    let activeMistakeCount = 0;
    activeWords.forEach(w => {
        let stats = getWordStats(w);
        if (stats && stats.correct > 0) totalMastered++;
        if (isActiveMistake(stats)) activeMistakeCount++;
    });

    let totalWords = activeWords.length;
    let pct = totalWords === 0 ? 0 : (totalMastered / totalWords) * 100;
    
    const bar = document.getElementById('overall-progress');
    const txt = document.getElementById('progress-text');
    if (bar) bar.style.width = pct + '%';
    if (txt) txt.innerText = `已掌握 ${totalMastered} / ${totalWords} 單字`;

    const badge = document.getElementById('home-mistake-badge');
    if (badge) {
        if (activeMistakeCount > 0) {
            badge.innerText = String(activeMistakeCount);
            badge.style.display = 'inline-flex';
        } else {
            badge.style.display = 'none';
        }
    }
}

function showLevel(index) {
    const activeLvls = getActiveLevels();
    if (!activeLvls[index]) index = 0;
    currentLevelIndex = index;
    const level = activeLvls[index];
    if (!level) return;

    const isNumericLevel = typeof level.level === 'number';
    const titleEl = document.getElementById('level-title');
    if (titleEl) {
        titleEl.innerText = isNumericLevel
            ? `Level ${level.level} - ${level.theme.split(' ')[0]}`
            : `${level.theme} · ${level.level}`;
    }

    const storyControls = document.getElementById('story-controls');
    const storyBox = document.getElementById('story-box');
    const noStoryBanner = document.getElementById('unit-no-story-banner');
    const hasStory = Boolean(level.story && String(level.story).trim());

    if (hasStory) {
        if (storyControls) storyControls.style.display = 'flex';
        if (storyBox) storyBox.style.display = 'block';
        if (noStoryBanner) noStoryBanner.style.display = 'none';
        renderStory(level);
    } else {
        if (storyControls) storyControls.style.display = 'none';
        if (storyBox) {
            storyBox.style.display = 'none';
            storyBox.innerHTML = '';
        }
        if (noStoryBanner) {
            noStoryBanner.style.display = 'block';
            noStoryBanner.innerHTML = `📚 <strong>${level.theme} — ${level.level}</strong> 共 <strong>${level.words.length}</strong> 個重點單字／片語。<br><span style="color: var(--text-muted); font-size: 0.9em;">本課提供單字拼讀卡、紙筆默寫與聽打測驗，點擊下方即可開始！</span>`;
        }
    }

    const opts = getQuizLimitOptions(level.words.length);
    if (!opts.includes(selectedQuizLimit)) {
        selectedQuizLimit = 'all';
    }
    renderLevelQuizLimitBar(level.words.length);

    showScreen('level-screen');
}

function getQuizLimitOptions(totalCount) {
    const total = Number(totalCount) || 0;
    if (total <= 10) return ['all'];
    const opts = [];
    for (let n = 10; n < total; n += 5) {
        opts.push(n);
    }
    opts.push('all');
    return opts;
}

function sliceQuizWordsByLimit(words, limit) {
    const list = Array.isArray(words) ? words : [];
    if (limit === 'all' || limit === undefined || limit === null || limit === '') {
        return [...list];
    }
    const n = Number(limit);
    if (!Number.isFinite(n) || n <= 0) return [...list];
    return list.slice(0, n);
}

function renderLevelQuizLimitBar(totalCount) {
    const bar = document.getElementById('level-quiz-limit-bar');
    if (!bar) return;
    const options = getQuizLimitOptions(totalCount);
    if (options.length <= 1) {
        bar.style.display = 'none';
        bar.innerHTML = '';
        return;
    }
    const activeVal = options.includes(selectedQuizLimit) ? selectedQuizLimit : 'all';
    selectedQuizLimit = activeVal;

    const pillsHtml = options.map(opt => {
        const isAct = opt === activeVal;
        const label = opt === 'all' ? `全考 (${totalCount} 個)` : `前 ${opt} 個`;
        const arg = opt === 'all' ? `'all'` : String(opt);
        return `<button type="button" class="quiz-limit-pill ${isAct ? 'active' : ''}" onclick="setLevelQuizLimit(${arg})">${label}</button>`;
    }).join('');

    const hintText = activeVal === 'all'
        ? `全部 ${totalCount} 個單字隨機出題`
        : `將從第 1～${activeVal} 個單字中隨機出題`;

    bar.style.display = 'block';
    bar.innerHTML = `
        <div class="quiz-limit-head">
            <span>🎯 選擇這次要考幾個單字：</span>
            <span class="quiz-limit-hint">${hintText}</span>
        </div>
        <div class="quiz-limit-pills">${pillsHtml}</div>
    `;
}

function setLevelQuizLimit(val) {
    selectedQuizLimit = val === 'all' ? 'all' : Number(val);
    const activeLvls = getActiveLevels();
    const level = activeLvls[currentLevelIndex];
    if (level) {
        renderLevelQuizLimitBar(level.words.length);
    }
}

// ================= STORY & AUDIO =================
function renderStory(level) {
    const rawStory = level.story;
    const sentences = rawStory.match(/[^.!?]+[.!?]+/g) || [rawStory];
    
    const wordList = level.words.map(w => w.word);
    const wordsRegex = new RegExp(`\\b(${wordList.join('|')})\\b`, 'gi');
    
    let html = '';
    sentences.forEach((s, i) => {
        let sHtml = s.replace(wordsRegex, `<strong style="color: var(--primary);">$1</strong>`);
        let safeText = s.replace(/'/g, "\\'").replace(/"/g, '&quot;');
        html += `<span class="story-sentence" id="sentence-${i}" onclick="playSentence(${i}, '${safeText}')">${sHtml}</span> `;
    });
    
    document.getElementById('story-box').innerHTML = `
        <div class="story-en">${html}</div>
        <div class="story-zh">${level.storyTranslation}</div>
    `;
}

function toggleStorySpeed() {
    storySpeedMode = storySpeedMode === 'normal' ? 'slow' : 'normal';
    document.getElementById('btn-story-speed').innerText = storySpeedMode === 'normal' ? '速度：正常' : '速度：緩慢';
    
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
        playFullStory();
    }
}

function playFullStory() {
    window.speechSynthesis.cancel();
    storyPlayId++;
    const level = getActiveLevels()[currentLevelIndex];
    if (!level || !level.story) return;
    const sentences = level.story.match(/[^.!?]+[.!?]+/g) || [level.story];
    playSequence(sentences, 0, storyPlayId);
}

function playSequence(sentences, index, currentPlayId) {
    if (index >= sentences.length || currentPlayId !== storyPlayId) {
        document.querySelectorAll('.story-sentence').forEach(el => el.classList.remove('active'));
        return;
    }
    
    document.querySelectorAll('.story-sentence').forEach(el => el.classList.remove('active'));
    const el = document.getElementById(`sentence-${index}`);
    if (el) el.classList.add('active');
    
    let text = sentences[index];
    let u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = storySpeedMode === 'normal' ? 0.85 : 0.5;
    
    u.onend = () => { playSequence(sentences, index + 1, currentPlayId); };
    u.onerror = () => { document.querySelectorAll('.story-sentence').forEach(el => el.classList.remove('active')); };
    
    window.speechSynthesis.speak(u);
}

function playSentence(index, text) {
    window.speechSynthesis.cancel();
    storyPlayId++;
    
    document.querySelectorAll('.story-sentence').forEach(el => el.classList.remove('active'));
    const el = document.getElementById(`sentence-${index}`);
    if (el) el.classList.add('active');
    
    let u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = storySpeedMode === 'normal' ? 0.85 : 0.5;
    u.onend = () => { if (el) el.classList.remove('active'); };
    window.speechSynthesis.speak(u);
}

// ================= STUDY MODE =================

// ================= PHONICS & CHUNKING ENGINE (PHASE C) =================
let currentChunkAudio = null;
let blendingSequenceId = 0;
let blendingTimer = null;
let wordsCacheMap = null;

const CHUNK_TYPE_LABELS = {
    'onset-rime': '首音+韻基',
    'compound': '複合字',
    'morpheme': '詞素前後綴',
    'syllable': '音節拆分',
    'phrase': '片語拆解'
};

function getChunkAudioKey(chunk) {
    if (!chunk || !chunk.text) return '';
    const cleanText = String(chunk.text).toLowerCase().trim();
    const cleanIpa = String(chunk.ipa || '').replace(/^\/+|\/+$/g, '').trim();
    return `${cleanText}|${cleanIpa}`;
}

function stopCurrentChunkAudio() {
    if (currentChunkAudio) {
        try {
            currentChunkAudio.pause();
            currentChunkAudio.currentTime = 0;
            currentChunkAudio.onended = null;
            currentChunkAudio.onerror = null;
        } catch (e) {}
        currentChunkAudio = null;
    }
}

function getWordObjByText(wordText) {
    if (!wordText) return null;
    if (typeof wordText === 'object' && wordText.word) return wordText;
    const target = String(wordText).toLowerCase().trim();
    if (!wordsCacheMap) {
        wordsCacheMap = new Map();
        const combined = [...getAllSpellingBeeWordsFlat(), ...getAllCourseWordsFlat(), ...getActiveWordsFlat()];
        combined.forEach(w => {
            if (w && w.word) wordsCacheMap.set(w.word.toLowerCase(), w);
        });
    }
    return wordsCacheMap.get(target) || null;
}

function playChunkAudio(chunk, onEndedCallback) {
    if (!chunk) {
        if (typeof onEndedCallback === 'function') onEndedCallback();
        return;
    }

    // 停止先前的 chunk 音訊
    stopCurrentChunkAudio();

    const key = getChunkAudioKey(chunk);
    const audioMap = (typeof window !== 'undefined' && window.CHUNK_AUDIO_MAP)
        ? window.CHUNK_AUDIO_MAP
        : (typeof CHUNK_AUDIO_MAP !== 'undefined' ? CHUNK_AUDIO_MAP : {});
    const audioPath = audioMap ? audioMap[key] : null;

    let callbackFired = false;
    const triggerCallback = () => {
        if (!callbackFired) {
            callbackFired = true;
            if (typeof onEndedCallback === 'function') {
                onEndedCallback();
            }
        }
    };

    // 自動平滑降級至 A軌 TTS
    const fallbackToTTS = () => {
        stopCurrentChunkAudio();

        if (typeof window !== 'undefined' && window.speechSynthesis) {
            try {
                window.speechSynthesis.cancel();
                const speakText = chunk.speakAs || chunk.text || '';
                const u = new SpeechSynthesisUtterance(speakText);
                u.lang = 'en-US';
                u.rate = 0.85;
                u.onend = () => triggerCallback();
                u.onerror = () => triggerCallback();
                window.speechSynthesis.speak(u);
                return;
            } catch (err) {
                console.warn('[playChunkAudio] TTS fallback error:', err);
                triggerCallback();
                return;
            }
        }
        triggerCallback();
    };

    if (audioPath && typeof Audio !== 'undefined') {
        try {
            const audio = new Audio(audioPath);
            currentChunkAudio = audio;
            audio.onended = () => {
                if (currentChunkAudio === audio) {
                    currentChunkAudio = null;
                }
                triggerCallback();
            };
            audio.onerror = (e) => {
                console.warn(`[playChunkAudio] Audio load failed for key: "${key}" (${audioPath})`, e);
                fallbackToTTS();
            };
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch((err) => {
                    console.warn(`[playChunkAudio] Audio play() promise rejected for key: "${key}"`, err);
                    fallbackToTTS();
                });
            }
        } catch (err) {
            console.warn(`[playChunkAudio] Audio instantiation failed for key: "${key}"`, err);
            fallbackToTTS();
        }
    } else {
        fallbackToTTS();
    }
}

let activeBlendingChips = [];

function stopBlending() {
    blendingSequenceId++;
    if (blendingTimer) {
        clearTimeout(blendingTimer);
        blendingTimer = null;
    }
    stopCurrentChunkAudio();
    if (Array.isArray(activeBlendingChips)) {
        activeBlendingChips.forEach(el => {
            if (el && el.classList && typeof el.classList.remove === 'function') {
                el.classList.remove('blending-active', 'blending-all-highlight');
            }
        });
        activeBlendingChips = [];
    }
    if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
        document.querySelectorAll('.blending-active, .blending-all-highlight').forEach(el => {
            if (el && el.classList && typeof el.classList.remove === 'function') {
                el.classList.remove('blending-active', 'blending-all-highlight');
            }
        });
    }
}

function soundItOutBlending(wordObj, containerElement) {
    if (typeof wordObj === 'string') {
        wordObj = getWordObjByText(wordObj);
    }
    if (!wordObj || !Array.isArray(wordObj.chunks) || wordObj.chunks.length === 0) {
        return;
    }

    // 1. 中止上一段連音佇列或雜音
    stopBlending();
    const seqId = ++blendingSequenceId;

    // 2. 獲取對應的 chunk 按鈕群
    let chips = [];
    if (containerElement && typeof containerElement.querySelectorAll === 'function') {
        chips = Array.from(containerElement.querySelectorAll('.chunk-chip'));
    } else if (typeof document !== 'undefined') {
        chips = Array.from(document.querySelectorAll(`.chunk-chip[data-word="${wordObj.word}"]`));
    }

    activeBlendingChips = chips;
    // 清理殘留高亮
    chips.forEach(c => c.classList.remove('blending-active', 'blending-all-highlight'));

    let chunkIdx = 0;

    function playNextStep() {
        if (seqId !== blendingSequenceId) return;

        if (chunkIdx < wordObj.chunks.length) {
            const currentChunk = wordObj.chunks[chunkIdx];
            const currentChip = chips[chunkIdx];

            // 移除其他塊高亮，亮起當前分塊
            chips.forEach(c => c.classList.remove('blending-active', 'blending-all-highlight'));
            if (currentChip) {
                currentChip.classList.add('blending-active');
            }

            playChunkAudio(currentChunk, () => {
                if (seqId !== blendingSequenceId) return;

                // 播畢後移除單塊高亮
                if (currentChip) {
                    currentChip.classList.remove('blending-active');
                }

                // 70ms 呼吸間隔
                blendingTimer = setTimeout(() => {
                    if (seqId !== blendingSequenceId) return;
                    chunkIdx++;
                    playNextStep();
                }, 70);
            });
        } else {
            // 全部分塊播畢，全體分塊同時亮起
            chips.forEach(c => {
                c.classList.remove('blending-active');
                c.classList.add('blending-all-highlight');
            });

            // 停留 120ms 蓄力
            blendingTimer = setTimeout(() => {
                if (seqId !== blendingSequenceId) return;

                // 唸出完整單字，結束後解除全體高亮
                speakWord(wordObj.word, () => {
                    if (seqId === blendingSequenceId) {
                        chips.forEach(c => c.classList.remove('blending-all-highlight'));
                    }
                }, true);
            }, 120);
        }
    }

    playNextStep();
}

function onChunkChipClick(wordText, chunkIdx, chipElement) {
    stopBlending();
    const wordObj = getWordObjByText(wordText);
    if (!wordObj || !Array.isArray(wordObj.chunks) || !wordObj.chunks[chunkIdx]) return;

    if (chipElement) {
        if (typeof document !== 'undefined') {
            document.querySelectorAll('.blending-active, .blending-all-highlight').forEach(el => {
                el.classList.remove('blending-active', 'blending-all-highlight');
            });
        }
        activeBlendingChips = [chipElement];
        chipElement.classList.add('blending-active');
    }

    playChunkAudio(wordObj.chunks[chunkIdx], () => {
        if (chipElement) {
            chipElement.classList.remove('blending-active');
        }
    });
}

function onBlendButtonClick(wordText, btnElement) {
    const wordObj = getWordObjByText(wordText);
    if (!wordObj) return;
    const container = btnElement ? btnElement.closest('.study-card') : null;
    soundItOutBlending(wordObj, container);
}

function generateStudyCardHTML(word, opts = {}) {
    if (!word) return '';
    const stats = getWordStats(word);

    const chunkType = word.chunkType || 'syllable';
    const typeLabel = CHUNK_TYPE_LABELS[chunkType] || '音節拆分';

    const chunks = Array.isArray(word.chunks) && word.chunks.length > 0
        ? word.chunks
        : (word.segments || [word.word]).map(s => ({ text: s, ipa: '', roleTag: 'syllable', speakAs: s }));

    const chunksHtml = chunks.map((c, i) => {
        const roleTag = c.roleTag || 'syllable';
        const cleanIpa = String(c.ipa || '').replace(/^\/+|\/+$/g, '').trim();
        const ipaText = cleanIpa ? `/${cleanIpa}/` : '';
        return `<button type="button" class="chunk-chip chip-role-${roleTag} chip-color-${i % 5}" data-chunk-idx="${i}" data-word="${word.word}" onclick="onChunkChipClick('${word.word}', ${i}, this)" title="點擊聆聽分塊「${c.text}」">
            <span class="chunk-text">${c.text}</span>
            <span class="chunk-ipa">${ipaText}</span>
        </button>`;
    }).join('');

    let anchorHtml = '';
    if (word.anchor) {
        let anchorContent = `🧲 記憶錨點: <span class="anchor-value">${word.anchor}</span>`;
        if (Array.isArray(word.siblings) && word.siblings.length > 0) {
            anchorContent += ` <span class="anchor-siblings">(同族字: ${word.siblings.join(', ')})</span>`;
        }
        anchorHtml = `<div class="anchor-badge">${anchorContent}</div>`;
    }

    const noteText = word.uiNote || word.mnemonic || '';
    const meaningText = word.meaning || '';
    const ipaDisplay = word.ipa ? `<span class="study-full-ipa">${word.ipa}</span>` : '';
    const detail = getWordDetail(word);
    const posBadge = word.pos
        ? `<span class="pos-badge">(${word.pos})</span>`
        : (detail && detail.posBadgeText ? `<span class="pos-detail-pill">${detail.posBadgeText}</span>` : '');
    const capBadge = /[A-Z]/.test(word.word) ? `<span class="cap-remind-badge">🅰️ 注意大寫</span>` : '';
    const cardNum = word.displayNum || word.id;
    const mnemonicLine = detail && detail.finalFormula
        ? `⚡ ${detail.finalFormula}`
        : `💡 ${noteText}`;
    const safeWordAttr = escapeAttrJs(word.word);
    const structureLineHtml = (detail && detail.structure && detail.structure.parts) ? `
        <div class="study-structure-line">
            <span class="struct-label">${detail.isPhrase ? '🧩 片語結構' : '🧬 字根拆解'}</span>
            <span class="struct-parts">${escapeHtmlSafe(detail.structure.parts)}</span>
            ${detail.structure.origin ? `<span class="struct-origin">${escapeHtmlSafe(detail.structure.origin)}</span>` : ''}
        </div>
    ` : '';
    const detailTagsHtml = detail ? `
        <div class="detail-tags-row">
            <button type="button" class="detail-tag-btn tag-memory" onclick="openWordDetailModal('${safeWordAttr}', 'memory', event)">🧬 字源記憶</button>
            <button type="button" class="detail-tag-btn tag-compare" onclick="openWordDetailModal('${safeWordAttr}', 'compare', event)">🔗 比較延伸</button>
            <button type="button" class="detail-tag-btn tag-example" onclick="openWordDetailModal('${safeWordAttr}', 'example', event)">💬 例句點讀</button>
        </div>
    ` : '';
    const showMistakeActions = Boolean(opts && opts.showMistakeActions);
    const activeErr = isActiveMistake(stats);
    const mistakeActionHtml = showMistakeActions ? (activeErr
        ? `<span class="mistake-status-pill is-active">🔥 待消滅</span><button type="button" class="btn-resolve-mistake" onclick="resolveMistakeById(${word.id}, event)" title="標記此單字已克服並移出待消滅錯題本">✅ 已克服</button>`
        : `<span class="mistake-status-pill is-resolved">✅ 已克服</span>`) : '';
    const statsBlockHtml = `
                <div class="word-stats">
                    <span class="stat-correct">✔️ 答對: ${stats.correct} 次</span>
                    <span class="stat-incorrect">❌ 答錯: ${stats.incorrect} 次</span>
                </div>`;
    const statsSectionHtml = mistakeActionHtml
        ? `<div class="word-stats-row">${statsBlockHtml}${mistakeActionHtml}</div>`
        : statsBlockHtml;

    return `
    <div class="study-card" data-word="${word.word}">
        <div class="study-card-top">
            <div class="study-emoji">${word.emoji || '📖'}</div>
            <div class="study-word-info">
                <div class="study-header-tags">
                    <span class="type-badge badge-${chunkType}">${typeLabel}</span>
                    <span class="study-actual">#${cardNum} · ${word.word}</span>
                    ${posBadge}
                    ${capBadge}
                    ${ipaDisplay}
                </div>
                <div class="study-chunk-bar">
                    ${chunksHtml}
                    <button type="button" class="btn-blend-sound" onclick="onBlendButtonClick('${word.word}', this)" title="自然拼讀連讀合成">
                        🔗 拼讀
                    </button>
                </div>
                ${statsSectionHtml}
            </div>
            <button class="study-audio-btn" onclick="speakWord('${word.word}')" title="朗讀整字">🔊</button>
        </div>
        ${anchorHtml}
        <div class="study-bottom">
            <div class="study-meaning">${meaningText}</div>
            ${structureLineHtml}
            <div class="study-mnemonic">${mnemonicLine}</div>
            ${detailTagsHtml}
        </div>
    </div>
    `;
}

// ================= 單字深度詳解 LAZY LOAD & 分頁彈窗 =================
const detailBundlePromises = {};

function escapeHtmlSafe(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function escapeAttrJs(str) {
    return String(str || '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '&quot;')
        .replace(/\r?\n/g, ' ');
}

function getWordDetailsMap() {
    if (typeof window !== 'undefined' && window.WORD_DETAILS_MAP) return window.WORD_DETAILS_MAP;
    if (typeof WORD_DETAILS_MAP !== 'undefined') return WORD_DETAILS_MAP;
    return {};
}

function getWordDetail(wordOrText) {
    const raw = (typeof wordOrText === 'object' && wordOrText) ? wordOrText.word : wordOrText;
    if (!raw) return null;
    const map = getWordDetailsMap();
    const k = toProgressKey(raw);
    return map[k] || map[String(raw).trim().toLowerCase()] || null;
}

function ensureWordDetailsLoaded(bundleName = 'courses') {
    const bundleMap = {
        courses: `data/word_details_courses.js?v=${WORD_DETAILS_VERSION}`,
        sb: `data/word_details_sb.js?v=${WORD_DETAILS_VERSION}`
    };
    const src = bundleMap[bundleName];
    if (!src) return Promise.resolve(false);
    if (detailBundlePromises[bundleName]) return detailBundlePromises[bundleName];
    if (typeof document === 'undefined' || !document.head || typeof document.createElement !== 'function') {
        return Promise.resolve(false);
    }

    detailBundlePromises[bundleName] = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => {
            refreshVisibleStudyCards();
            resolve(true);
        };
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
    });
    return detailBundlePromises[bundleName];
}

function ensureActiveScopeDetailsLoaded() {
    return ensureWordDetailsLoaded(isSpellingBeeScope() ? 'sb' : 'courses');
}

function refreshVisibleStudyCards() {
    if (typeof document === 'undefined') return;
    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen) {
        if (activeScreen.id === 'study-screen') {
            if (studyFromHome) openScopeStudyAll();
            else startStudy();
        } else if (activeScreen.id === 'mistake-screen') {
            openMistakeBank();
        }
    }
    const paperBox = document.getElementById('paper-answer-box');
    const paperContainer = document.getElementById('paper-study-card-container');
    if (paperBox && paperBox.style.display !== 'none' && paperContainer && quizWords[quizCurrentIndex]) {
        paperContainer.innerHTML = generateStudyCardHTML(quizWords[quizCurrentIndex]);
    }
    const fbOverlay = document.getElementById('feedback-overlay');
    const fbContainer = document.getElementById('feedback-study-card-container');
    if (fbOverlay && fbOverlay.classList.contains('active') && fbContainer && quizWords[quizCurrentIndex]) {
        fbContainer.innerHTML = generateStudyCardHTML(quizWords[quizCurrentIndex]);
    }
}

function highlightWordInSentence(sentence, wordText) {
    const safeSentence = escapeHtmlSafe(sentence);
    const target = String(wordText || '').trim();
    if (!target) return safeSentence;
    const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b(${escaped})\\b`, 'gi');
    return safeSentence.replace(re, '<mark class="detail-ex-hl">$1</mark>');
}

function speakDetailText(text, rate = 0.85) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    stopBlending();
    stopCurrentChunkAudio();
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text || ''));
    u.lang = 'en-US';
    u.rate = rate;
    window.speechSynthesis.speak(u);
}

function renderWordDetailModalContent(wordObj, detail, activeTab = 'memory') {
    if (!wordObj || !detail) return '';
    const safeWordAttr = escapeAttrJs(wordObj.word);
    const tab = ['memory', 'compare', 'example'].includes(activeTab) ? activeTab : 'memory';

    let bodyHtml = '';
    if (tab === 'memory') {
        const st = detail.structure || {};
        const hm = detail.homophone || {};
        const structTitle = detail.isPhrase ? '🧩 片語拆解與空間核心邏輯' : '🧬 單字結構與字源';
        bodyHtml = `
            <div class="detail-section-card">
                <div class="detail-sec-title">${structTitle} ${st.origin ? `<span class="detail-origin-tag">${escapeHtmlSafe(st.origin)}</span>` : ''}</div>
                <div><strong>拆解：</strong>${escapeHtmlSafe(st.parts)}</div>
                <div style="margin-top:4px; color: var(--text-muted);">${escapeHtmlSafe(st.explanation)}</div>
            </div>
            <div class="detail-section-card">
                <div class="detail-sec-title">🎭 中文諧音 & 趣味聯想</div>
                <div><strong>諧音：</strong>${escapeHtmlSafe(hm.sound)}</div>
                <div style="margin-top:4px; color: var(--text-muted);">${escapeHtmlSafe(hm.association)}</div>
            </div>
            <div class="detail-section-card">
                <div class="detail-sec-title">🎬 生活情境畫面</div>
                <div>${escapeHtmlSafe(detail.scenario)}</div>
            </div>
            <div class="detail-formula-box">
                ⚡ <strong>最終記憶口訣：</strong>${escapeHtmlSafe(detail.finalFormula)}
            </div>
        `;
    } else if (tab === 'compare') {
        const logicHtml = (detail.logicLinks || []).map(item => `
            <div class="detail-logic-item">
                <span class="detail-logic-label">${escapeHtmlSafe(item.label)}</span>
                <span>${escapeHtmlSafe(item.content)}</span>
            </div>
        `).join('');

        const confHtml = (detail.confusables || []).map(c => `
            <div class="detail-confusable-item">
                <div class="detail-conf-head">
                    <div>
                        <span class="detail-conf-word">${escapeHtmlSafe(c.word)}</span>
                        <span class="detail-conf-ipa">${escapeHtmlSafe(c.ipa)}</span>
                        <span style="margin-left:6px; color:#f8fafc; font-weight:700;">${escapeHtmlSafe(c.meaning)}</span>
                    </div>
                    <button type="button" class="detail-mini-audio" onclick="speakDetailText('${escapeAttrJs(c.word)}', 0.85)" title="聽 ${escapeAttrJs(c.word)} 發音">🔊 聽讀</button>
                </div>
                <div style="color: var(--text-muted); font-size: 0.92em;">${escapeHtmlSafe(c.diff)}</div>
            </div>
        `).join('');

        bodyHtml = `
            <div class="detail-section-card">
                <div class="detail-sec-title">🔗 邏輯綁定延伸（詞族 / 搭配 / 反義）</div>
                <div class="detail-logic-list">${logicHtml}</div>
            </div>
            <div class="detail-section-card">
                <div class="detail-sec-title" style="justify-content: space-between;">
                    <span>⚠️ 易混淆詞雙聲比較</span>
                    <button type="button" class="detail-mini-audio" onclick="speakDetailText('${safeWordAttr}', 0.85)">🔊 先聽本字 ${escapeHtmlSafe(wordObj.word)}</button>
                </div>
                <div class="detail-confusable-list">${confHtml}</div>
            </div>
        `;
    } else {
        const ex = detail.example || {};
        const safeEnAttr = escapeAttrJs(ex.en);
        const verbBox = detail.verbForms
            ? `<div class="detail-verb-box">🔄 動詞三態／原型：${escapeHtmlSafe(detail.verbForms)}</div>`
            : '';

        bodyHtml = `
            <div class="detail-example-box">
                <div class="detail-sec-title" style="color:#6ee7b7;">💬 生活情境例句</div>
                <div class="detail-example-en">${highlightWordInSentence(ex.en, wordObj.word)}</div>
                <div class="detail-example-zh">${escapeHtmlSafe(ex.zh)}</div>
                <div class="detail-example-btns">
                    <button type="button" class="detail-mini-audio" onclick="speakDetailText('${safeEnAttr}', 0.85)">🔊 正常朗讀</button>
                    <button type="button" class="detail-mini-audio" onclick="speakDetailText('${safeEnAttr}', 0.55)">🐢 慢速朗讀</button>
                </div>
            </div>
            <div class="detail-section-card">
                <div class="detail-sec-title">🏷️ 完整詞性與動詞三態</div>
                <div><strong>${escapeHtmlSafe(detail.posDetail)}</strong></div>
                ${verbBox}
            </div>
        `;
    }

    return `
        <div class="word-detail-panel" role="dialog" aria-label="${escapeHtmlSafe(wordObj.word)} 單字深度詳解">
            <div class="detail-modal-head">
                <div class="detail-head-left">
                    <div class="detail-head-emoji">${wordObj.emoji || '📖'}</div>
                    <div>
                        <div class="detail-head-word">${escapeHtmlSafe(wordObj.word)}</div>
                        <div class="detail-head-meta">
                            <span>${escapeHtmlSafe(wordObj.ipa || '')}</span>
                            <span>·</span>
                            <span style="color: var(--primary); font-weight: 800;">${escapeHtmlSafe(wordObj.meaning || '')}</span>
                        </div>
                    </div>
                </div>
                <div class="detail-head-actions">
                    <button type="button" class="detail-mini-audio" onclick="speakDetailText('${safeWordAttr}', 0.85)" title="唸出單字">🔊 整字</button>
                    <button type="button" class="btn-close-modal" id="detail-modal-close">✕</button>
                </div>
            </div>

            <div class="detail-tabs" role="tablist">
                <button type="button" class="detail-tab-btn ${tab === 'memory' ? 'active' : ''}" data-detail-tab="memory">🧬 字源記憶</button>
                <button type="button" class="detail-tab-btn ${tab === 'compare' ? 'active' : ''}" data-detail-tab="compare">🔗 比較延伸</button>
                <button type="button" class="detail-tab-btn ${tab === 'example' ? 'active' : ''}" data-detail-tab="example">💬 例句三態</button>
            </div>

            <div class="detail-tab-body">${bodyHtml}</div>
        </div>
    `;
}

function openWordDetailModal(wordText, initialTab = 'memory', ev = null) {
    if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
    cancelAllSpeech();

    const wordObj = getWordObjByText(wordText) || { word: wordText, meaning: '', ipa: '', emoji: '📖' };
    const detail = getWordDetail(wordObj);
    if (!detail) {
        showToast('ℹ️ 此單字尚未建置深度詳解');
        return;
    }

    let modal = document.getElementById('word-detail-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'word-detail-modal';
        modal.className = 'word-detail-backdrop';
        document.body.appendChild(modal);
    }

    let currentTab = initialTab;
    const renderModal = () => {
        modal.innerHTML = renderWordDetailModalContent(wordObj, detail, currentTab);
        const closeBtn = document.getElementById('detail-modal-close');
        if (closeBtn) {
            closeBtn.onclick = () => {
                cancelAllSpeech();
                modal.style.display = 'none';
            };
        }
        modal.querySelectorAll('[data-detail-tab]').forEach(btn => {
            btn.onclick = () => {
                currentTab = btn.getAttribute('data-detail-tab');
                renderModal();
            };
        });
    };

    modal.onclick = (e) => {
        if (e.target === modal) {
            cancelAllSpeech();
            modal.style.display = 'none';
        }
    };
    renderModal();
    modal.style.display = 'flex';
}

function startStudy() {
    ensureActiveScopeDetailsLoaded();
    studyFromHome = false;
    const activeLvls = getActiveLevels();
    const level = activeLvls[currentLevelIndex] || activeLvls[0];
    if (!level) return;

    const titleEl = document.getElementById('study-screen-title');
    if (titleEl) {
        const isNum = typeof level.level === 'number';
        titleEl.innerHTML = isNum
            ? `Level <span id="study-level-num">${level.level}</span>`
            : `${level.theme} · ${level.level}`;
    }

    const list = document.getElementById('study-list');
    let sortedWords = [...level.words].sort((a, b) => {
        const statsA = getWordStats(a);
        const statsB = getWordStats(b);
        return statsB.incorrect - statsA.incorrect;
    });

    list.innerHTML = sortedWords.map(w => generateStudyCardHTML(w)).join('');
    showScreen('study-screen');
}

function openScopeStudyAll() {
    ensureActiveScopeDetailsLoaded();
    studyFromHome = true;
    const words = getActiveWordsFlat();
    const meta = getScopeMetaInfo();
    const titleEl = document.getElementById('study-screen-title');
    if (titleEl) {
        titleEl.innerHTML = `${meta.mainTitle} · ${meta.subTitle} (${words.length} 詞)`;
    }
    const list = document.getElementById('study-list');
    list.innerHTML = words.map(w => generateStudyCardHTML(w)).join('');
    showScreen('study-screen');
}

function goBackFromStudy() {
    if (studyFromHome) goHome();
    else showLevel(currentLevelIndex);
}

// ================= MISTAKE BANK =================
function findWordByIdGlobal(wordId) {
    const targetId = String(wordId);
    const all = [...getAllSpellingBeeWordsFlat(), ...getAllCourseWordsFlat()];
    return all.find(w => String(w.id) === targetId) || null;
}

function setMistakeBankFilter(mode) {
    mistakeBankFilter = mode === 'all' ? 'all' : 'active';
    openMistakeBank();
}

function resolveMistakeById(wordId, ev) {
    if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
    const wordObj = findWordByIdGlobal(wordId);
    if (!wordObj) return false;

    const k = toProgressKey(wordObj.word);
    const targetMap = isCourseWord(wordObj) ? userCourseProgress : userProgress;
    const entry = targetMap[k];
    if (!entry) return false;

    const err = Number(entry.incorrect) || 0;
    const resolved = Number(entry.resolvedErrCount) || 0;
    if (err <= resolved) return false;

    entry.resolvedErrCount = err;
    saveProgress();

    const activeScreen = (typeof document !== 'undefined' && document.querySelector)
        ? document.querySelector('.screen.active')
        : null;
    if (activeScreen && activeScreen.id === 'mistake-screen') {
        openMistakeBank();
    }
    showToast(`✅ 已將「${wordObj.word}」標記為已克服並移出錯題本！`);
    return true;
}

function openMistakeBank() {
    ensureActiveScopeDetailsLoaded();
    const activeWords = getActiveWordsFlat();
    const activeMistakes = activeWords.filter(w => isActiveMistake(getWordStats(w)));
    const historicalMistakes = activeWords.filter(w => (getWordStats(w).incorrect || 0) > 0);

    const tabActive = typeof document !== 'undefined' ? document.getElementById('btn-mistake-tab-active') : null;
    const tabAll = typeof document !== 'undefined' ? document.getElementById('btn-mistake-tab-all') : null;
    if (tabActive) {
        tabActive.innerText = `🎯 待消滅錯題 (${activeMistakes.length})`;
        tabActive.classList.toggle('active', mistakeBankFilter === 'active');
    }
    if (tabAll) {
        tabAll.innerText = `📜 全部歷史錯題 (${historicalMistakes.length})`;
        tabAll.classList.toggle('active', mistakeBankFilter === 'all');
    }

    const shown = [...(mistakeBankFilter === 'all' ? historicalMistakes : activeMistakes)];
    shown.sort((a, b) => {
        const stA = getWordStats(a);
        const stB = getWordStats(b);
        const activeA = isActiveMistake(stA) ? 1 : 0;
        const activeB = isActiveMistake(stB) ? 1 : 0;
        if (activeB !== activeA) return activeB - activeA;
        const remA = (stA.incorrect || 0) - (stA.resolvedErrCount || 0);
        const remB = (stB.incorrect || 0) - (stB.resolvedErrCount || 0);
        if (remB !== remA) return remB - remA;
        if ((stB.incorrect || 0) !== (stA.incorrect || 0)) return (stB.incorrect || 0) - (stA.incorrect || 0);
        return (a.displayNum || a.id) - (b.displayNum || b.id);
    });

    const list = typeof document !== 'undefined' ? document.getElementById('mistake-list') : null;
    if (list) {
        if (shown.length === 0) {
            const emptyMsg = (mistakeBankFilter === 'active' && historicalMistakes.length > 0)
                ? '🎉 太棒了！待消滅錯題已全部清零！（可切換上方「📜 全部歷史錯題」回顧過去曾錯過的單字）'
                : '太棒了！目前此詞庫範圍沒有錯題紀錄喔！🎉';
            list.innerHTML = `<p style="text-align:center; color: white; font-size: calc(20px * var(--font-scale)); margin-top: 50px;">${emptyMsg}</p>`;
        } else {
            list.innerHTML = shown.map(w => generateStudyCardHTML(w, { showMistakeActions: true })).join('');
        }
    }

    if (typeof document !== 'undefined' && document.getElementById('mistake-screen')) {
        showScreen('mistake-screen');
    }
}

function startMistakeQuiz(mode) {
    const activeWords = getActiveWordsFlat();
    const targetMistakes = activeWords.filter(w => {
        const stats = getWordStats(w);
        return mistakeBankFilter === 'all'
            ? (stats && stats.incorrect > 0)
            : isActiveMistake(stats);
    });

    if (targetMistakes.length === 0) {
        const msg = mistakeBankFilter === 'active'
            ? '目前沒有待消滅的錯題喔！可切換「📜 全部歷史錯題」再複習舊錯題。'
            : '目前此範圍沒有錯題可以測驗喔！';
        if (typeof alert === 'function') alert(msg);
        else showToast(msg);
        return;
    }

    isMistakeQuiz = true;
    isHeatmapQuiz = false;
    quizMode = mode;
    quizWords = targetMistakes.sort(() => Math.random() - 0.5);
    quizCurrentIndex = 0;

    setupQuizUI();
}

// ================= QUIZ MODE =================
function startQuiz(mode) {
    const activeLvls = getActiveLevels();
    const level = activeLvls[currentLevelIndex] || activeLvls[0];
    if (!level) return;

    isMistakeQuiz = false;
    isHeatmapQuiz = false;
    quizMode = mode;
    const subset = sliceQuizWordsByLimit(level.words, selectedQuizLimit);
    quizWords = subset.sort(() => Math.random() - 0.5);
    quizCurrentIndex = 0;
    setupQuizUI();
}

function setupQuizUI() {
    ensureActiveScopeDetailsLoaded();
    applyQuizModeUI();
    updateAnimeVoiceButtonsUI();
    toggleQuizDrawer(false);
    showScreen('quiz-screen');
    loadQuizWord();
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('word-detail-modal');
            if (modal && modal.style.display === 'flex') {
                cancelAllSpeech();
                modal.style.display = 'none';
            }
        }
    });
}

function applyQuizModeUI() {
    const typingArea = document.getElementById('quiz-typing-area');
    const paperArea = document.getElementById('quiz-paper-area');
    const modeBtn = document.getElementById('btn-quiz-mode-toggle');

    if (quizMode === 'typing') {
        if (typingArea) typingArea.style.display = 'flex';
        if (paperArea) paperArea.style.display = 'none';
        if (modeBtn) modeBtn.innerText = '⌨️ 打字模式';
    } else {
        if (typingArea) typingArea.style.display = 'none';
        if (paperArea) paperArea.style.display = 'block';
        if (modeBtn) modeBtn.innerText = '📝 紙筆模式';
    }
}

function toggleQuizMode() {
    quizMode = quizMode === 'paper' ? 'typing' : 'paper';
    applyQuizModeUI();
    if (quizMode === 'typing') {
        const input = document.getElementById('quiz-input');
        if (input) {
            input.value = '';
            input.focus();
        }
    } else {
        const box = document.getElementById('paper-answer-box');
        if (box) box.style.display = 'none';
    }
    showToast(quizMode === 'paper' ? '📝 已切換為：紙筆測驗模式' : '⌨️ 已切換為：打字測驗模式');
}

function toggleAnimeVoice() {
    animeVoiceEnabled = !animeVoiceEnabled;
    localStorage.setItem(ANIME_VOICE_KEY, JSON.stringify(animeVoiceEnabled));
    if (!animeVoiceEnabled && window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
    updateAnimeVoiceButtonsUI();
    showToast(animeVoiceEnabled ? '🔊 已開啟動漫台詞朗讀' : '🔇 已關閉動漫台詞朗讀 (預設靜音)');
}

function updateAnimeVoiceButtonsUI() {
    ['btn-quiz-anime-voice', 'btn-feedback-anime-voice'].forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.classList.toggle('on', animeVoiceEnabled);
        btn.classList.toggle('off', !animeVoiceEnabled);
        btn.innerText = animeVoiceEnabled ? '🔊 朗讀台詞' : '🔇 台詞靜音';
    });
}

function toggleQuizDrawer(forceState) {
    quizDrawerOpen = typeof forceState === 'boolean' ? forceState : !quizDrawerOpen;
    const panel = document.getElementById('quiz-drawer-panel');
    const trigger = document.getElementById('btn-quiz-drawer-toggle');
    const caret = document.getElementById('quiz-drawer-caret');

    if (panel) panel.style.display = quizDrawerOpen ? 'block' : 'none';
    if (trigger) trigger.classList.toggle('open', quizDrawerOpen);
    if (caret) caret.innerText = quizDrawerOpen ? '▴' : '▾';

    if (quizDrawerOpen) {
        renderQuizDrawerGrid();
    }
}

function renderQuizDrawerGrid() {
    const grid = document.getElementById('quiz-drawer-grid');
    if (!grid || !quizWords.length) return;

    grid.classList.toggle('show-word-mode', peekWordsEnabled);
    grid.innerHTML = quizWords.map((w, i) => {
        const st = getWordStats(w);
        const okCnt = st.correct || 0;
        const errCnt = st.incorrect || 0;
        const netErr = errCnt - okCnt;
        const activeErr = isActiveMistake(st);
        const heatCls = getWordHeatClass(okCnt, errCnt, activeErr);
        const curCls = i === quizCurrentIndex ? 'current' : '';
        const numDisplay = w.displayNum || (i + 1);

        return `
            <button type="button" class="drawer-q-btn ${heatCls} ${curCls}" onclick="jumpToQuizWord(${i})" title="#${numDisplay} ${w.word} (${w.meaning})｜答對 ${okCnt} 次 · 答錯 ${errCnt} 次 (錯−對 = ${netErr})${activeErr ? '｜🔥 待消滅錯題' : ''}">
                ${okCnt > 0 ? `<span class="q-badge-ok">${okCnt}</span>` : ''}
                ${errCnt > 0 ? `<span class="q-badge-bad">${errCnt}</span>` : ''}
                <span class="q-num-center">${numDisplay}</span>
                <span class="q-word-peek">
                    <span class="peek-en">${w.word}</span>
                    <span class="peek-zh">${w.meaning}</span>
                </span>
            </button>
        `;
    }).join('');
}

function updateQuizNavStatus() {
    const curWord = quizWords[quizCurrentIndex];
    const counterEl = document.getElementById('quiz-counter');
    if (counterEl) {
        counterEl.innerText = `${quizCurrentIndex + 1} / ${quizWords.length}`;
    }

    const wordTagEl = document.getElementById('quiz-word-id-badge');
    if (wordTagEl && curWord) {
        const st = getWordStats(curWord);
        const numDisplay = curWord.displayNum || curWord.id;
        wordTagEl.innerText = `單字題號 #${numDisplay}  (✔️${st.correct} · ❌${st.incorrect})`;
    }

    const prevBtn = document.getElementById('btn-quiz-prev');
    const nextBtn = document.getElementById('btn-quiz-next');
    if (prevBtn) prevBtn.disabled = quizCurrentIndex <= 0;
    if (nextBtn) nextBtn.disabled = quizCurrentIndex >= quizWords.length - 1;
}

function prevQuizWord() {
    if (quizCurrentIndex > 0) {
        quizCurrentIndex--;
        loadQuizWord();
    }
}

function nextQuizWord() {
    if (quizCurrentIndex < quizWords.length - 1) {
        quizCurrentIndex++;
        loadQuizWord();
    }
}

function jumpToQuizWord(idx) {
    if (idx < 0 || idx >= quizWords.length) return;
    quizCurrentIndex = idx;
    loadQuizWord();
}

function loadQuizWord() {
    quizQuestionStartTime = Date.now();
    updateQuizNavStatus();
    renderQuizDrawerGrid();

    const curWord = quizWords[quizCurrentIndex];
    const hintEl = document.getElementById('quiz-phrase-hint');
    if (hintEl && curWord) {
        const hints = [];
        if (curWord.word.includes(' ')) {
            hints.push(`🧩 片語：共 ${curWord.word.trim().split(/\s+/).length} 個字`);
        }
        if (curWord.pos) {
            hints.push(`🏷️ 詞性：${curWord.pos === 'v.' ? '動詞 (v.)' : curWord.pos}`);
        }
        if (/[A-Z]/.test(curWord.word)) {
            hints.push('🅰️ 專有名詞（注意大寫）');
        }
        if (hints.length > 0) {
            hintEl.innerText = hints.join(' · ');
            hintEl.style.display = 'inline-block';
        } else {
            hintEl.style.display = 'none';
        }
    }
    
    if (quizMode === 'typing') {
        const input = document.getElementById('quiz-input');
        input.value = '';
        input.focus();
    } else {
        document.getElementById('paper-answer-box').style.display = 'none';
    }
    
    setTimeout(() => { playQuizAudio(); }, 300);
}

function playQuizAudio() { speakWord(quizWords[quizCurrentIndex].word); }
function handleQuizKey(e) { if (e.key === 'Enter') checkQuizTyping(); }

function recordAnswer(wordObj, isCorrect, userInput = '') {
    const k = toProgressKey(wordObj.word);
    const targetMap = isCourseWord(wordObj) ? userCourseProgress : userProgress;
    if (!targetMap[k]) targetMap[k] = { correct: 0, incorrect: 0, resolvedErrCount: 0 };
    if (typeof targetMap[k].resolvedErrCount !== 'number') {
        targetMap[k].resolvedErrCount = Number(targetMap[k].resolvedErrCount) || 0;
    }
    let justResolved = false;
    if (isCorrect) {
        targetMap[k].correct++;
        if (targetMap[k].incorrect > targetMap[k].resolvedErrCount) {
            targetMap[k].resolvedErrCount = targetMap[k].incorrect;
            justResolved = true;
        }
    } else {
        targetMap[k].incorrect++;
    }
    const durationSec = Math.max(1, Math.round((Date.now() - quizQuestionStartTime) / 1000));
    saveProgress();
    updateQuizNavStatus();
    pushSlimLogToCloud(wordObj, isCorrect, quizMode, userInput, durationSec);
    if (justResolved) {
        showToast(`🎉 消滅錯題！「${wordObj.word}」已移出待消滅錯題本！`);
    }
    return { justResolved };
}

function normalizeTypingAnswer(str) {
    return String(str || '')
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/\.\s*/g, '. ')
        .trim()
        .toLowerCase();
}

function checkQuizTyping() {
    const input = document.getElementById('quiz-input');
    const rawText = input.value.trim();
    const userNorm = normalizeTypingAnswer(rawText);
    const currentWordObj = quizWords[quizCurrentIndex];
    const targetNorm = normalizeTypingAnswer(currentWordObj.word);
    
    if (userNorm === '') return;

    if (userNorm === targetNorm) {
        const hasUpper = /[A-Z]/.test(currentWordObj.word);
        const exactCaseInput = rawText.replace(/\s+/g, ' ').replace(/\.\s*/g, '. ').trim();
        const caseMismatch = hasUpper && (exactCaseInput !== currentWordObj.word);
        recordAnswer(currentWordObj, true, rawText);
        showFeedback(true, currentWordObj.word, { caseMismatch });
    } else {
        recordAnswer(currentWordObj, false, rawText);
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 500);
        showFeedback(false, currentWordObj.word);
    }
}

// Paper Mode Logic
function showPaperAnswer() {
    const correctWordObj = quizWords[quizCurrentIndex];
    document.getElementById('paper-study-card-container').innerHTML = generateStudyCardHTML(correctWordObj);
    document.getElementById('paper-answer-box').style.display = 'block';
}

function submitPaperQuiz(isCorrect) {
    const currentWordObj = quizWords[quizCurrentIndex];
    const correctWord = currentWordObj.word;
    recordAnswer(currentWordObj, isCorrect, isCorrect ? '紙筆寫對' : '紙筆寫錯');
    showFeedback(isCorrect, correctWord);
}

// ================= 4. 回饋系統與 Spelling Bee 逐字拼讀語音 (單字 ➔ a-p-p-l-e ➔ 單字) =================
let spellingPlayId = 0;
let spellingTimer = null;

function cancelAllSpeech() {
    stopBlending();
    spellingPlayId++;
    if (spellingTimer) {
        clearTimeout(spellingTimer);
        spellingTimer = null;
    }
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
    clearSpellingHighlights();
}

function clearSpellingHighlights() {
    document.querySelectorAll('.spell-letter-box').forEach(el => {
        el.classList.remove('active-letter', 'active-word');
    });
}

function setAllLettersWordHighlight(on) {
    document.querySelectorAll('.spell-letter-box').forEach(el => {
        el.classList.remove('active-letter');
        el.classList.toggle('active-word', on);
    });
}

function setSingleLetterHighlight(index) {
    document.querySelectorAll('.spell-letter-box').forEach((el, idx) => {
        el.classList.remove('active-word');
        el.classList.toggle('active-letter', idx === index);
    });
}

function getWordLengthTier(wordText) {
    const chars = String(wordText || '').trim().split('');
    const len = chars.length;
    if (len <= 4) return 'letter-len-short';
    if (len <= 6) return 'letter-len-medium';
    return 'letter-len-long';
}

function renderFeedbackLetterRow(wordText, targetElement = null) {
    const row = targetElement || (typeof document !== 'undefined' ? document.getElementById('feedback-letters-row') : null);
    const raw = String(wordText || '').trim();
    const lenClass = getWordLengthTier(raw);
    const isPhrase = raw.includes(' ');

    if (row && row.classList && typeof row.classList.remove === 'function') {
        row.classList.remove('letter-len-short', 'letter-len-medium', 'letter-len-long', 'is-phrase');
        row.classList.add(lenClass);
        if (isPhrase) row.classList.add('is-phrase');
    }

    let html = '';
    if (isPhrase) {
        let seqIdx = 0;
        const wordGroups = raw.split(/\s+/);
        html = wordGroups.map(grp => {
            const grpChars = grp.split('');
            const inner = grpChars.map((ch, cIdx) => {
                const isUpper = /[A-Z]/.test(ch);
                const disp = isUpper ? ch : ch.toLowerCase();
                const cls = `spell-letter-box ${lenClass}${isUpper ? ' preserve-case' : ''}`;
                const box = `<span class="${cls}" id="spell-letter-${seqIdx++}">${disp}</span>`;
                const dash = cIdx < grpChars.length - 1 ? `<span class="spell-dash">-</span>` : '';
                return box + dash;
            }).join('');
            return `<span class="spell-word-group">${inner}</span>`;
        }).join('');
    } else {
        const chars = raw.split('');
        html = chars.map((ch, idx) => {
            const isUpper = /[A-Z]/.test(ch);
            const disp = isUpper ? ch : ch.toLowerCase();
            const cls = `spell-letter-box ${lenClass}${isUpper ? ' preserve-case' : ''}`;
            const dash = idx < chars.length - 1 ? `<span class="spell-dash">-</span>` : '';
            return `<span class="${cls}" id="spell-letter-${idx}">${disp}</span>${dash}`;
        }).join('');
    }

    if (row) {
        row.innerHTML = html;
    }
    return { lenClass, html };
}

function getLetterUtteranceText(ch) {
    const lower = String(ch).toLowerCase();
    // 避免單字母 'a' 被英文語音引擎當作不定冠詞唸成 /ə/，使用 'A.' 強制唸字母名 /eɪ/
    if (lower === 'a') return 'A.';
    if (lower === '.') return 'dot';
    return lower;
}

function speakSpellingSequence(wordText, onComplete = null) {
    if (!window.speechSynthesis) {
        if (onComplete) onComplete();
        return;
    }
    cancelAllSpeech();
    const myId = ++spellingPlayId;
    const raw = String(wordText || '').trim();
    const chars = raw.split('');
    let boxCursor = 0;

    // 步驟 1：先完整唸出單字或片語
    setAllLettersWordHighlight(true);
    const uFirst = new SpeechSynthesisUtterance(raw);
    uFirst.lang = 'en-US';
    uFirst.rate = 0.85;

    uFirst.onend = () => {
        if (myId !== spellingPlayId) return;
        clearSpellingHighlights();
        spellingTimer = setTimeout(() => {
            speakLetterStep(0);
        }, 260);
    };
    uFirst.onerror = () => {
        if (myId !== spellingPlayId) return;
        clearSpellingHighlights();
    };

    // 步驟 2：逐一唸出每個字母，空白處換氣不唸
    function speakLetterStep(idx) {
        if (myId !== spellingPlayId) return;
        if (idx >= chars.length) {
            // 步驟 3：停頓後再完整唸一次單字或片語
            clearSpellingHighlights();
            spellingTimer = setTimeout(() => {
                if (myId !== spellingPlayId) return;
                setAllLettersWordHighlight(true);
                const uLast = new SpeechSynthesisUtterance(raw);
                uLast.lang = 'en-US';
                uLast.rate = 0.85;
                uLast.onend = () => {
                    if (myId !== spellingPlayId) return;
                    clearSpellingHighlights();
                    if (onComplete) {
                        spellingTimer = setTimeout(() => {
                            if (myId === spellingPlayId) onComplete();
                        }, 250);
                    }
                };
                uLast.onerror = () => {
                    clearSpellingHighlights();
                };
                window.speechSynthesis.speak(uLast);
            }, 280);
            return;
        }

        if (/\s/.test(chars[idx])) {
            clearSpellingHighlights();
            spellingTimer = setTimeout(() => {
                speakLetterStep(idx + 1);
            }, 240);
            return;
        }

        setSingleLetterHighlight(boxCursor);
        boxCursor++;
        const uChar = new SpeechSynthesisUtterance(getLetterUtteranceText(chars[idx]));
        uChar.lang = 'en-US';
        uChar.rate = 0.9;
        uChar.onend = () => {
            if (myId !== spellingPlayId) return;
            spellingTimer = setTimeout(() => {
                speakLetterStep(idx + 1);
            }, 130);
        };
        uChar.onerror = () => {
            if (myId !== spellingPlayId) return;
            speakLetterStep(idx + 1);
        };
        window.speechSynthesis.speak(uChar);
    }

    window.speechSynthesis.speak(uFirst);
}

function replayCurrentSpelling() {
    const curWordObj = quizWords[quizCurrentIndex];
    if (!curWordObj) return;
    speakSpellingSequence(curWordObj.word, null);
}

// Feedback System (無論答對或答錯皆顯示單字卡，按下一題才前進)
function showFeedback(isCorrect, correctWord, opts = {}) {
    const overlay = document.getElementById('feedback-overlay');
    const card = document.getElementById('feedback-card');
    const correctWordObj = quizWords[quizCurrentIndex];
    
    overlay.classList.add('active');
    card.className = `feedback-card ${isCorrect ? 'correct' : 'incorrect'}`;
    
    if (isCorrect) triggerConfetti();
    
    const pool = isCorrect ? feedbacks.correct : feedbacks.incorrect;
    const fb = pool[Math.floor(Math.random() * pool.length)];
    
    document.getElementById('feedback-icon').innerText = fb.img;
    document.getElementById('feedback-title').innerText = isCorrect ? '🎉 答對了！' : '❌ 答錯了，跟著唸一次！';
    document.getElementById('feedback-title').style.color = isCorrect ? 'var(--success)' : 'var(--danger)';
    
    document.getElementById('feedback-text').innerText = fb.text;
    document.getElementById('feedback-char').innerText = `— ${fb.char} (${fb.anime})`;
    updateAnimeVoiceButtonsUI();

    const capNoteEl = document.getElementById('feedback-cap-note');
    if (capNoteEl) {
        if (isCorrect && opts && opts.caseMismatch && correctWordObj) {
            capNoteEl.innerHTML = `🅰️ 拼對了！專有名詞記得大寫喔：<strong>${correctWordObj.word}</strong>`;
            capNoteEl.style.display = 'block';
        } else {
            capNoteEl.style.display = 'none';
        }
    }

    // 渲染逐字母拼讀列與完整單字記憶卡（答對與答錯一律顯示）
    if (correctWordObj) {
        renderFeedbackLetterRow(correctWordObj.word);
        const hintBox = document.getElementById('correct-word-hint');
        if (hintBox) hintBox.style.display = 'block';
        document.getElementById('feedback-study-card-container').innerHTML = generateStudyCardHTML(correctWordObj);
    }

    // 語音邏輯：
    // 1. 答錯時：必定執行「完整單字 ➔ a-p-p-l-e 逐字母拼讀 ➔ 完整單字」，若開啟台詞朗讀則於拼讀後唸台詞
    // 2. 答對時：若關閉台詞朗讀，自動唸一次英文單字加深印象；若開啟台詞朗讀，先唸英文單字再唸動漫台詞
    if (!isCorrect && correctWordObj) {
        speakSpellingSequence(correctWordObj.word, () => {
            if (animeVoiceEnabled) {
                speakAnimeQuote(fb.text);
            }
        });
    } else if (correctWordObj) {
        cancelAllSpeech();
        const myId = ++spellingPlayId;
        setAllLettersWordHighlight(true);
        const uWord = new SpeechSynthesisUtterance(correctWordObj.word);
        uWord.lang = 'en-US';
        uWord.rate = 0.85;
        uWord.onend = () => {
            if (myId !== spellingPlayId) return;
            clearSpellingHighlights();
            if (animeVoiceEnabled) {
                spellingTimer = setTimeout(() => {
                    if (myId === spellingPlayId && animeVoiceEnabled) speakAnimeQuote(fb.text);
                }, 220);
            }
        };
        uWord.onerror = () => clearSpellingHighlights();
        if (window.speechSynthesis) window.speechSynthesis.speak(uWord);
    }

    setTimeout(() => document.getElementById('feedback-next-btn').focus(), 100);
}

function nextQuiz() {
    cancelAllSpeech();
    document.getElementById('feedback-overlay').classList.remove('active');
    quizCurrentIndex++;
    
    if (quizCurrentIndex < quizWords.length) {
        loadQuizWord();
    } else {
        setTimeout(() => {
            alert(`恭喜！你完成了測驗！`);
            if (isMistakeQuiz) {
                openMistakeBank();
            } else if (isHeatmapQuiz) {
                goHome();
            } else {
                showLevel(currentLevelIndex);
            }
        }, 300);
    }
}

function abortQuiz() {
    cancelAllSpeech();
    if (isMistakeQuiz) openMistakeBank();
    else if (isHeatmapQuiz) goHome();
    else showLevel(currentLevelIndex);
}

// ================= UTILS =================
function speakWord(text, onEnded = null, isBlendingStep = false) {
    if (!isBlendingStep) {
        stopBlending();
    }
    stopCurrentChunkAudio();
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
    if (!window.speechSynthesis) {
        if (typeof onEnded === 'function') onEnded();
        return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = (typeof storySpeedMode !== 'undefined' && storySpeedMode === 'normal') ? 0.85 : 0.5;
    let fired = false;
    const finish = () => {
        if (!fired) {
            fired = true;
            if (typeof onEnded === 'function') onEnded();
        }
    };
    u.onend = finish;
    u.onerror = finish;
    const timeoutMs = Math.max(2500, Math.min(8000, String(text || '').length * 220 * (storySpeedMode === 'slow' ? 1.8 : 1)));
    setTimeout(finish, timeoutMs);
    window.speechSynthesis.speak(u);
}

function speakAnimeQuote(text) {
    if (!window.speechSynthesis || !animeVoiceEnabled) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-TW';
    u.rate = 1.1;
    u.pitch = 1.2;
    window.speechSynthesis.speak(u);
}

function triggerConfetti() {
    if (typeof confetti === 'function') {
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#38bdf8', '#facc15', '#22c55e', '#f43f5e'] });
    }
}

if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = () => { window.speechSynthesis.getVoices(); };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof document.getElementById === 'function' && document.getElementById('level-grid')) {
    init();
}


// Node.js module exports for automated testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getChunkAudioKey,
        playChunkAudio,
        soundItOutBlending,
        stopBlending,
        generateStudyCardHTML,
        renderFeedbackLetterRow,
        getWordLengthTier,
        cancelAllSpeech,
        speakWord,
        onChunkChipClick,
        onBlendButtonClick,
        getWordObjByText,
        toProgressKey,
        normalizeTypingAnswer,
        getActiveLevels,
        getActiveWordsFlat,
        getAllCourseWordsFlat,
        getAllSpellingBeeWordsFlat,
        getQuizLimitOptions,
        sliceQuizWordsByLimit,
        getWordDetail,
        renderWordDetailModalContent,
        highlightWordInSentence,
        isActiveMistake,
        getWordHeatClass,
        getWordStats,
        normalizeProgressMap,
        mergeProgressMaps,
        mergeCountsIntoRemoteProgress,
        buildPayloadFromList,
        buildCloudPayload,
        buildCourseCloudPayload,
        isPayloadEmpty,
        pushToCloud,
        syncFromCloud,
        syncBeforePush,
        recordAnswer,
        resolveMistakeById,
        setMistakeBankFilter,
        setHasSyncedOnceForTest: (uid, val) => {
            hasSyncedOnceMap[uid || currentUser] = Boolean(val);
        },
        getHasSyncedOnceForTest: (uid) => Boolean(hasSyncedOnceMap[uid || currentUser]),
        setProgressForTest: (sbProg, courseProg, uid = currentUser) => {
            saveUserProgress(sbProg || {}, uid);
            saveUserCourseProgress(courseProg || {}, uid);
        },
        getProgressForTest: () => ({ sb: userProgress, courses: userCourseProgress }),
        setCloudDbUrlForTest: (url) => {
            cloudDbUrl = url;
            if (cloudTimer) {
                clearTimeout(cloudTimer);
                cloudTimer = null;
            }
        },
        setActiveScopeForTest: (scope, customIds) => {
            activeScope = scope || 'spelling_bee';
            if (Array.isArray(customIds)) customUnitIds = customIds;
            wordsCacheMap = null;
        },
        CHUNK_TYPE_LABELS
    };
}
