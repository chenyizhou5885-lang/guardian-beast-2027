import type { RoleCode } from './roles';

export interface OptionWeight { code: RoleCode; score: 1 | 2 }
export interface QuizOption { id: string; text: string; weights: OptionWeight[] }
export interface QuizQuestion { id: number; title: string; options: QuizOption[] }

const options = (
  a: string, aw: [RoleCode, RoleCode],
  b: string, bw: [RoleCode, RoleCode],
  c: string, cw: [RoleCode, RoleCode],
): QuizOption[] => [
  { id: 'a', text: a, weights: [{ code: aw[0], score: 2 }, { code: aw[1], score: 1 }] },
  { id: 'b', text: b, weights: [{ code: bw[0], score: 2 }, { code: bw[1], score: 1 }] },
  { id: 'c', text: c, weights: [{ code: cw[0], score: 2 }, { code: cw[1], score: 1 }] },
];

// 正式题目与分值，来源：最新版《守护神兽 2027 · 开发计划》
export const QUESTIONS: QuizQuestion[] = [
  { id: 1, title: '周五比平常早下班两小时，你最想干什么？', options: options(
    '约朋友吃顿好的，顺便交换一下本周的瓜。', ['fate', 'ease'],
    '回家洗澡、点外卖，开启勿扰模式。', ['rest', 'peace'],
    '打开地图，找个没去过的地方，现在就出发。', ['luck', 'action']) },
  { id: 2, title: '最近哪种变化最让你有成就感？', options: options(
    '不再因为玩了一天而产生负罪感。', ['ease', 'rest'],
    '以前只收藏教程，现在真的开始做了。', ['action', 'courage'],
    '遇到突发状况也不慌了，知道该怎么处理。', ['peace', 'wisdom']) },
  { id: 3, title: '忙完一件大事，你通常会？', options: options(
    '简单复盘一下，趁状态好继续推进下一件事。', ['action', 'wisdom'],
    '奖励自己一个没有任何安排的晚上。', ['rest', 'ease'],
    '答应朋友刚刚发来的陌生活动邀请。', ['luck', 'fate']) },
  { id: 4, title: '如果新年突然收到2000元奖金，你会？', options: options(
    '存起来，离经济自由又近了一点。', ['wealth', 'peace'],
    '立刻买票，去一个没去过的城市。', ['luck', 'courage'],
    '学一项自己感兴趣、说不定还能变现的新技能。', ['wisdom', 'wealth']) },
  { id: 5, title: '你最想改掉 2026 年的哪个习惯？', options: options(
    '想太多，迟迟不动', ['action', 'courage'],
    '什么都自己扛', ['fate', 'rest'],
    '每个月都在研究怎么赚钱，每个月都不知道钱去哪了。', ['wealth', 'wisdom']) },
  { id: 6, title: '遇到无法解决的困难，你第一反应是？', options: options(
    '先去吃饭睡觉，天大的事明天再说。', ['rest', 'peace'],
    '问问AI，再找朋友聊聊，看看有没有自己没想到的解法。', ['wisdom', 'fate'],
    '怀疑是不是方向错了，干脆换个玩法。', ['courage', 'luck']) },
  { id: 7, title: '你更愿意别人怎么形容你？', options: options(
    '靠谱，交给他放心', ['peace', 'wisdom'],
    '有意思，跟他待着轻松', ['ease', 'fate'],
    '有冲劲，敢第一个上', ['courage', 'action']) },
  { id: 8, title: '如果提前收到一封来自2027年年底的信，你最想看到哪句话？', options: options(
    '今年赚到了钱，也有了更多选择生活的底气。', ['wealth', 'luck'],
    '今年认识了几个特别投缘的人。', ['fate', 'luck'],
    '那件担忧了很久的事，今年真的做成了！', ['action', 'courage']) },
  { id: 9, title: '周末的计划被打乱了，你会怎么办？', options: options(
    '干脆重新安排，说不定更好', ['luck', 'ease'],
    '按原计划补回来，不喜欢乱', ['peace', 'wealth'],
    '就地躺平，正好休息', ['rest', 'ease']) },
  { id: 10, title: '突然对一个完全陌生的领域产生兴趣，你会？', options: options(
    '先让AI帮我筛选免费资源和值得买的课程。', ['wisdom', 'wealth'],
    '直接对AI口喷需求，作出一个demo。', ['courage', 'action'],
    '发条动态找个同好，看看能不能一起玩。', ['fate', 'luck']) },
  { id: 11, title: '以下哪个瞬间最让你觉得人生很不错？', options: options(
    '打开银行APP，发现存款又涨了一点。', ['wealth', 'peace'],
    '和厉害的人聊完天，突然想通了很多事情。', ['wisdom', 'fate'],
    '没有任何待办事项，可以尽情投入自己的爱好。', ['ease', 'rest']) },
  { id: 12, title: '如果给自己的2027年定一个生活宗旨，你会选？', options: options(
    '想做就做，大不了从头再来。', ['courage', 'action'],
    '日子是自己的，怎么喜欢怎么过。', ['ease', 'rest'],
    '家人常见，身体健康，日子安稳。', ['peace', 'wealth']) },
];

export const QUIZ_VERSION = '2027.1';
