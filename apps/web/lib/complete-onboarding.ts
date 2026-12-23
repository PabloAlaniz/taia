import { api } from '@/lib/api'

/**
 * Records that the onboarding is done. Never rejects: a failed request must not
 * keep the person out of the board. If it wasn't recorded, the onboarding shows
 * again on the next load.
 */
export async function completeOnboarding(): Promise<void> {
  try {
    const { ok } = await api.onboarding.complete()
    if (!ok) throw new Error('the server refused the request')
  } catch (error) {
    console.error('Failed to record the onboarding as complete:', error)
  }
}
