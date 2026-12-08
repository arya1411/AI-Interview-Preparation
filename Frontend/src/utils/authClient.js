import { createAuthClient } from 'better-auth/client'
import { BASE_URL } from './apiPath'

export const authClient = createAuthClient({
  baseURL: BASE_URL || window.location.origin,
  fetchOptions: { credentials: 'include' },
})
