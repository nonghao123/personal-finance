// ========== 防抖工具函数 ==========
// 作用：让一个函数在"最后一次调用"后，延迟一段时间才真正执行

/**
 * 防抖函数
 * @param fn 要执行的函数
 * @param delay 延迟多少毫秒（默认 300ms）
 * @returns 一个新的"防抖版"函数
 *
 * 例子：
 *   const debouncedSearch = debounce(search, 300)
 *   input.onChange = debouncedSearch  // 输入时不会立刻搜索
 */


export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  delay: number = 300
): (...args: Parameters<T>) => void {
  // 1. 用闭包保存一个"定时器 ID"
  let timerId: ReturnType<typeof setTimeout> | null = null

  // 2. 返回一个新函数
  return function (this: unknown, ...args: Parameters<T>) {
    // 3. 如果之前已经设了定时器，先清掉（重新计时）
    if (timerId !== null) {
      clearTimeout(timerId)
    }

    // 4. 设置新的定时器：delay 毫秒后调用 fn
    timerId = setTimeout(() => {
      fn.apply(this, args)  // 调用原函数，传入参数
      timerId = null
    }, delay)
  }
}