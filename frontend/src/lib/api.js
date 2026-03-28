const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 

export const auditUrl = async (url) => {
  const response = await fetch(`${API_BASE_URL}/api/audit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    throw new Error(payload.error || 'Audit request failed.')
  }

  return response.json()
}
