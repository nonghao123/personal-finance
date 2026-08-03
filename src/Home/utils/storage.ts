//Localstorage工具函数
//为什么要封装
//JASON转换很麻烦每次都要重写一遍
//集中错误处理，以后想换成IndexdDB也只需要改这一处

/**
 * 从 localStorage 读取数据
 * @param key 键名
 * @param fallback 读不到时的默认值
 * @returns 解析后的值
 */

export function loadFromStorage<T>(key:string,fallback:T):T{
    try{
        const raw = localStorage.getItem(key)
        if(raw === null) return fallback
        return JSON.parse(raw) as T 
        }catch (err){
            console.warn(`读取 localStorage["${key}"] 失败:`, err)
            return fallback
        }
}

/**
 * 写入 localStorage
 * @param key 键名
 * @param value 要存的值
 */
export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.warn(`写入 localStorage["${key}"] 失败:`, err)
  }
}

/**
 * 业务相关：定义我们项目里用到的 key
 * 统一管理 key 名字，避免拼写错误
 */
export const STORAGE_KEYS = {
  TRANSACTIONS: 'app:transactions',
  TODOS: 'app:todos',  // ← 新加这一行
  POMODOROS: 'app:pomodoros',  // ← 新加
  BUDGET: 'app:budget',        // ← 新加：每月预算
  CATEGORIES: 'app:categories', // ← 新加：自定义分类
} as const
