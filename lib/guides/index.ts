import type { Guide } from './types';
import { kenya } from './kenya';
import { tanzania } from './tanzania';
import { zanzibar } from './zanzibar';
import { uganda } from './uganda';
import { rwanda } from './rwanda';

export const guides: Guide[] = [kenya, tanzania, zanzibar, uganda, rwanda];
export const guideBySlug = (s: string) => guides.find((g) => g.slug === s);
