import type { BusinessDecision, OrderStatus } from '../types'

export const statusLabels: Record<OrderStatus, string> = {
  pending: '待处理',
  parsing: '解析中',
  matching: '匹配中',
  risk_checking: '风控中',
  needs_confirmation: '待确认',
  completed: '已完成',
  failed: '失败',
}

export const decisionLabels: Record<BusinessDecision['action'], string> = {
  auto_approve: '自动通过',
  auto_correct: '归一化后通过',
  manual_review: '人工审核',
}

export const severityLabels: Record<string, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

export function severityLabel(severity: string): string {
  return severityLabels[severity] ?? severity
}

export const normalizationFieldLabels: Record<string, string> = {
  material_name: '物料名称',
  specification: '规格',
}

export function normalizationFieldLabel(field: string): string {
  return normalizationFieldLabels[field] ?? field
}
