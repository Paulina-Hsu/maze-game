import { useCallback, useEffect, useState } from 'react'
import './App.css'

type Direction = 'up' | 'down' | 'left' | 'right'

type Level = {
  map: string[]
  start: { row: number; col: number }
  end: { row: number; col: number }
}

type BestRecord = {
  // null 代表尚未建立紀錄
  bestTime: number | null
  bestSteps: number | null
}

const LEVELS: Level[] = [
  {
    map: [
      '###########',
      '#S.......E#',
      '#.#####.#.#',
      '#.....#.#.#',
      '#.###.#.#.#',
      '#.....#...#',
      '###########',
    ],
    start: { row: 1, col: 1 },
    end: { row: 1, col: 8 },
  },
  {
    map: [
      '###########',
      '#S...#...E#',
      '#.#.#.#.#.#',
      '#.#.#...#.#',
      '#...#.###.#',
      '#.#.....#.#',
      '###########',
    ],
    start: { row: 1, col: 1 },
    end: { row: 1, col: 8 },
  },
  {
    map: [
      '###########',
      '#S.#...E..#',
      '#.#.###.#.#',
      '#...#...#.#',
      '###.#.#.#.#',
      '#.....#...#',
      '###########',
    ],
    start: { row: 1, col: 1 },
    end: { row: 1, col: 6 },
  },
]

const STORAGE_KEY = 'maze-game-best-records'

const defaultRecords = (): BestRecord[] =>
  LEVELS.map(() => ({
    bestTime: null,
    bestSteps: null,
  }))

const loadBestRecords = (): BestRecord[] => {
  if (typeof window === 'undefined') {
    return defaultRecords()
  }

  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return defaultRecords()

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return defaultRecords()

    return LEVELS.map((_, index) => {
      const item = parsed[index]
      if (!item || typeof item !== 'object') return { bestTime: null, bestSteps: null }

      const bestTime =
        typeof item.bestTime === 'number' && Number.isFinite(item.bestTime) ? item.bestTime : null
      const bestSteps =
        typeof item.bestSteps === 'number' && Number.isFinite(item.bestSteps)
          ? item.bestSteps
          : null

      return { bestTime, bestSteps }
    })
  } catch {
    return defaultRecords()
  }
}

const saveBestRecords = (records: BestRecord[]) => {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

const formatRecordValue = (value: number | null, unit: string) => {
  return value === null ? '尚無紀錄' : `${value} ${unit}`
}

export default function App() {
  const totalLevels = LEVELS.length
  const [currentLevel, setCurrentLevel] = useState(0)
  const level = LEVELS[currentLevel]

  // 玩家的座標
  const [playerPos, setPlayerPos] = useState(level.start)

  // 遊戲狀態
  const [steps, setSteps] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(true)
  const [levelPassed, setLevelPassed] = useState(false)
  const [allLevelsCompleted, setAllLevelsCompleted] = useState(false)
  const [finishSteps, setFinishSteps] = useState(0)
  const [finishSeconds, setFinishSeconds] = useState(0)
  const [showNewRecord, setShowNewRecord] = useState(false)

  // 每關最佳紀錄
  const [bestRecords, setBestRecords] = useState<BestRecord[]>(() => loadBestRecords())

  const rows = level.map.length
  const cols = level.map[0].length
  const currentBest = bestRecords[currentLevel] ?? { bestTime: null, bestSteps: null }

  // 遊戲計時器，每秒累加
  useEffect(() => {
    if (!isRunning) return

    const timer = window.setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [isRunning])

  // 重置目前關卡：回起點、步數與時間歸零
  const resetCurrentLevel = useCallback(() => {
    setPlayerPos(level.start)
    setSteps(0)
    setSeconds(0)
    setFinishSteps(0)
    setFinishSeconds(0)
    setLevelPassed(false)
    setShowNewRecord(false)
    setIsRunning(true)
  }, [level])

  // 換關或回到第一關時同步重置
  useEffect(() => {
    setBestRecords(loadBestRecords())
    resetCurrentLevel()
  }, [currentLevel, resetCurrentLevel])

  // 判斷是否可以走到目標格
  const canMoveTo = useCallback(
    (row: number, col: number) => {
      if (row < 0 || col < 0 || row >= rows || col >= cols) return false
      return level.map[row][col] !== '#'
    },
    [level, rows, cols]
  )

  // 一步移動邏輯：支援鍵盤和手機按鈕
  const movePlayer = useCallback(
    (direction: Direction) => {
      if (levelPassed || allLevelsCompleted || !isRunning) return

      let nextRow = playerPos.row
      let nextCol = playerPos.col

      if (direction === 'up') {
        nextRow -= 1
      } else if (direction === 'down') {
        nextRow += 1
      } else if (direction === 'left') {
        nextCol -= 1
      } else {
        nextCol += 1
      }

      if (!canMoveTo(nextRow, nextCol)) return

      const nextSteps = steps + 1
      const isEnd = nextRow === level.end.row && nextCol === level.end.col

      setPlayerPos({ row: nextRow, col: nextCol })
      setSteps(nextSteps)

      if (isEnd) {
        const isNewTime =
          currentBest.bestTime === null || seconds < currentBest.bestTime
        const isNewSteps =
          currentBest.bestSteps === null || nextSteps < currentBest.bestSteps

        if (isNewTime || isNewSteps) {
          const updatedRecords = [...bestRecords]
          updatedRecords[currentLevel] = {
            bestTime: isNewTime || currentBest.bestTime === null ? seconds : currentBest.bestTime,
            bestSteps: isNewSteps || currentBest.bestSteps === null ? nextSteps : currentBest.bestSteps,
          }

          setBestRecords(updatedRecords)
          saveBestRecords(updatedRecords)
          setShowNewRecord(true)
        } else {
          setShowNewRecord(false)
        }

        setFinishSteps(nextSteps)
        setFinishSeconds(seconds)
        setLevelPassed(true)
        setIsRunning(false)

        if (currentLevel === totalLevels - 1) {
          setAllLevelsCompleted(true)
        }
      }
    },
    [
      allLevelsCompleted,
      canMoveTo,
      currentBest.bestSteps,
      currentBest.bestTime,
      bestRecords,
      currentLevel,
      isRunning,
      level,
      levelPassed,
      playerPos,
      rows,
      cols,
      seconds,
      steps,
      totalLevels,
    ]
  )

  // 鍵盤控制：方向鍵 + WASD
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (key === 'arrowup' || key === 'w') {
        event.preventDefault()
        movePlayer('up')
      } else if (key === 'arrowdown' || key === 's') {
        event.preventDefault()
        movePlayer('down')
      } else if (key === 'arrowleft' || key === 'a') {
        event.preventDefault()
        movePlayer('left')
      } else if (key === 'arrowright' || key === 'd') {
        event.preventDefault()
        movePlayer('right')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [movePlayer])

  const handleRestartLevel = () => {
    resetCurrentLevel()
  }

  const handleNextLevel = () => {
    if (currentLevel < totalLevels - 1) {
      setCurrentLevel((prev) => prev + 1)
    }
  }

  const handleRestartAll = () => {
    setAllLevelsCompleted(false)
    setCurrentLevel(0)
  }

  const statusText = allLevelsCompleted
    ? '全部關卡完成！你已全部通關 🎉'
    : levelPassed
      ? `恭喜過關！第 ${currentLevel + 1} 關完成，步數 ${finishSteps} 步，時間 ${finishSeconds} 秒`
      : '使用方向鍵、WASD 或下方按鈕，朝著終點前進！'

  return (
    <main className="game-page">
      <section className="game-card">
        <header className="game-header">
          <h1>迷宮闖關遊戲</h1>
          <p className="subtitle">使用方向鍵、WASD 或下方方向按鈕移動角色</p>
          <p className="level-title">
            目前關卡：第 {currentLevel + 1} 關 / 共 {totalLevels} 關
          </p>
        </header>

        <section className="stats-panel" aria-live="polite">
          <div className="stat-card">
            <span>計時器</span>
            <strong>{seconds} 秒</strong>
          </div>
          <div className="stat-card">
            <span>步數</span>
            <strong>{steps} 步</strong>
          </div>
          <div className="stat-card">
            <span>本關最佳時間</span>
            <strong>{formatRecordValue(currentBest.bestTime, '秒')}</strong>
          </div>
          <div className="stat-card">
            <span>本關最少步數</span>
            <strong>{formatRecordValue(currentBest.bestSteps, '步')}</strong>
          </div>
        </section>

        <p className={`status ${levelPassed ? 'status-pass' : ''}`}>{statusText}</p>
        {showNewRecord && !allLevelsCompleted && (
          <p className="new-record">新紀錄！</p>
        )}
        {allLevelsCompleted && (
          <p className="new-record">全部關卡完成</p>
        )}

        <div
          className="maze-grid"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
          aria-label={`第 ${currentLevel + 1} 關迷宮地圖`}
        >
          {level.map.map((row, rowIndex) =>
            row.split('').map((cell, colIndex) => {
              const isPlayer = playerPos.row === rowIndex && playerPos.col === colIndex
              const isStart = level.start.row === rowIndex && level.start.col === colIndex
              const isEnd = level.end.row === rowIndex && level.end.col === colIndex
              const classes = ['maze-cell']

              if (cell === '#') {
                classes.push('wall')
              } else {
                classes.push('road')
              }

              if (isPlayer) {
                classes.push('player')
              } else if (isEnd) {
                classes.push('end')
              } else if (isStart) {
                classes.push('start')
              }

              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={classes.join(' ')}
                  aria-label={
                    cell === '#'
                      ? '牆壁'
                      : isEnd
                        ? '終點'
                        : isStart
                          ? '起點'
                          : '道路'
                  }
                >
                  {isPlayer ? '🙂' : isStart ? '🚩' : isEnd ? '🏁' : ''}
                </div>
              )
            })
          )}
        </div>

        <section className="actions" aria-label="遊戲控制">
          <button type="button" className="secondary-btn" onClick={handleRestartLevel}>
            重新開始本關
          </button>

          {levelPassed && !allLevelsCompleted && (
            <button type="button" className="primary-btn" onClick={handleNextLevel}>
              下一關
            </button>
          )}

          {allLevelsCompleted && (
            <button type="button" className="primary-btn" onClick={handleRestartAll}>
              重新開始全部關卡
            </button>
          )}
        </section>

        <section className="mobile-controls" aria-label="手機方向按鈕" role="group">
          <div className="dpad-row dpad-up">
            <button type="button" className="control-btn" onClick={() => movePlayer('up')}>
              上
            </button>
          </div>
          <div className="dpad-row">
            <button type="button" className="control-btn" onClick={() => movePlayer('left')}>
              左
            </button>
            <button type="button" className="control-btn" onClick={() => movePlayer('down')}>
              下
            </button>
            <button type="button" className="control-btn" onClick={() => movePlayer('right')}>
              右
            </button>
          </div>
        </section>
      </section>
    </main>
  )
}
