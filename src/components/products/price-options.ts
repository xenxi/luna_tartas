// Only present an explicit, trailing euro amount as an option. Other notes
// remain in the full customization section, exactly as supplied by the editor.
export function priceOptions(options: readonly string[]) {
  return options.flatMap((value) => {
    const match = /^(.+?)\s*[-–—]\s*(\d+(?:[.,'’]\d{1,2})?)\s*€\s*$/.exec(
      value,
    );
    if (!match) return [];
    const price = Number(match[2]!.replace(/[,'’]/, '.')).toLocaleString(
      'es-ES',
      {
        style: 'currency',
        currency: 'EUR',
      },
    );
    return [{ label: match[1]!, price, value }];
  });
}

// Keep shared quantities visible next to the price and leave the full
// editorial wording intact for both the detail section and the enquiry.
export function groupPriceOptions(values: readonly string[]) {
  const options = priceOptions(values);
  const getQuantity = (label: string) =>
    label.match(/\bcon (\d+ [\p{L}]+)\b/iu)?.[1];
  const quantity = getQuantity(options[0]?.label ?? '');
  if (
    !quantity ||
    options.length < 2 ||
    !options.every((item) => getQuantity(item.label) === quantity)
  ) {
    return { options, quantity: undefined };
  }
  return {
    quantity,
    options: options.map((option) => {
      const [before, after] = option.label.split(quantity);
      const theme = before!
        .replace(/\bcon\s*$/i, '')
        .replace(/^\S+ de /i, '')
        .trim();
      const type = after!.trim().replace(/^de /i, '');
      const label = [type.charAt(0).toUpperCase() + type.slice(1), theme]
        .filter(Boolean)
        .join(' · ');
      return { ...option, label: label || option.label };
    }),
  };
}

// Compare the numeric values before formatting and keep the editor's order in the UI.
export function cakePlans(
  values: readonly string[],
  themes: readonly string[],
) {
  const { options, quantity } = groupPriceOptions(values);
  const plans = options.map((option) => {
    const [title, subtitle] = option.label.split(' · ');
    const allowed = themes.filter((theme) =>
      subtitle?.split(' o ').includes(theme),
    );
    return {
      ...option,
      title,
      subtitle,
      allowed,
      minor: Number(option.price.replace(/\D/g, '')),
    };
  });
  const byPrice = [...plans].sort((a, b) => a.minor - b.minor);
  const startingPlan = (theme: string) =>
    byPrice.find(
      (plan) => !plan.allowed.length || plan.allowed.includes(theme),
    );
  const startingPrice = (theme: string) => startingPlan(theme)?.price;
  return { plans, quantity, startingPrice, startingPlan };
}
