// ========== 主题 Context ==========
// 集中管理"主题切换"功能

// 引入 React Hooks 和 createContext
import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'

// 引入 storage 工具（主题也存到 localStorage）
import { loadFromStorage, saveToStorage } from '../../Home/utils/storage'

// 主题 key 定义
const THEME_KEY = 'app:theme'

// 主题类型
export type Theme = 'light' | 'dark'

// ===== 第一步：定义 Context 的"形状" =====
// 这样所有用 useTheme 的人都知道能拿到什么
interface ThemeContextValue {
  theme: Theme                              // 当前主题
  setTheme: (theme: Theme) => void          // 切换函数
  toggleTheme: () => void                   // 快捷切换（亮 ↔ 暗）
}

// ===== 第二步：创建 Context，并给个默认值 =====
// 默认值是"假数据"，只在没 Provider 时使用（不会真的发生）
const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
})



// ===== 第三步：创建 Provider 组件 =====
// 这是给别人用的：包在根组件外层，就能给所有子组件提供主题
interface ThemeProviderProps {
  children: ReactNode  // 包裹的所有子组件
}



export function ThemeProvider({ children }: ThemeProviderProps) {
  // 从 localStorage 读主题（默认 light）
  const [theme, setThemeState] = useState<Theme>(
    () => loadFromStorage<Theme>(THEME_KEY, 'light')
  )


  
  // 主题变了 → 同步到 localStorage + 改 html 的 data-theme 属性
  useEffect(() => {
    // 1. 存到 localStorage
    saveToStorage(THEME_KEY, theme)

    // 2. 改 <html> 的 data-theme 属性（让 CSS 变量生效）
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // 直接设置主题
  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
  }

  // 快捷切换
  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  // 把 theme 和操作函数"挂"到 Context 上
  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

// ===== 第四步：自定义 Hook，简化使用 =====
// 用 useTheme() 代替 useContext(ThemeContext)，更简洁
export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}
