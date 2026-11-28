const fs = require('fs');
const path = require('path');

const projectDir = __dirname;
const parentAgentsPath = path.resolve(projectDir, '..', 'AGENTS.md');
const localAgentsPath = path.join(projectDir, 'AGENTS.md');

let errors = [];

function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

// 1. Check both AGENTS.md files
for (const p of [localAgentsPath, parentAgentsPath]) {
  assert(fs.existsSync(p), `Missing AGENTS.md: ${p}`);
  if (fs.existsSync(p)) {
    const content = fs.readFileSync(p, 'utf8');
    assert(content.includes('⚡ 0. 當下狀態快照 (TL;DR Current Snapshot)'), `${path.basename(p)} (${p}) missing Tier 0 spec`);
    assert(content.includes('🧭 一、錨點索引大綱 (Indexed Outline'), `${path.basename(p)} (${p}) missing Tier 1 spec`);
    assert(content.includes('📖 二、單一真實來源細節 (Single-Source Detailed Specifications)'), `${path.basename(p)} (${p}) missing Tier 2 spec`);
  }
}

// 2. Check all 4 .log files
const logSpecs = [
  {
    file: 'goals_and_roadmap.log',
    requiredAnchors: ['#GOAL-1', '#GOAL-2', '#GOAL-3', '#GOAL-4', '#GOAL-5', '#GOAL-6', '#GOAL-7'],
    mustIncludeStrings: ['Phase A', 'Phase B', 'Phase C', 'Phase D', '155%', '980px']
  },
  {
    file: 'web_architecture_and_design.log',
    requiredAnchors: ['#ARCH-1', '#WHY-2.1', '#WHY-2.2', '#WHY-2.3', '#WHY-2.4', '#WHY-2.5', '#WHY-2.6', '#SPEC-3'],
    mustIncludeStrings: ['SpeechSynthesisUtterance', 'math-review-6', 'migrateLegacyDataToRex', 'show-word-mode']
  },
  {
    file: 'source_manifest.log',
    requiredAnchors: ['#MAN-1', '#MAN-2', '#MAN-3', '#MAN-4', '#MAN-5'],
    mustIncludeStrings: ['applesauce', 'greenhouse', 'instrument', '186']
  },
  {
    file: 'memory.log',
    requiredAnchors: [
      '#MEM-1', '#MEM-2', '#MEM-3', '#MEM-4', '#MEM-5', '#MEM-6',
      '#MEM-7', '#MEM-8', '#MEM-9', '#MEM-10', '#MEM-11', '#MEM-12'
    ],
    mustIncludeStrings: ['a47e4ec', '1967046', 'verify_phase_a.js', 'verify_phase_b.js', 'verify_phase_c.js', 'verify_phase_d.js']
  }
];

for (const spec of logSpecs) {
  const filePath = path.join(projectDir, spec.file);
  assert(fs.existsSync(filePath), `Missing log file: ${spec.file}`);
  if (!fs.existsSync(filePath)) continue;

  const content = fs.readFileSync(filePath, 'utf8');
  assert(content.includes('⚡ 0. 當下狀態快照'), `${spec.file}: Missing '⚡ 0. 當下狀態快照' section`);
  assert(content.includes('🧭 一、錨點索引大綱'), `${spec.file}: Missing '🧭 一、錨點索引大綱' section`);
  assert(content.includes('📖 二、單一真實來源細節'), `${spec.file}: Missing '📖 二、單一真實來源細節' section`);

  const tier1Idx = content.indexOf('🧭 一、錨點索引大綱');
  const tier2Idx = content.indexOf('📖 二、單一真實來源細節');
  assert(tier1Idx > 0 && tier2Idx > tier1Idx, `${spec.file}: Section order invalid`);

  const tier1Text = content.slice(tier1Idx, tier2Idx);
  const tier2Text = content.slice(tier2Idx);

  for (const anchor of spec.requiredAnchors) {
    assert(tier1Text.includes(`[${anchor}]`), `${spec.file}: Tier 1 outline missing anchor [${anchor}]`);
    assert(tier2Text.includes(`[${anchor}]`), `${spec.file}: Tier 2 details missing anchor [${anchor}]`);
  }

  for (const str of spec.mustIncludeStrings) {
    assert(content.includes(str), `${spec.file}: Missing preserved detail string '${str}'`);
  }

  // Extra check for source_manifest.log: ensure all 100 words (#001/#01 or 1~100) are preserved
  if (spec.file === 'source_manifest.log') {
    for (let i = 1; i <= 100; i++) {
      const padded2 = String(i).padStart(2, '0');
      const padded3 = String(i).padStart(3, '0');
      const hasNum = content.includes(`#${padded2}`) || content.includes(`#${padded3}`) || content.includes(`| ${i} `) || content.includes(`| ${padded2} `) || content.includes(`${i}. `);
      assert(hasNum, `source_manifest.log missing word #${i}`);
    }
  }
}

if (errors.length > 0) {
  console.error('❌ Verification FAILED:');
  errors.forEach(e => console.error('  -', e));
  process.exit(1);
} else {
  console.log('✅ ALL 4 LOG FILES & 2 AGENTS.MD FILES PASSED 100% PROGRESSIVE DISCLOSURE VERIFICATION!');
  process.exit(0);
}
