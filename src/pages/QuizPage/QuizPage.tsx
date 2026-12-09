import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, LoaderCircle, X } from 'lucide-react';
import { api } from '@/api/client';
import type { QuizQuestion } from '@/data/questions';
import { clearQuizAnswers, readQuizAnswers, saveAttempt, saveQuizAnswers } from '@/lib/store';
import { BrandButton } from '@/components/BrandButton';
import MysteryCard from '@/components/MysteryCard';

export default function QuizPage() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Array<number | null>>(() => readQuizAnswers());
  const [index, setIndex] = useState(() => Math.max(0, readQuizAnswers().findIndex((answer) => answer === null || answer === undefined)));
  const [picked, setPicked] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState('');
  const transitionLock = useRef(false);
  const submitLock = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    api.getQuiz().then((data) => { if (active) setQuestions(data.questions); }).catch((reason: Error) => { if (active) setError(reason.message); });
    return () => { active = false; if (timer.current) window.clearTimeout(timer.current); };
  }, []);

  const submit = async (finalAnswers: number[]) => {
    if (submitLock.current) return;
    submitLock.current = true;
    setFinishing(true);
    setError('');
    try {
      const response = await api.submitAttempt(finalAnswers);
      saveAttempt({ id: response.attemptId, code: response.code, scores: response.scores, answers: finalAnswers, finishedAt: new Date().toISOString() });
      clearQuizAnswers();
      navigate('/result');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '提交失败，请重试');
      setFinishing(false);
      submitLock.current = false;
    }
  };

  const choose = (optionIndex: number) => {
    if (transitionLock.current || finishing) return;
    transitionLock.current = true;
    setPicked(optionIndex);
    timer.current = window.setTimeout(() => {
      const next = [...answers];
      while (next.length < questions.length) next.push(null);
      next[index] = optionIndex;
      setAnswers(next);
      saveQuizAnswers(next);
      setPicked(null);
      const complete = next.every((answer) => answer !== null);
      if (complete && index === questions.length - 1) void submit(next as number[]);
      else {
        const nextEmpty = next.findIndex((answer, answerIndex) => answerIndex > index && answer === null);
        setDirection(1);
        setIndex(nextEmpty === -1 ? Math.min(index + 1, questions.length - 1) : nextEmpty);
        transitionLock.current = false;
      }
    }, 280);
  };

  if (error && questions.length === 0) return <div className="page-safe mx-auto flex min-h-screen max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-heading">题目暂时没有加载成功</p><p className="mt-3 text-body text-muted-foreground">{error}</p><BrandButton onClick={() => window.location.reload()} className="mt-7">重新加载</BrandButton></div>;
  if (questions.length === 0) return <div className="flex min-h-screen items-center justify-center gap-3 text-body text-muted-foreground"><LoaderCircle className="animate-spin" size={20} />正在展开测评卷</div>;

  const total = questions.length;
  const current = questions[index];
  const finalAnswers = answers.map((answer) => answer ?? 0);
  const selected = picked ?? answers[index] ?? null;

  return (
    <div className="page-safe mx-auto flex min-h-[100svh] w-full max-w-[560px] flex-col pb-6 pt-4" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
      <header className="flex min-h-12 items-center justify-between">
        <Link to="/" aria-label="退出测评" className="flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-card/40"><X size={19} /></Link>
        <p className="text-label text-muted-foreground">第 {index + 1} / {total} 题</p>
        <button type="button" disabled={index === 0 || picked !== null} onClick={() => { setDirection(-1); setPicked(null); setIndex((value) => Math.max(0, value - 1)); }} className="flex h-11 items-center gap-1 px-2 text-label text-foreground disabled:opacity-25"><ArrowLeft size={17} />上一题</button>
      </header>
      <div className="mt-4 flex gap-1.5" aria-label={`答题位置：第 ${index + 1} 题，共 ${total} 题`}>
        {questions.map((question, dotIndex) => <motion.span key={question.id} className={`h-1.5 flex-1 rounded-full ${dotIndex <= index ? 'bg-primary' : 'bg-border/70'}`} animate={{ scaleY: dotIndex === index ? 1.5 : 1 }} />)}
      </div>

      {finishing ? (
        <div className="flex flex-1 flex-col items-center justify-center py-16 text-center" role="status">
          <div className="relative h-44 w-52">
            <motion.div className="absolute left-1/2 top-2 w-24" initial={{ x: -78, rotate: -12, opacity: 0.5 }} animate={{ x: -48, rotate: 0, opacity: 1 }}><MysteryCard /></motion.div>
            <motion.div className="absolute left-1/2 top-2 w-24" initial={{ x: 30, rotate: 12, opacity: 0.5 }} animate={{ x: -48, rotate: 0, opacity: 0.82 }}><MysteryCard glow="#b99a56" /></motion.div>
            <motion.div className="absolute left-1/2 top-2 w-24" initial={{ x: -48, y: 8 }} animate={{ x: -48, y: 0 }}><MysteryCard glow="#c98f9b" /></motion.div>
          </div>
          <h1 className="display-serif mt-7 text-heading">十二份选择已收齐</h1>
          <p className="mt-3 text-body text-muted-foreground">正在寻找与你同频的年度祝愿</p>
        </div>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current.id} className="flex flex-1 flex-col pt-8" initial={{ opacity: 0, x: direction * 22 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: direction * -14 }} transition={{ duration: 0.22 }}>
            <p className="text-label tracking-[0.08em] text-primary">凭直觉，选择最像你的答案</p>
            <h1 className="display-serif text-balance mt-4 text-question font-medium">{current.title}</h1>
            <div className="mt-7 space-y-3">
              {current.options.map((option, optionIndex) => {
                const active = selected === optionIndex;
                return <button key={option.id} type="button" onClick={() => choose(optionIndex)} disabled={picked !== null} aria-pressed={active}
                  className={`group flex min-h-[76px] w-full items-start gap-3 rounded-[20px] border px-4 py-4 text-left transition-all duration-200 ${active ? 'border-primary bg-primary text-primary-foreground shadow-lg' : 'border-border/80 bg-card/65 text-foreground hover:border-primary/55'}`}>
                  <span className={`display-serif mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-label ${active ? 'border-primary-foreground/45' : 'border-border text-muted-foreground'}`}>{option.id.toUpperCase()}</span>
                  <span className="flex-1 text-body leading-7">{option.text}</span>
                </button>;
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {error && questions.length > 0 && <div className="mt-5 rounded-xl border border-destructive/35 bg-destructive/10 p-4 text-body text-foreground"><p>{error}</p><button type="button" onClick={() => void submit(finalAnswers)} className="mt-2 min-h-11 text-label text-primary underline underline-offset-4">重新提交</button></div>}
      {!finishing && <p className="mt-auto pt-6 text-center text-caption text-muted-foreground">选择后自动前往下一题，可返回修改</p>}
    </div>
  );
}
