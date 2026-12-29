export const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `HTTP ${response.status}`)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export const api = {
  getRooms: () => request('/rooms'),
  createRoom: (payload) =>
    request('/rooms', { method: 'POST', body: JSON.stringify(payload) }),
  updateRoom: (id, payload) =>
    request(`/rooms/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateRoomStatus: (roomId, status) =>
    request(`/rooms/${roomId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ Status: status }),
    }),
  deleteRoom: (id) => request(`/rooms/${id}`, { method: 'DELETE' }),
  uploadRoomImage: (roomId, file) => {
    const body = new FormData()
    body.append('image', file)
    return request(`/rooms/${roomId}/image`, { method: 'POST', body })
  },
  getReservations: () => request('/reservations'),
  createReservation: (payload) =>
    request('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  getPayments: () => request('/payments'),
  markPaymentPaid: (paymentId, referenceCode = null) =>
    request('/payments', {
      method: 'PATCH',
      body: JSON.stringify({ payment_id: paymentId, reference_code: referenceCode }),
    }),
}

export const reservationsApi = {
  list: (status = '') =>
    request(`/reservations${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  create: (payload) =>
    request('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  updateStatus: (id, status) =>
    request(`/reservations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}

export const servicesApi = {
  list: () => request('/services'),
  uploadImage: (id, file) => {
    const formData = new FormData()
    formData.append('image', file)
    return request(`/services/${id}/image`, { method: 'POST', body: formData })
  },
}