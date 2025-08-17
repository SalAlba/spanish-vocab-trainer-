// src/hooks/useTimer.js
import { useState, useEffect, useRef } from 'react'

export function useTimer(initialTime = 0, autoStart = false) {
    const [time, setTime] = useState(initialTime)
    const [isRunning, setIsRunning] = useState(autoStart)
    const intervalRef = useRef(null)
    const startTimeRef = useRef(null)

    useEffect(() => {
        if (isRunning) {
            startTimeRef.current = Date.now() - time
            intervalRef.current = setInterval(() => {
                setTime(Date.now() - startTimeRef.current)
            }, 10) // Update every 10ms for smooth display
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
                intervalRef.current = null
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
            }
        }
    }, [isRunning])

    const start = () => {
        if (!isRunning) {
            setIsRunning(true)
        }
    }

    const stop = () => {
        setIsRunning(false)
    }

    const reset = (newTime = 0) => {
        setTime(newTime)
        setIsRunning(false)
        startTimeRef.current = null
    }

    const pause = () => {
        setIsRunning(false)
    }

    const resume = () => {
        if (!isRunning) {
            setIsRunning(true)
        }
    }

    const lap = () => {
        return time
    }

    // Format time as MM:SS.ms
    const formatTime = (ms = time) => {
        const totalSeconds = Math.floor(ms / 1000)
        const minutes = Math.floor(totalSeconds / 60)
        const seconds = totalSeconds % 60
        const milliseconds = Math.floor((ms % 1000) / 10)

        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
    }

    // Format time as readable string
    const formatTimeReadable = (ms = time) => {
        const totalSeconds = Math.floor(ms / 1000)
        const hours = Math.floor(totalSeconds / 3600)
        const minutes = Math.floor((totalSeconds % 3600) / 60)
        const seconds = totalSeconds % 60

        if (hours > 0) {
            return `${hours}h ${minutes}m ${seconds}s`
        } else if (minutes > 0) {
            return `${minutes}m ${seconds}s`
        } else {
            return `${seconds}s`
        }
    }

    return {
        time,
        isRunning,
        start,
        stop,
        reset,
        pause,
        resume,
        lap,
        formatTime,
        formatTimeReadable
    }
}