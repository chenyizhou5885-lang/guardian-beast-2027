import QRCode from 'qrcode';
import { ROLES, ROLE_THEMES, type RoleCode } from '@/data/roles';
import { beastImage } from './asset';

const C = { bg: '#F3F0E9', panel: '#FAF8F2', ink: '#272923', brand: '#465147', muted: '#68675F', line: '#CEC6B7' };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => { const img = new window.Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src; });
}
async function ensureFonts() {
  try { await Promise.all([document.fonts.load('600 82px "Noto Serif SC"'), document.fonts.load('400 28px "Noto Sans SC"')]); await document.fonts.ready; } catch { /* 系统字体回退 */ }
}
function canvas2d(width: number, height: number) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('canvas unavailable');
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, width, height); ctx.textBaseline = 'middle';
  return { canvas, ctx };
}
function frame(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.strokeRect(42, 42, width - 84, height - 84);
  ctx.strokeRect(54, 54, width - 108, height - 108);
  ctx.fillStyle = C.brand;
  for (const [x, y] of [[42, 42], [width - 42, 42], [42, height - 42], [width - 42, height - 42]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  }
}
function heading(ctx: CanvasRenderingContext2D, width: number, code: string) {
  ctx.textAlign = 'left'; ctx.fillStyle = C.brand; ctx.font = '400 25px "Noto Serif SC"'; ctx.fillText('2027 · 本命守护系列', 92, 116);
  ctx.textAlign = 'right'; ctx.fillStyle = C.muted; ctx.font = '400 23px "Noto Sans SC"'; ctx.fillText(code === '2027' ? code : `${code} / 09`, width - 92, 116);
  ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(92, 154); ctx.lineTo(width - 92, 154); ctx.stroke();
}
function wrapped(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines = 4) {
  const lines: string[] = []; let line = '';
  for (const char of text) {
    if (ctx.measureText(line + char).width > maxWidth && line) { lines.push(line); line = char; } else line += char;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
}
async function drawImagePanel(ctx: CanvasRenderingContext2D, code: RoleCode, x: number, y: number, width: number, height: number) {
  const role = ROLES[code];
  const img = await loadImage(beastImage(code));
  const radius = width / 2;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x, y + height); ctx.lineTo(x, y + radius); ctx.arc(x + radius, y + radius, radius, Math.PI, 0); ctx.lineTo(x + width, y + height); ctx.closePath(); ctx.clip();
  ctx.fillStyle = ROLE_THEMES[code].soft; ctx.fillRect(x, y, width, height);
  const glow = ctx.createRadialGradient(x + width / 2, y + height * 0.55, 20, x + width / 2, y + height * 0.55, width * 0.65);
  glow.addColorStop(0, `${role.accent}38`); glow.addColorStop(1, `${role.accent}00`);
  ctx.fillStyle = glow; ctx.fillRect(x, y, width, height);
  const padding = 42;
  const scale = Math.min((width - padding * 2) / img.width, (height - padding * 2) / img.height);
  const drawWidth = img.width * scale; const drawHeight = img.height * scale;
  ctx.drawImage(img, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
  ctx.restore();
}
async function drawQr(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number) {
  const data = await QRCode.toDataURL(value, { width: size, margin: 1, color: { dark: C.ink, light: '#FFFFFF' } });
  const img = await loadImage(data); ctx.drawImage(img, x, y, size, size);
}

export async function renderBeastCard(code: RoleCode): Promise<string> {
  const role = ROLES[code]; const { canvas, ctx } = canvas2d(1080, 1620); await ensureFonts(); frame(ctx, 1080, 1620); heading(ctx, 1080, `NO.${role.serial}`);
  await drawImagePanel(ctx, code, 140, 195, 800, 810);
  ctx.textAlign = 'center'; ctx.fillStyle = role.accent; ctx.font = '400 27px "Noto Sans SC"'; ctx.fillText(`${role.name} · ${role.proto}`, 540, 1080);
  ctx.fillStyle = C.ink; ctx.font = '600 82px "Noto Serif SC"'; ctx.fillText(role.beast, 540, 1180);
  ctx.fillStyle = role.accent; ctx.font = '400 34px "Noto Serif SC"'; wrapped(ctx, `「${role.blessing}」`, 540, 1290, 820, 54, 2);
  ctx.fillStyle = C.muted; ctx.font = '400 23px "Noto Sans SC"'; ctx.fillText('本命守护兽 · 2027年度限定', 540, 1460);
  ctx.fillStyle = C.brand; ctx.font = '400 21px "Noto Sans SC"'; ctx.fillText(`NO.${role.serial} / 09`, 540, 1515);
  return canvas.toDataURL('image/png');
}

async function renderWallpaper(code: RoleCode, height: number, lockscreen = false): Promise<string> {
  const role = ROLES[code]; const { canvas, ctx } = canvas2d(1080, height); await ensureFonts(); frame(ctx, 1080, height); heading(ctx, 1080, `NO.${role.serial}`);
  const imageY = lockscreen ? 430 : 320;
  await drawImagePanel(ctx, code, 140, imageY, 800, 820);
  const textBase = imageY + 910;
  ctx.textAlign = 'center'; ctx.fillStyle = role.accent; ctx.font = '400 27px "Noto Sans SC"'; ctx.fillText(`${role.name} · ${role.proto}`, 540, textBase);
  ctx.fillStyle = C.ink; ctx.font = '600 86px "Noto Serif SC"'; ctx.fillText(role.beast, 540, textBase + 115);
  ctx.fillStyle = role.accent; ctx.font = '400 34px "Noto Serif SC"'; wrapped(ctx, role.blessing, 540, textBase + 230, 820, 56, 2);
  ctx.fillStyle = C.muted; ctx.font = '400 24px "Noto Sans SC"'; ctx.fillText('2027 · 本命守护系列', 540, height - 145);
  return canvas.toDataURL('image/png');
}
export function renderBeastWallpaper(code: RoleCode): Promise<string> { return renderWallpaper(code, 1920); }
export function renderBeastLockscreen(code: RoleCode): Promise<string> { return renderWallpaper(code, 2160, true); }

export async function renderSharePoster(code: RoleCode, shareUrl: string): Promise<string> {
  const role = ROLES[code]; const { canvas, ctx } = canvas2d(1080, 1440); await ensureFonts(); frame(ctx, 1080, 1440); heading(ctx, 1080, `NO.${role.serial}`);
  await drawImagePanel(ctx, code, 190, 185, 700, 710);
  ctx.textAlign = 'center'; ctx.fillStyle = C.ink; ctx.font = '600 72px "Noto Serif SC"'; ctx.fillText(role.beast, 540, 975);
  ctx.fillStyle = role.accent; ctx.font = '400 30px "Noto Serif SC"'; wrapped(ctx, role.blessing, 540, 1050, 820, 46, 2);
  await drawQr(ctx, shareUrl, 110, 1190, 150);
  ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = '400 27px "Noto Sans SC"'; ctx.fillText('这份守护，也想与你分享', 295, 1240);
  ctx.fillStyle = C.muted; ctx.font = '400 22px "Noto Sans SC"'; ctx.fillText('扫码查看 · 测测你的 2027 年度神兽', 295, 1290);
  return canvas.toDataURL('image/png');
}

export async function renderPreviewPoster(code: RoleCode, homeUrl: string): Promise<string> {
  const role = ROLES[code]; const { canvas, ctx } = canvas2d(1080, 1440); await ensureFonts(); frame(ctx, 1080, 1440); heading(ctx, 1080, '2027');
  ctx.textAlign = 'center'; ctx.fillStyle = C.muted; ctx.font = '400 27px "Noto Sans SC"'; ctx.fillText('我的 2027 守护属性', 540, 245);
  ctx.strokeStyle = role.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(540, 490, 165, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([8, 14]); ctx.beginPath(); ctx.arc(540, 490, 198, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = role.accent; ctx.font = '600 78px "Noto Serif SC"'; ctx.fillText(role.name, 540, 490);
  ctx.fillStyle = C.ink; ctx.font = '400 32px "Noto Serif SC"'; wrapped(ctx, `「${role.blessing}」`, 540, 790, 800, 54, 3);
  ctx.fillStyle = C.muted; ctx.font = '400 25px "Noto Sans SC"'; ctx.fillText('十二道选择 · 找到与你同频的年度守护', 540, 1020);
  await drawQr(ctx, homeUrl, 110, 1160, 150);
  ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = '400 27px "Noto Sans SC"'; ctx.fillText('测一测，2027 年哪只神兽会守护你', 295, 1210);
  ctx.fillStyle = C.muted; ctx.font = '400 22px "Noto Sans SC"'; ctx.fillText('免费测评 · 无需注册 · 约 2 分钟', 295, 1260);
  return canvas.toDataURL('image/png');
}
