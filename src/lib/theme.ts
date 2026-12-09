import type { CSSProperties } from 'react';
import { ROLES, ROLE_THEMES, type RoleCode } from '@/data/roles';

export function roleVars(code: RoleCode): CSSProperties {
  return {
    '--role-accent': ROLES[code].accent,
    '--role-soft': ROLE_THEMES[code].soft,
  } as CSSProperties;
}
