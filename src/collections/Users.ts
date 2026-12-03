import type { Access, CollectionConfig, PayloadRequest } from 'payload'
import { JWTAuthentication } from 'payload'

export const cms = ({ req }: { req: PayloadRequest }): boolean => req.user?.collection === 'admins'
export const staff = ({ req }: { req: PayloadRequest }): boolean =>
  req.user?.collection === 'admins' ||
  (req.user?.collection === 'users' && req.user.role === 'admin')
export const owned: Access = ({ req }) =>
  staff({ req }) === true ? true :
    req.user?.collection === 'users' ? { student: { equals: req.user.id } } : false

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 604800,
    strategies: [{
      name: 'roots-app-jwt',
      authenticate: async (args) => {
        const authorization = args.headers.get('Authorization')
        if (!authorization) return { user: null }
        const isolatedHeaders = new Headers({ Authorization: authorization, DisableAutologin: 'true' })
        const result = await JWTAuthentication({ ...args, headers: isolatedHeaders })
        return result.user?.collection === 'users' ? result : { user: null }
      },
    }],
  },
  admin: { useAsTitle: 'name', group: 'Learning community' },
  access: {
    admin: () => false,
    create: () => true,
    read: ({ req }) => staff({ req }) === true ? true :
      req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false,
    update: ({ req }) => cms({ req }) === true ? true :
      req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false,
    delete: cms,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 80 },
    {
      name: 'role', type: 'select', options: ['student', 'admin'], defaultValue: 'student',
      saveToJWT: true, access: { create: cms, update: cms },
    },
    { name: 'animations', type: 'checkbox', defaultValue: true },
    { name: 'reminders', type: 'checkbox', defaultValue: false },
  ],
}
