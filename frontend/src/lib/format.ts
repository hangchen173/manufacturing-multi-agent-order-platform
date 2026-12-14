/**
 * 共享的格式化工具。
 *
 * Intl.DateTimeFormat 的构造是相对昂贵的操作（需要加载 locale 数据并编译
 * 格式化器）。这里在模块级别创建单例并复用，避免在列表渲染时对每一行都
 * 重新构造一次。
 */
const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'short', timeStyle: 'short' })

export function formatDateTime(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date)
}

/** 列表中只展示订单号前 8 位，完整 ID 通过 title 提供。 */
export function shortOrderId(orderId: string): string {
  return orderId.slice(0, 8)
}

/** 从服务端返回的路径中还原原始文件名，并去掉入库时附加的 UUID 前缀。 */
export function fileNameFromPath(path: string): string {
  const baseName = path.split('/').at(-1) ?? path
  return baseName.replace(/^[0-9a-f-]{36}_/i, '')
}

export function scoreClass(score: number): string {
  if (score < 0.8) return 'score score--low'
  if (score < 0.9) return 'score score--medium'
  return 'score score--high'
}

export function formatAmount(amount: number | null | undefined): string {
  return amount == null ? '—' : `¥${amount.toFixed(2)}`
}

export function formatPercent(ratio: number | null | undefined): string {
  return ratio == null ? '—' : `${Math.round(ratio * 100)}%`
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

/** 提交失败时服务端会回传已落库的 order_id，用结构化判断避免依赖具体错误类型。 */
export function errorOrderId(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('orderId' in error)) return undefined
  const value = (error as { orderId?: unknown }).orderId
  return typeof value === 'string' ? value : undefined
}
