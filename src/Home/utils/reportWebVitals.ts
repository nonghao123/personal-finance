// ========== 性能监控上报 ==========
// 用 web-vitals 库监测核心指标，然后上报

import { onLCP, onINP, onCLS, onFCP, onTTFB } from 'web-vitals'

// 上报函数：你可以改成发到自家后端
// 现在先打印到控制台 + 存到 localStorage 看效果
function sendToAnalytics(metric: {
  name: string
  value: number
  rating: 'good' | 'needs-improvement' | 'poor'
  id: string
}) {
  // 1. 打印到 Console（开发时看）
  console.log(
    `📊 [${metric.rating.toUpperCase()}] ${metric.name}: ${Math.round(metric.value)}ms`
  )

  // 2. 存到 localStorage（生产环境可以发到后端）
  try {
    const stored = localStorage.getItem('app:vitals')
    const arr = stored ? JSON.parse(stored) : []
    arr.push({
      ...metric,
      timestamp: new Date().toISOString(),
    })
    // 只保留最近 50 条
    if (arr.length > 50) arr.shift()
    localStorage.setItem('app:vitals', JSON.stringify(arr))
  } catch (err) {
    console.warn('保存性能数据失败:', err)
  }

  // 3. 生产环境真实代码示例（注释掉，避免污染）
  // navigator.sendBeacon('/api/vitals', JSON.stringify(metric))
  // 或者用 Google Analytics:
  // gtag('event', metric.name, { value: metric.value })
}

/**
 * 启动性能监控
 * 在 main.tsx 调用一次即可
 */
export function reportWebVitals() {
  // 监听 5 个核心指标
  onLCP(sendToAnalytics)   // 最大内容绘制
  onINP(sendToAnalytics)   // 交互响应
  onCLS(sendToAnalytics)   // 布局偏移
  onFCP(sendToAnalytics)   // 首次内容绘制
  onTTFB(sendToAnalytics)  // 首字节时间
}