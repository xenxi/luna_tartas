// Read only during static generation and artifact verification.
export function resolveSiteMode(value: string | undefined) {
  return value === 'commercial' ? 'commercial' : 'showcase';
}

export const isCommercial =
  resolveSiteMode(process.env.SITE_MODE) === 'commercial';
