import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  APPEAL_REASONS,
  BOX1_CHAR_WARN,
  VARIANT_COUNT,
  emptyFacts,
  findHighRiskKeywords,
  generateAppeal,
  nextVariant,
  outputInventsLocation,
  runSelfCheck,
  type AppealFacts,
  type AppealReason,
} from './appeal-generator.ts';

function baseFacts(reason: AppealReason): AppealFacts {
  return {
    ...emptyFacts(),
    reason,
    noticeText: 'Your account has been disabled after review.',
    suspensionDate: '2026-12-01',
    useCases: [
      'drafting internal design notes',
      'reviewing pull request summaries',
      'preparing weekly status outlines',
    ],
    surfaces: ['web', 'desktop'],
    plan: 'pro',
    usageDuration: 'eight months',
    lastNormalAction: 'editing a project outline in the web app',
    personalUseOnly: true,
    kycDate: reason === 'kyc' ? '2026-11-20' : '',
    billingNote: 'Pro subscription billed to my own card',
    locationClarification: '',
    wasTraveling: false,
    travelNote: '',
  };
}

describe('appeal generator branches', () => {
  for (const reason of APPEAL_REASONS) {
    it(`generates English copy for ${reason}`, () => {
      const facts = baseFacts(reason);
      const output = generateAppeal(facts, 0);
      assert.ok(output.box1.length > 40, 'box 1 should contain use-case copy');
      assert.ok(output.box2.length > 40, 'box 2 should contain review copy');
      assert.match(output.box1, /drafting internal design notes/);
      assert.match(output.box1, /Pro/);
      assert.doesNotMatch(output.box1, /through .*, the Pro plan/);
      assert.doesNotMatch(output.box1, /and for about eight months/);
      assert.match(output.box2, /2026-12-01/);
      assert.doesNotMatch(output.box1 + output.box2, /\bTODO\b/);
      assert.doesNotMatch(output.box1 + output.box2, /\[Your-/);
    });
  }
});

describe('unsupported-region guardrail', () => {
  it('never fabricates a location when the user left location fields blank', () => {
    const facts = baseFacts('unsupported_region');
    for (let v = 0; v < VARIANT_COUNT; v += 1) {
      const output = generateAppeal(facts, v);
      const text = `${output.box1}\n${output.box2}`;
      assert.equal(outputInventsLocation(facts, output), false);
      assert.doesNotMatch(text, /\bI live in\b/i);
      assert.doesNotMatch(text, /\bUnited States\b/);
      assert.doesNotMatch(text, /\bSingapore\b/);
      assert.doesNotMatch(text, /\bI am located in\b/i);
      assert.doesNotMatch(text, /\bVPN\b/i);
      assert.doesNotMatch(text, /\bproxy\b/i);
    }
  });

  it('includes location text only when the user typed it', () => {
    const facts = {
      ...baseFacts('unsupported_region'),
      locationClarification: 'I was physically in Japan on a documented work trip',
    };
    const output = generateAppeal(facts, 1);
    assert.match(output.box2, /physically in Japan on a documented work trip/);
    assert.equal(outputInventsLocation(facts, output), false);
  });

  it('does not invent travel details when the travel box is empty', () => {
    const facts = { ...baseFacts('unsupported_region'), wasTraveling: true, travelNote: '' };
    const output = generateAppeal(facts, 2);
    assert.doesNotMatch(output.box2, /Travel note:/);
    assert.doesNotMatch(output.box2, /I was traveling/);
  });
});

describe('phrasing variants', () => {
  it('produces distinct outputs across 3-5 variants', () => {
    assert.ok(VARIANT_COUNT >= 3 && VARIANT_COUNT <= 5);
    const facts = baseFacts('unusual_activity');
    const seen = new Set<string>();
    for (let v = 0; v < VARIANT_COUNT; v += 1) {
      const output = generateAppeal(facts, v);
      const key = `${output.box1}\n---\n${output.box2}`;
      assert.equal(seen.has(key), false, `variant ${v} duplicated another variant`);
      seen.add(key);
    }
    assert.equal(seen.size, VARIANT_COUNT);
    assert.equal(nextVariant(VARIANT_COUNT - 1), 0);
  });
});

describe('self-check', () => {
  it('flags unreplaced placeholders', () => {
    const facts = {
      ...baseFacts('unsure'),
      lastNormalAction: 'working on [project name]',
    };
    const output = generateAppeal(facts, 0);
    const result = runSelfCheck(facts, output);
    assert.ok(result.issues.some((issue) => issue.id === 'placeholder'));
  });

  it('flags missing key facts', () => {
    const facts = {
      ...emptyFacts(),
      reason: 'unsure' as const,
      useCases: ['only one real use case', '', ''],
    };
    const output = generateAppeal(facts, 0);
    const result = runSelfCheck(facts, output);
    const ids = result.issues.map((issue) => issue.id);
    assert.ok(ids.includes('use-cases'));
    assert.ok(ids.includes('date'));
    assert.ok(ids.includes('last-action'));
  });

  it('detects English and Chinese high-risk keywords', () => {
    assert.deepEqual(findHighRiskKeywords('I used a VPN and a proxy node'), ['VPN', 'proxy']);
    assert.ok(findHighRiskKeywords('换了节点和梯子').includes('节点'));
    assert.ok(findHighRiskKeywords('换了节点和梯子').includes('梯子'));
    assert.ok(findHighRiskKeywords('opened another account').includes('another account'));
    assert.ok(findHighRiskKeywords('准备开小号和多号').includes('小号'));
    assert.ok(findHighRiskKeywords('account sharing and 合租拼车').includes('sharing'));
    assert.ok(findHighRiskKeywords('account sharing and 合租拼车').includes('合租'));
    assert.ok(findHighRiskKeywords('account sharing and 合租拼车').includes('拼车'));

    const facts = {
      ...baseFacts('unusual_activity'),
      billingNote: 'paid with a shared card, 合租',
    };
    const output = generateAppeal(facts, 0);
    const result = runSelfCheck(facts, output);
    assert.ok(result.keywords.includes('shared'));
    assert.ok(result.keywords.includes('合租'));
    assert.ok(result.issues.some((issue) => issue.id === 'keywords'));
  });

  it('warns when a box is overly long', () => {
    const long = 'word '.repeat(BOX1_CHAR_WARN);
    const facts = {
      ...baseFacts('usage_policy'),
      useCases: [long, 'reviewing notes', ''],
    };
    const output = generateAppeal(facts, 0);
    const result = runSelfCheck(facts, output);
    assert.equal(result.box1.overLimit, true);
    assert.ok(result.issues.some((issue) => issue.id === 'length'));
  });

  it('passes a complete factual appeal with no high-risk keywords', () => {
    const facts = baseFacts('kyc');
    const output = generateAppeal(facts, 3);
    const result = runSelfCheck(facts, output);
    const errors = result.issues.filter((issue) => issue.severity === 'error');
    assert.deepEqual(errors, []);
    assert.equal(result.keywords.length, 0);
    assert.equal(result.box1.overLimit, false);
    assert.equal(result.box2.overLimit, false);
  });
});
