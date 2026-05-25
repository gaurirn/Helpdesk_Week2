/**
 * Custom hook for fetching the full analytics summary.
 */
import { useState, useEffect } from 'react'
import { analyticsApi } from '../services/api'

export function useAnalytics() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  useEffect(() => {
    analyticsApi.getSummary()
      .then(setData)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return { data, loading, error }
}
