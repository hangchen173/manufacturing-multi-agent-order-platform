import { memo, useEffect, useState } from 'react'
import { api } from '../api'
import type { ReviewSuggestion } from '../types'

/**
 * RAG 链路面板：把审核助手一次「检索召回 → 上下文拼接 → 生成回答」如实摊开。
 *
 * 数据取自 GET /api/orders/<id>/trace 里 review_assistant 的 INFORM 消息——
 * 那是流水线已经跑完并落库的产物，这里只做读取与展示，不再触发任何模型调用。
 * 单独成组件且自带 loading 态，是为了不把请求与渲染压进结果面板的主流程。
 */
export const RagPanel = memo(function RagPanel({ orderId }: { orderId: string }) {
  const [suggestion, setSuggestion] = useState<ReviewSuggestion | null>(null)
  const [state, setState] = useState<'loading' | 'done' | 'empty' | 'error'>('loading')

  useEffect(() => {
    const controller = new AbortController()
    setState('loading')
    setSuggestion(null)
    api
      .getTrace(orderId, controller.signal)
      .then((trace) => {
        const hit = (trace.messages || []).find(
          (message) => message.sender === 'review_assistant' && message.payload?.review_suggestion,
        )
        const found = hit?.payload?.review_suggestion ?? null
        setSuggestion(found)
        setState(found ? 'done' : 'empty')
      })
      .catch((error: unknown) => {
        if ((error as { name?: string })?.name !== 'AbortError') setState('error')
      })
    return () => controller.abort()
  }, [orderId])

  if (state === 'loading') {
    return (
      <div className="result-section">
        <h3>RAG 审核参考</h3>
        <p className="empty">正在读取协作轨迹…</p>
      </div>
    )
  }

  if (state === 'empty') {
    return (
      <div className="result-section">
        <h3>RAG 审核参考</h3>
        <p className="empty">本单未触发人工升级，审核助手未生成审核参考。</p>
      </div>
    )
  }

  if (state === 'error' || !suggestion) {
    return (
      <div className="result-section">
        <h3>RAG 审核参考</h3>
        <p className="empty">协作轨迹读取失败。</p>
      </div>
    )
  }

  return (
    <div className="result-section">
      <h3>RAG 审核参考（检索召回 → 上下文拼接 → 生成回答）</h3>

      <p className="record">
        ① 向量检索召回（本地 all-MiniLM-L6-v2 + FAISS，Top-3）
      </p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">行</th>
              <th scope="col">查询（品名 + 规格）</th>
              <th scope="col">召回候选 SKU</th>
            </tr>
          </thead>
          <tbody>
            {suggestion.retrieval.map((row) => (
              <tr key={row.item_index}>
                <td>#{row.item_index}</td>
                <td>{row.query || '—'}</td>
                <td>{row.recalled_skus.length ? row.recalled_skus.join(' / ') : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="record">② 上下文拼接：召回的标准物料资料</p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">SKU</th>
              <th scope="col">物料</th>
              <th scope="col">规格</th>
              <th scope="col" className="cell-num">参考价</th>
            </tr>
          </thead>
          <tbody>
            {suggestion.references.map((row) => (
              <tr key={row.sku_code ?? row.material_name}>
                <td>{row.sku_code || '—'}</td>
                <td>{row.material_name || '—'}</td>
                <td>{row.specification || '—'}</td>
                <td className="cell-num">{row.reference_price ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="record">③ 生成回答（qwen3.7-plus）</p>
      <p className="record rag-summary">{suggestion.summary}</p>
    </div>
  )
})
