import 'server-only'
import { cookies } from 'next/headers'
import { getPayloadClient } from './payload'
import { JWTAuthentication } from 'payload'

export function createAppAuth(collection: 'users') {
  const cookieOptions = {
    httpOnly: true, secure: true, sameSite: 'none' as const,
    path: '/', maxAge: 604800,
  }
  return {
    async currentUser() {
      const token = (await cookies()).get('app-session')?.value
      if (!token) return null
      const payload = await getPayloadClient()
      const isolated = new Headers({ Authorization: `JWT ${token}`, DisableAutologin: 'true' })
      const primary = await payload.auth({ headers: isolated })
      const { user } = primary.user ? primary : await JWTAuthentication({ headers: isolated, payload })
      return user?.collection === collection ? user : null
    },
    async login(email: string, password: string) {
      const payload = await getPayloadClient()
      const result = await payload.login({ collection, data: { email, password } })
      if (!result.token) throw new Error('Unable to sign in.')
      ;(await cookies()).set('app-session', result.token, cookieOptions)
      return result.user
    },
    async logout() {
      ;(await cookies()).set('app-session', '', { ...cookieOptions, maxAge: 0 })
    },
  }
}

export const appAuth = createAppAuth('users')
