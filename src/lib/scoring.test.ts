import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '@/data/questions';
import { ROLE_ORDER } from '@/data/roles';
import { pickWinner, score, tally, type ScoreMap } from './scoring';

const empty = (): ScoreMap => Object.fromEntries(ROLE_ORDER.map((code) => [code, 0])) as ScoreMap;

describe('守护神兽计分规则', () => {
  it('每题均为三选一，且主属性加 2、次属性加 1', () => {
    expect(QUESTIONS).toHaveLength(12);
    for (const question of QUESTIONS) {
      expect(question.options).toHaveLength(3);
      for (const option of question.options) expect(option.weights.map((weight) => weight.score)).toEqual([2, 1]);
    }
  });

  it('九类属性主选与次选均各出现四次', () => {
    const primary = empty(); const secondary = empty();
    for (const question of QUESTIONS) for (const option of question.options) {
      primary[option.weights[0].code] += 1; secondary[option.weights[1].code] += 1;
    }
    for (const code of ROLE_ORDER) { expect(primary[code]).toBe(4); expect(secondary[code]).toBe(4); }
  });

  it('全选第一项总分为 36，并返回招财兽', () => {
    const answers = Array(12).fill(0);
    const scores = tally(answers);
    expect(Object.values(scores).reduce((sum, value) => sum + value, 0)).toBe(36);
    expect(scores).toEqual({ wealth: 7, rest: 3, fate: 2, wisdom: 4, courage: 3, action: 5, ease: 4, luck: 3, peace: 5 });
    expect(score(answers).code).toBe('wealth');
  });

  it('并列时从最后一题向前逐题比较主属性', () => {
    const scores = { ...empty(), wealth: 6, rest: 6 };
    const answers = Array(12).fill(0);
    answers[10] = 1;
    answers[8] = 2;
    expect(pickWinner(scores, answers)).toBe('rest');
  });

  it('拒绝缺题或非法选项', () => {
    expect(() => score([0, 1])).toThrow();
    expect(() => score(Array(12).fill(9))).toThrow();
  });
});
