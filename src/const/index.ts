export type InvoiceTypeKey = 0 | 1 | 2 | 3

export interface InvoiceType {
  key: InvoiceTypeKey
  label: string
  type: string
  reason?: string
}

export const INVOICE_TYPES: InvoiceType[] = [
  { key: 0, label: '未开票', type: 'wait' },
  { key: 1, label: '已开票', type: 'done', reason: '待平台确认开票信息' },
  { key: 2, label: '已确认', type: 'confirm', reason: '待平台结算' },
  { key: 3, label: '已驳回', type: 'reject', reason: '平台已驳回开票信息' },
]

export const INVOICE_MAP = INVOICE_TYPES.reduce<Record<string, InvoiceType>>((memo, current) => {
  memo[current.key] = current as InvoiceType
  return memo
}, {})

export type ORDER_TYPE_KEY = 'hour' | 'reward'
