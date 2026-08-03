// ========== 交易分类 Context ==========
// 集中管理"系统默认分类 + 用户自定义分类"
// 系统默认分类：内置 6 个（餐饮/交通/购物/娱乐/工资/其他）
// 自定义分类：用户可在设置页添加，最多保留在 localStorage

import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../Home/utils/storage'
import type { CategoryConfig, TransactionKind } from '../types'

// 系统默认分类（id 与旧数据保持兼容）
const SYSTEM_CATEGORY_CONFIGS: CategoryConfig[] = [
  { id: 'food',          label: '餐饮', icon: '🍔', bg: '#fef3c7', color: '#92400e',  kind: 'expense', isSystem: true },
  { id: 'transport',     label: '交通', icon: '🚇', bg: '#dbeafe', color: '#1e40af',  kind: 'expense', isSystem: true },
  { id: 'shopping',      label: '购物', icon: '🛒', bg: '#fce7f3', color: '#9d174d',  kind: 'expense', isSystem: true },
  { id: 'entertainment', label: '娱乐', icon: '🎬', bg: '#e0e7ff', color: '#3730a3',  kind: 'expense', isSystem: true },
  { id: 'salary',        label: '工资', icon: '💰', bg: '#d1fae5', color: '#065f46',  kind: 'income',  isSystem: true },
  { id: 'other',         label: '其他', icon: '📦', bg: '#f3f4f6', color: '#374151',  kind: 'expense', isSystem: true },
]

// 给自定义分类循环用的色板（避免每次都是同一种颜色）
const CUSTOM_COLOR_PALETTE = [
  { bg: '#fef3c7', color: '#92400e' },
  { bg: '#dbeafe', color: '#1e40af' },
  { bg: '#fce7f3', color: '#9d174d' },
  { bg: '#e0e7ff', color: '#3730a3' },
  { bg: '#d1fae5', color: '#065f46' },
  { bg: '#f3e8ff', color: '#6b21a8' },
  { bg: '#ffe4e6', color: '#9f1239' },
  { bg: '#cffafe', color: '#155e75' },
  { bg: '#fed7aa', color: '#9a3412' },
  { bg: '#e0f2fe', color: '#075985' },
]

interface CategoriesContextValue {
  categories: CategoryConfig[]  // 系统 + 自定义合并（系统优先）
  addCategory: (input: { label: string; icon: string; kind: TransactionKind }) => string
  removeCategory: (id: string) => void
}

const CategoriesContext = createContext<CategoriesContextValue>({
  categories: SYSTEM_CATEGORY_CONFIGS,
  addCategory: () => '',
  removeCategory: () => {},
})

// 把 id 规整成 "custom-<slug>"，避免与系统分类冲突
function slugify(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 20) || 'item'
}

export function CategoriesProvider({ children }: { children: ReactNode }) {
  const [customCategories, setCustomCategories] = useState<CategoryConfig[]>(
    () => loadFromStorage<CategoryConfig[]>(STORAGE_KEYS.CATEGORIES, [])
  )

  // 自动保存
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CATEGORIES, customCategories)
  }, [customCategories])

  const addCategory: CategoriesContextValue['addCategory'] = (input) => {
    const trimmed = input.label.trim()
    if (!trimmed) return ''
    const id = `custom-${slugify(trimmed)}-${Date.now().toString(36)}`
    // 颜色：根据现有自定义数量循环
    const palette = CUSTOM_COLOR_PALETTE[customCategories.length % CUSTOM_COLOR_PALETTE.length]
    const newCfg: CategoryConfig = {
      id,
      label: trimmed,
      icon: input.icon || '🏷️',
      bg: palette.bg,
      color: palette.color,
      kind: input.kind,
      isSystem: false,
    }
    setCustomCategories((prev) => [...prev, newCfg])
    return id
  }

  const removeCategory: CategoriesContextValue['removeCategory'] = (id) => {
    setCustomCategories((prev) => prev.filter((c) => c.id !== id))
  }

  // 合并视图：系统分类在前，自定义分类在后
  const categories: CategoryConfig[] = [...SYSTEM_CATEGORY_CONFIGS, ...customCategories]

  return (
    <CategoriesContext.Provider value={{ categories, addCategory, removeCategory }}>
      {children}
    </CategoriesContext.Provider>
  )
}

export function useCategories(): CategoriesContextValue {
  return useContext(CategoriesContext)
}

// 工具：根据 id 找配置，找不到时返回"其他"分类
export function getCategoryConfig(
  categories: CategoryConfig[],
  id: string
): CategoryConfig {
  for (let i = 0; i < categories.length; i++) {
    if (categories[i].id === id) return categories[i]
  }
  // 兜底
  return SYSTEM_CATEGORY_CONFIGS[SYSTEM_CATEGORY_CONFIGS.length - 1]  // other
}