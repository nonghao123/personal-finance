// ========== 交易列表容器组件 ==========
// 职责：接收一个 transactions 数组，渲染出 N 个 TransactionItem
// 注意：它不"拥有"数据，只是"展示"数据 —— 数据从父组件来

// 引入类型和子组件
import type { Transaction } from '../types'
import TransactionItem from './TransactionItem'

// props 定义：数据 + 删除回调（都是父组件传进来）
interface TransactionListProps {
  transactions: Transaction[]              // 交易列表
  onDelete: (id: string) => void           // 删除回调
}

// 组件本体
function TransactionList({ transactions, onDelete }: TransactionListProps) {
  // 空列表的处理：直接 return，不渲染列表
  if (transactions.length === 0) {
    return (
      <p
        style={{
          textAlign: 'center',
          color: '#9ca3af',
          marginTop: '40px',
          fontSize: '14px',
        }}
      >
        📝 还没有任何交易记录
        <br />
        <span style={{ fontSize: '12px' }}>在上方表单添加第一笔吧</span>
      </p>
    )
  }

  // 正常情况：渲染列表
  return (
    <div>
      {transactions.map((t) => (
        <TransactionItem
          key={t.id}
          transaction={t}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

export default TransactionList