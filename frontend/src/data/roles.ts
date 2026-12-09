export type RoleCode =
  | 'wealth'
  | 'rest'
  | 'fate'
  | 'wisdom'
  | 'courage'
  | 'action'
  | 'ease'
  | 'luck'
  | 'peace';

// EXPORTS: Role{code,serial,name,beast,proto,keywords,reading,blessing,why,lore,accent}
export interface Role {
  code: RoleCode;
  serial: string;
  name: string;
  beast: string;
  proto: string;
  keywords: string[];
  reading: string[];
  blessing: string;
  why: string;
  lore: string;
  accent: string;
}

export const ROLE_ORDER: RoleCode[] = [
  'wealth',
  'rest',
  'fate',
  'wisdom',
  'courage',
  'action',
  'ease',
  'luck',
  'peace',
];

export const ROLES: Record<RoleCode, Role> = {
  wealth: {
    code: 'wealth', serial: '01', name: '财富', beast: '招财兽', proto: '貔貅', accent: '#9A6D16',
    keywords: ['价值积累', '选择底气', '丰盛'],
    reading: ['你不追钱，但你算得清。', '你在意的不是数字本身，而是它带来的选择。', '2027 年，把认真换成应有的回报。'],
    blessing: '愿你所爱皆有所得，所长皆有所值。',
    why: '你期待的不只是账户里多几个数字，而是拥有更多选择生活的底气。2027年，愿你的才华得到应有的回报，喜欢的事也能成为收入的来源，每一份认真都有所值。',
    lore: '身披金玉华服，手捧聚宝金元，腰间悬挂古钱。招财兽象征财富、丰盛与价值的积累，守护每一份凭本事赚来的好运。',
  },
  rest: {
    code: 'rest', serial: '02', name: '休憩', beast: '寻梦兽', proto: '食梦貘', accent: '#6F639F',
    keywords: ['恢复能量', '留时间给自己', '好梦'],
    reading: ['你不是懒，你是懂得在什么时候停下。', '把觉睡够、把气喘匀，事情反而做得成。', '2027 年，把一部分时间毫无保留地留给自己。'],
    blessing: '愿你有奔赴远方的自由，也有虚度时光的底气。',
    why: '过去的一年，你可能已经习惯了把时间安排得满满当当。2027年，愿你睡几个自然醒的好觉，重拾那些搁置已久的爱好，把一部分时间毫无保留地留给自己。',
    lore: '身披月色，怀抱弯月，在流云之间安然入梦。寻梦兽象征休憩、修复与重新积蓄的能量，守护每一个不必匆忙的日夜。',
  },
  fate: {
    code: 'fate', serial: '03', name: '缘分', beast: '桃缘兽', proto: '九尾狐', accent: '#A94F68',
    keywords: ['真诚相遇', '主动回应', '珍贵联结'],
    reading: ['你在意的是谁在身边，不是有多少人。', '你愿意为一个人腾出时间，也愿意先递出那一步。', '2027 年，愿每一次主动都有回应。'],
    blessing: '愿你遇见有趣的灵魂，也被人认真地喜欢。',
    why: '比起认识更多的人，你更期待遇见真正聊得来的人。可以分享无聊的小事，也可以畅谈遥远的理想。2027年，愿每一次主动都有回应，每一场相遇都有值得记住的故事。',
    lore: '生于桃花之间，手系红绳，踏花而来。桃缘兽象征人与人之间奇妙的联结，守护友情、爱情，以及那些不期而遇的珍贵缘分。',
  },
  wisdom: {
    code: 'wisdom', serial: '04', name: '智慧', beast: '玲珑兽', proto: '白泽', accent: '#3F779C',
    keywords: ['保持好奇', '独立判断', '求知'],
    reading: ['你习惯先把事情想明白，再动手。', '你享受把一件事真正弄明白的过程。', '2027 年，在纷繁的信息里形成自己的判断。'],
    blessing: '愿你所学皆有所用，所惑终有答案。',
    why: '你对世界始终保有好奇，也享受把一件事情真正弄明白的过程。2027年，愿你学会新的本领，解开曾经困扰你的难题，在纷繁的信息与选择中，逐渐形成自己的判断。',
    lore: '头生碧蓝灵角，手执金榜卷轴，于流云之上静思万物。玲珑兽象征智慧、洞察与求知，守护每一次学习、探索与灵光乍现。',
  },
  courage: {
    code: 'courage', serial: '05', name: '勇气', beast: '无畏兽', proto: '白虎', accent: '#9D453E',
    keywords: ['直面未知', '为自己选择', '胆识'],
    reading: ['你更怕没试过，不太怕没成。', '有些决定早已在心里，只等一个时机。', '2027 年，怕了也可以向前一步。'],
    blessing: '愿你敢赴未知，也敢成为自己。',
    why: '你的心里或许早已有了某个大胆的决定，只是还在等待一个合适的时机。2027年，愿你敢于争取想要的机会，敢于离开不再适合自己的地方，也敢于承担每一次选择带来的未知。',
    lore: '身着朱红战袍，手执长剑，虎纹昭然。无畏兽象征胆识、决断与直面未知的力量，守护每一个敢于为自己做出选择的人。',
  },
  action: {
    code: 'action', serial: '06', name: '行动力', beast: '逐风兽', proto: '飞廉', accent: '#3F7358',
    keywords: ['开始行动', '突破', '向前'],
    reading: ['你并不缺少想法，脑海里已预演过许多可能。', '你讨厌事情停在半路，想到就愿意先试一步。', '2027 年，不再等待那个完美的开始。'],
    blessing: '愿你所想皆有行动，所行皆有回响。',
    why: '你并不缺少想法，脑海里甚至已经预演过无数种可能。2027年，愿你不再等待那个完美的开始，而是在行动中找到自己的答案。',
    lore: '以飞廉为创作原型，手持御风法轮，踏风而行，象征突破、行动与向前的力量。',
  },
  ease: {
    code: 'ease', serial: '07', name: '自在', beast: '浮云兽', proto: '鲲', accent: '#66758D',
    keywords: ['自己的节奏', '不受拘束', '旷达'],
    reading: ['你要的不是更多，是更松。', '你可以有自己的节奏，也可以随时改变方向。', '2027 年，少一些对标准答案的执着。'],
    blessing: '愿你自有天地，自有去处。',
    why: '人生并没有一张必须按时完成的进度表。你可以拥有自己的节奏，也可以随时改变方向。2027年，愿你少一些对标准答案的执着，多一些按照自己心意生活的时刻。',
    lore: '身披流光羽衣，坐卧云间，以一曲清笛伴天地而游。浮云兽象征自由、旷达与不受拘束的心境，守护每一种自得其乐的生活方式。',
  },
  luck: {
    code: 'luck', serial: '08', name: '机遇', beast: '逢吉兽', proto: '青鸟', accent: '#A85820',
    keywords: ['新的可能', '偶然尝试', '惊喜'],
    reading: ['你对尚未发生的事情始终留有期待。', '别人路过的事，你会停下来多看一眼。', '2027 年，给偶然一次成为开端的机会。'],
    blessing: '愿你在寻常日子里，撞见意料之外的好运。',
    why: '你对尚未发生的事情充满期待，也相信人生随时可能出现新的转折。2027年，愿一次偶然的尝试、一场临时的赴约、一个突如其来的念头，都有机会成为精彩故事的开端。',
    lore: '身披暖橙华服，手执如意，踏祥云而至。逢吉兽象征机缘、际遇与意想不到的惊喜，守护每一个尚未揭晓的美好可能。',
  },
  peace: {
    code: 'peace', serial: '09', name: '平安', beast: '长宁兽', proto: '白鹿', accent: '#5B526D',
    keywords: ['岁岁安稳', '长久相伴', '守护'],
    reading: ['你珍惜那些看似平常却弥足珍贵的日子。', '身体康健，家人平安，朋友常见，归家有灯。', '2027 年，愿珍视的一切长久相伴。'],
    blessing: '愿你岁岁安稳，所念之人皆安好。',
    why: '比起轰轰烈烈的故事，你更珍惜那些看似平常却弥足珍贵的日子。身体康健，家人平安，朋友常见，归家有灯。2027年，愿你所珍视的一切都能长久相伴。',
    lore: '玄甲护身，灵蛇相伴，静坐于天地之间。长宁兽象征安定、长久与守护，寄托着四季无恙、岁岁长宁的美好心愿。',
  },
};

export const ROLE_THEMES: Record<RoleCode, { label: string; soft: string }> = {
  wealth: { label: '琥珀金', soft: '#eee4cf' },
  rest: { label: '月影紫', soft: '#e6e1ee' },
  fate: { label: '桃花粉', soft: '#f0dfe2' },
  wisdom: { label: '天青蓝', soft: '#dfe9ea' },
  courage: { label: '朱砂红', soft: '#eddbd6' },
  action: { label: '翡翠绿', soft: '#dfe9df' },
  ease: { label: '珍珠白', soft: '#e9e6df' },
  luck: { label: '琉璃橙', soft: '#f0e1d1' },
  peace: { label: '玄墨紫', soft: '#e3dfe7' },
};

export function isRoleCode(value: string): value is RoleCode {
  return ROLE_ORDER.includes(value as RoleCode);
}
