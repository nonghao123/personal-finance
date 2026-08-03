// ========== 番茄钟页面（最终稳定版）============
// 用 useState 存所有需要 render 的数据
// 用 useRef 只存"防重复"的标志
import { useState, useEffect, useMemo, useRef } from 'react'
import { nanoid } from 'nanoid'
import dayjs from 'dayjs'
import { usePomodoro } from '../contexts/PomodoroContext'
import type { PomodoroRecord } from '../types/pomodoro'
import { formatDuration } from '../utils/format'
import {
  Play, Pause, RotateCcw, CheckCircle2, Timer, History,
  Flame, Clock, Target, Trash2, Calendar,
} from 'lucide-react'
import styles from './Pomodoro.module.css'





const DEFAULT_MIN = 0
const DEFAULT_SEC = 0
const DEFAULT_MS = 0







function Pomodoro() {
  const { records, addRecord, clearRecords } = usePomodoro()




  // ========== 用户选的时长 ==========
  const [selectedMin, setSelectedMin] = useState(DEFAULT_MIN)
  const [selectedSec, setSelectedSec] = useState(DEFAULT_SEC)
  const [selectedMs, setSelectedMs] = useState(DEFAULT_MS)




  // 总时长（派生计算）
  const totalMs = selectedMin * 60 * 1000 + selectedSec * 1000 + selectedMs




  // ========== 状态（全部 useState）==========
  const [state, setState] = useState<'idle' | 'running' | 'paused'>('idle')
  const [remaining, setRemaining] = useState<number>(totalMs)
  // 当前 session 的总时长（开始时设置，render 期间能读）
  const [sessionTotal, setSessionTotal] = useState<number>(totalMs)





  // ========== 用 ref 存"防重复"标志 + session 总时长 + addRecord ==========
  const hasLoggedRef = useRef(false)
  const sessionTotalRef = useRef<number>(totalMs)
  const addRecordRef = useRef(addRecord)
  useEffect(() => {
    addRecordRef.current = addRecord
  }, [addRecord])







  // ========== 播放声音 ==========
  const playSound = () => {
    try {
      const AudioCtx = window.AudioContext
        || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const audioCtx = new AudioCtx()
      const oscillator = audioCtx.createOscillator()
      const gainNode = audioCtx.createGain()
      oscillator.connect(gainNode)
      gainNode.connect(audioCtx.destination)
      oscillator.frequency.value = 880
      oscillator.type = 'sine'
      gainNode.gain.value = 0.3
      oscillator.start()
      oscillator.stop(audioCtx.currentTime + 0.5)
    } catch (err) {
      console.warn('无法播放声音:', err)
    }
  }













  // ========== 倒计时：只依赖 state ==========
  useEffect(() => {
    if (state !== 'running') return

    hasLoggedRef.current = false  // 启动时清标志

    const intervalId = window.setInterval(() => {
      setRemaining((prev) => {
        const next = Math.max(0, prev - 33)

        // 完成时：加记录（用 ref 里的 sessionTotal + addRecord）
        if (next === 0 && !hasLoggedRef.current) {
          hasLoggedRef.current = true
          const newRecord: PomodoroRecord = {
            id: nanoid(),
            duration: Math.floor(sessionTotalRef.current / 1000),  // 存秒（精确到秒）
            startedAt: new Date().toISOString(),
            finishedAt: new Date().toISOString(),
          }
          addRecordRef.current(newRecord)
          playSound()
          // 延迟切回 idle 并完全重置（select 也回到默认 0 分钟）
          setTimeout(() => {
            sessionTotalRef.current = DEFAULT_MIN * 60 * 1000
            setSessionTotal(DEFAULT_MIN * 60 * 1000)
            setSelectedMin(DEFAULT_MIN)
            setSelectedSec(DEFAULT_SEC)
            setSelectedMs(DEFAULT_MS)
            setRemaining(DEFAULT_MIN * 60 * 1000)
            setState('idle')
          }, 300)
        }
        return next
      })
    }, 33)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [state])  // 不依赖 addRecord，避免 context 重建导致 effect 重复触发













  // ========== 操作函数 ==========
  const handleStart = () => {
    if (state === 'running') return
    sessionTotalRef.current = totalMs  // 同步存到 ref
    setSessionTotal(totalMs)
    setRemaining(totalMs)
    setState('running')
  }

  const handlePause = () => {
    if (state !== 'running') return
    setState('paused')
  }

  const handleResume = () => {
    if (state !== 'paused') return
    setState('running')
  }

  const handleReset = () => {
    sessionTotalRef.current = DEFAULT_MIN * 60 * 1000
    setSessionTotal(DEFAULT_MIN * 60 * 1000)
    setState('idle')
    setSelectedMin(DEFAULT_MIN)
    setSelectedSec(DEFAULT_SEC)
    setSelectedMs(DEFAULT_MS)
    setRemaining(DEFAULT_MIN * 60 * 1000)
  }













  // ========== 改 select 时实时更新 ==========
  const updateMin = (v: number) => {
    setSelectedMin(v)
    if (state === 'idle') {
      setRemaining(v * 60 * 1000 + selectedSec * 1000 + selectedMs)
    }
  }
  const updateSec = (v: number) => {
    setSelectedSec(v)
    if (state === 'idle') {
      setRemaining(selectedMin * 60 * 1000 + v * 1000 + selectedMs)
    }
  }
  const updateMs = (v: number) => {
    setSelectedMs(v)
    if (state === 'idle') {
      setRemaining(selectedMin * 60 * 1000 + selectedSec * 1000 + v)
    }
  }











  // ========== 统计数据 ==========
  const stats = useMemo(() => {
    const today = dayjs()
    const todayRecords = records.filter(r => dayjs(r.finishedAt).isSame(today, 'day'))
    const todayCount = todayRecords.length
    const todaySeconds = todayRecords.reduce((sum, r) => sum + r.duration, 0)

    const days = new Set(records.map(r => dayjs(r.finishedAt).format('YYYY-MM-DD')))
    const streakDays = days.size

    return { todayCount, todaySeconds, streakDays }
  }, [records])











  // ========== 格式化时间 ==========
  const totalSeconds = Math.floor(remaining / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const millis = remaining % 1000
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`












  // ========== 圆环参数：用 sessionTotal ==========
  const ringTotal = sessionTotal > 0 ? sessionTotal : totalMs
  const radius = 110
  const circumference = 2 * Math.PI * radius
  const progress = ringTotal > 0
    ? ((ringTotal - remaining) / ringTotal) * circumference
    : 0












  return (
    <div>
      {/* ========== 1. Hero 3 卡统计 ========== */}
      <div className={styles.statGrid}>
        <div className={styles.statCardAmber}>
          <Flame size={24} color="#f59e0b" className={styles.statIcon} />
          <div className={styles.statLabelAmber}>今日完成</div>
          <div className={styles.statValueAmber}>{stats.todayCount}</div>
        </div>
        <div className={styles.statCardBlue}>
          <Clock size={24} color="#3b82f6" className={styles.statIcon} />
          <div className={styles.statLabelBlue}>专注时长</div>
          <div className={styles.statValueBlue}>
            {formatDuration(stats.todaySeconds)}
          </div>
        </div>
        <div className={styles.statCardGreen}>
          <Target size={24} color="#10b981" className={styles.statIcon} />
          <div className={styles.statLabelGreen}>活跃天数</div>
          <div className={styles.statValueGreen}>{stats.streakDays}</div>
        </div>
      </div>











      {/* ========== 2. 圆环倒计时主体 ========== */}
      <div className={styles.ringCard}>
        <div className={styles.statusLine}>
          <Timer size={16} />
          {state === 'running' ? '🔥 专注中...' :
           state === 'paused' ? '⏸ 已暂停' :
           '准备开始'}
        </div>








        <div className={styles.ringWrap}>
          <svg width="260" height="260" className={styles.ringSvg}>
            <circle cx="130" cy="130" r={radius} fill="none" stroke="var(--bg-color)" strokeWidth="12" />
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              stroke={state === 'running' ? '#ef4444' : '#3b82f6'}
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - progress}
              strokeLinecap="round"
              className={styles.ringProgress}
            />
          </svg>
          <div className={styles.ringCenter}>
            <div className={`${styles.timer} ${state === 'running' ? styles.timerRunning : ''}`}>
              {display}
            </div>
            <div className={styles.timerHint}>
              {state === 'running' ? '💪 保持专注' :
               state === 'paused' ? '☕ 休息一下' :
               '🎯 准备就绪'}
            </div>
          </div>
        </div>





 
        {state === 'idle' && (
          <div className={styles.selectRow}>
            <select
              value={selectedMin}
              onChange={(e) => updateMin(Number(e.target.value))}
              className={styles.selectInput}
            >
              {Array.from({ length: 60 }, (_, i) => (
                <option key={i} value={i}>{i} 分</option>
              ))}
            </select>


            <span className={styles.selectSep}>:</span>
            <select
              value={selectedSec}
              onChange={(e) => updateSec(Number(e.target.value))}
              className={styles.selectInput}
            >
              {Array.from({ length: 60 }, (_, i) => (
                <option key={i} value={i}>{i} 秒</option>
              ))}
            </select>
            <span className={styles.selectSep}>.</span>


            <select
              value={selectedMs}
              onChange={(e) => updateMs(Number(e.target.value))}
              className={styles.selectInput}
            >
              {Array.from({ length: 100 }, (_, i) => (
                <option key={i} value={i * 10}>{String(i * 10).padStart(3, '0')}</option>
              ))}
            </select>
          </div>
        )}






        <div className={styles.buttonRow}>
          {state === 'idle' && (
            <button onClick={handleStart} className={styles.btnPrimary}>
              <Play size={18} /> 开始专注
            </button>
          )}
          {state === 'running' && (
            <>
              <button onClick={handlePause} className={styles.btnSecondary}>
                <Pause size={18} /> 暂停
              </button>
              <button onClick={handleReset} className={styles.btnGhost}>
                <RotateCcw size={18} /> 重置
              </button>
            </>
          )}
          {state === 'paused' && (
            <>
              <button onClick={handleResume} className={styles.btnPrimary}>
                <Play size={18} /> 继续
              </button>
              <button onClick={handleReset} className={styles.btnSecondary}>
                <RotateCcw size={18} /> 重置
              </button>
            </>
          )}
        </div>
      </div>






      {/* ========== 3. 历史记录卡片 ========== */}
      <div className={styles.historyCard}>
        <div className={styles.historyHeader}>
          <div className={styles.historyTitle}>
            <History size={16} />
            专注记录
          </div>
          {records.length > 0 && (
            <button
              onClick={() => {
                if (confirm('确定清空所有专注记录？')) clearRecords()
              }}
              className={styles.clearButton}
            >
              <Trash2 size={12} /> 清空
            </button>
          )}
        </div>

        {records.length === 0 ? (
          <div className={styles.historyEmpty}>
            <div className={styles.historyEmptyIcon}>🎯</div>
            <div className={styles.historyEmptyText}>还没有专注记录，开始第一次番茄钟吧！</div>
          </div>
        ) : (
          <div className={styles.historyGrid}>
            {records.slice(0, 12).map((r) => (
              <div key={r.id} className={styles.historyItem}>
                <div className={styles.historyItemDate}>
                  <Calendar size={10} />
                  {dayjs(r.finishedAt).format('MM-DD')}
                </div>
                <div className={styles.historyItemValue}>
                  <CheckCircle2 size={14} />
                  {formatDuration(r.duration)}
                </div>
                <div className={styles.historyItemTime}>
                  {dayjs(r.finishedAt).format('HH:mm')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {records.length > 0 && (
        <div className={styles.footer}>
          {stats.todayCount === 0 ? (
            <>🍅 今天还没开始专注，去做一件事吧！</>
          ) : stats.todayCount < 4 ? (
            <>💪 今日已完成 {stats.todayCount} 个番茄，再接再厉！</>
          ) : (
            <>🔥 今日已完成 {stats.todayCount} 个番茄，太强了！</>
          )}
        </div>
      )}
    </div>
  )
}

export default Pomodoro
