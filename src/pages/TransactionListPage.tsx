// ========== 交易列表页 ==========
// 就是把原来的 AddForm + TransactionList 搬过来

import AddForm from '../components/AddForm'
import TransactionList from '../components/TransactionList'
import { useTransactions } from '../contexts/TransactionsContext.tsx'

function TransactionListPage() {
  const { transactions, addTransaction, deleteTransaction } = useTransactions()

  return (
    <div>
      <AddForm onAdd={addTransaction} />
      <TransactionList
        transactions={transactions}
        onDelete={deleteTransaction}
      />
    </div>
  )
}

export default TransactionListPage