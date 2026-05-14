const LOCALE_BY_CURRENCY: Record<string, string> = {
  THB: 'th-TH',
  USD: 'en-US',
  EUR: 'en-IE',
  JPY: 'ja-JP',
  GBP: 'en-GB',
  CNY: 'zh-CN',
  KRW: 'ko-KR',
  SGD: 'en-SG',
  AUD: 'en-AU',
  HKD: 'en-HK',
  MYR: 'ms-MY',
}

const VALID_CURRENCIES = Object.keys(LOCALE_BY_CURRENCY)

export function isValidCurrency(code: string): boolean {
  return VALID_CURRENCIES.includes(code)
}

export function supportedCurrencies(): string[] {
  return [...VALID_CURRENCIES]
}

export function formatCurrency(amount: number, currency = 'THB', opts?: { compact?: boolean; signed?: boolean }): string {
  const locale = LOCALE_BY_CURRENCY[currency] || 'en-US'
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'JPY' || currency === 'KRW' ? 0 : 2,
    maximumFractionDigits: currency === 'JPY' || currency === 'KRW' ? 0 : 2,
    notation: opts?.compact ? 'compact' : 'standard',
  })
  const formatted = formatter.format(Math.abs(amount))
  if (opts?.signed && amount !== 0) {
    return `${amount > 0 ? '+' : '-'}${formatted}`
  }
  if (amount < 0) return `-${formatted}`
  return formatted
}
