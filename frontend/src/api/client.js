export const API_BASE =
  import.meta.env.VITE_API_URL ||
  'http://localhost/Hotel-Booking-Management-System/backend/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `HTTP ${response.status}`)
  }

  return response.json()
}

export const api = {
  getRooms: () => request('/rooms'),
  updateRoomStatus: (roomId, status) =>
    request(`/rooms/${roomId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ Status: status }),
    }),
  createRoom: (payload) =>
    request('/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getReservations: () => request('/reservations'),
  createReservation: (payload) =>
    request('/reservations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

      uploadRoomImage: async (roomId, file) => {
    const body = new FormData()
    body.append('image', file)
    const res = await fetch(`${API_BASE}/rooms/${roomId}/image`, { method: 'POST', body })
    if (!res.ok) throw new Error(await res.text())
  },
}