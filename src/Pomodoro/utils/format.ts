// ========== 时间格式化工具 ==========

import dayjs from 'dayjs'

/**
 * 把 ISO 时间格式化成"易读"形式
 * @param iso 例如 "2026-07-15T14:30:45.123Z"
 * @returns "07-15 14:30"（去掉秒，节省空间）
 */
export function formatDateTime(iso: string): string {
  // dayjs 比手写 parse 简单一万倍
  return dayjs(iso).format('MM-DD HH:mm')
}

/**
 * 只显示日期（用于详情页）
 */
export function formatDate(iso: string): string {
  return dayjs(iso).format('YYYY-MM-DD')
}

/**
 * 把 ISO 时间转成 datetime-local input 需要的格式
 * datetime-local 需要 "YYYY-MM-DDTHH:MM" 格式（不带秒）
 * @param iso "2026-07-15T14:30:45.123Z"
 * @returns "2026-07-15T14:30"（input 能直接用的格式）
 */
export function isoToLocalInput(iso: string): string {
  // toISOString() 末尾的 ".123Z" 去掉
  // 还需要把 "2026-07-15T14:30:45" 切成 "2026-07-15T14:30"
  return iso.slice(0, 16)
}

/**
 * 把 datetime-local 的值转成 ISO 字符串（带秒）
 * @param localValue "2026-07-15T14:30"
 * @returns "2026-07-15T14:30:00.000Z"
 */
export function localInputToIso(localValue: string): string {
  // 加 ":00.000Z" 让它变标准 ISO 格式
  return localValue.length === 16
    ? `${localValue}:00.000Z`
    : localValue
}

/**
 * 把秒数格式化成"X 分 Y 秒"（秒 < 60 时只显示秒）
 * @param seconds 总秒数
 * @returns 例如 1500 → "25 分 0 秒"，45 → "45 秒"
 */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const m = Math.floor(total / 60)
  const s = total % 60
  return m > 0 ? `${m} 分 ${s} 秒` : `${s} 秒`
}