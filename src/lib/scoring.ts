import { QUESTIONS } from '@/data/questions';
import { ROLE_ORDER, type RoleCode } from '@/data/roles';

export type ScoreMap = Record<RoleCode, number>;
export interface QuizResult { code: RoleCode; scores: ScoreMap; answers: number[]; finishedAt: string }

function emptyScores(): ScoreMap {
  return ROLE_ORDER.reduce((acc, code) => ({ ...acc, [code]: 0 }), {} as ScoreMap);
}

export function tally(answers: number[]): ScoreMap {
  const scores = emptyScores();
  answers.forEach((choice, index) => {
    const option = QUESTIONS[index]?.options[choice];
    option?.weights.forEach((weight) => { scores[weight.code] += weight.score; });
  });
  return scores;
}

export function pickWinner(scores: ScoreMap, answers: number[]): RoleCode {
  const top = Math.max(...ROLE_ORDER.map((code) => scores[code]));
  const candidates = ROLE_ORDER.filter((code) => scores[code] === top);
  if (candidates.length === 1) return candidates[0];
  for (let index = QUESTIONS.length - 1; index >= 0; index -= 1) {
    const primary = QUESTIONS[index].options[answers[index]]?.weights.find((weight) => weight.score === 2)?.code;
    if (primary && candidates.includes(primary)) return primary;
  }
  return candidates[0];
}

export function score(answers: number[]): QuizResult {
  if (answers.length !== QUESTIONS.length || answers.some((answer, index) => !QUESTIONS[index]?.options[answer])) {
    throw new Error('答案不完整或选项不合法');
  }
  const scores = tally(answers);
  return { code: pickWinner(scores, answers), scores, answers, finishedAt: new Date().toISOString() };
}
