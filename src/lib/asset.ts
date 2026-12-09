const rawBase = import.meta.env.MIAODA_CLIENT_BASE_PATH || '/';

export const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

/** 静态资源一律用完整路径拼，不要用裸根路径 */
export const asset = (path: string): string =>
  `${basePath}${path.replace(/^\//, '')}`;

export const beastImage = (code: string): string => asset(`beasts/${code}.png`);

/** 免费结果页使用由同一张正式透明原图生成的独立剪影，不加载完整形象。 */
export const silhouetteImage = (code: string): string => asset(`silhouettes/${code}.png`);