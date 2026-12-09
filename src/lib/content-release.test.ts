import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('悬念信息释放', () => {
  it('首页不加载角色配置、完整形象或图鉴', () => {
    const home = source('../pages/HomePage/HomePage.tsx');
    expect(home).not.toContain('beastImage');
    expect(home).not.toContain('ROLES');
    expect(home).not.toContain('ROLE_ORDER');
    expect(home).not.toContain('九兽图鉴');
  });

  it('免费结果和免费分享不加载完整神兽或角色名', () => {
    const result = source('../pages/ResultPage/ResultPage.tsx');
    const poster = source('./poster.ts');
    const preview = poster.split('export async function renderPreviewPoster')[1];
    expect(result).toContain('silhouetteImage');
    expect(result).not.toContain('beastImage');
    expect(result).not.toContain('role.beast');
    expect(preview).not.toContain('drawImagePanel');
    expect(preview).not.toContain('role.beast');
  });
});
