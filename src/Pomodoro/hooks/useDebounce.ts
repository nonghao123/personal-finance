// ========== 自定义 Hook：useDebounce ==========
// 作用：让一个值"延迟更新"——只有停顿 delay ms 后才真的变

import { useState, useEffect } from 'react'

/**
 * 防抖一个值
 * @param value 要防抖的值
 * @param delay 延迟毫秒数（默认 300）
 * @returns 防抖后的值
 *
 * 例子：
 *   const [keyword, setKeyword] = useState('')
 *   const debouncedKeyword = useDebounce(keyword, 300)
 *
 *   // 搜索时用 debouncedKeyword，而不是 keyword
 *   // 这样用户敲字停顿 300ms 后才搜索
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  // 1. 存一个"防抖后的值"的状态
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  // 2. 用 useEffect 监听 value 变化
  useEffect(() => {
    // 3. 设置定时器：delay 毫秒后更新 debouncedValue
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    // 4. 清理函数：下次 value 变化时，先清掉上次的定时器
    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])  // 依赖：value 或 delay 变了就重新执行

  // 5. 返回"防抖后的值"
  return debouncedValue
}