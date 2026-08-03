// 引入 ReactNode 类型
import type { ReactNode } from 'react'

// 引入 lucide-react 的图标（月亮和太阳）
// 之前没装，要装一下：npm install lucide-react
import { Moon, Sun } from 'lucide-react'

// 引入 useTheme Hook
import { useTheme } from '../../Settings/contexts/ThemeContext'

// props 定义（不变）
interface HeaderProps {
  title: string
  subtitle?: string
  action?: ReactNode
}

function Header({ title, subtitle, action }: HeaderProps) {
  // 从 Context 里取主题
  const { theme, toggleTheme } = useTheme()
  //               ↑ 想用啥取啥，不需要 props 传

  return (
    <header
      style={{
        padding: '24px',
        backgroundColor: 'var(--card-bg)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        //justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >

      <div style={{ flex:1,display: 'flex', gap: '8px', alignItems: 'center' }}>
        {/* 主题切换按钮 */}
        <button
          onClick={toggleTheme}
          aria-label="切换主题"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-color)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            transition: 'all 0.15s',
          }}
        >
          {/* 根据当前主题显示不同图标 */}
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        
      </div>


     
      <div style={{flex:1,textAlign:'center'}}>
        <h1
          style={{
            fontSize: '24px',
            fontWeight: 700,
            color: 'var(--text-primary)',
          }}
        >
          {title}
        </h1>


        {subtitle && (
          <p
            style={{
             
              fontSize: '14px',
              color: 'var(--text-secondary)',
              marginTop: '4px',
            }}
          >
            {subtitle}
          </p>
        )}
      </div>



<div style={{flex:1, display:'flex', justifyContent:'flex-end', alignItems:'center'}}>
{/* 传入的操作区 */}
        {action && <div>{action}</div>}
</div>
      
    </header>
  )
}

export default Header