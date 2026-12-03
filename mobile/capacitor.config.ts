import type { CapacitorConfig } from '@capacitor/cli'

const url = process.env.APP_URL
if (!url) throw new Error('Set APP_URL to the deployed https:// address of the Roots server.')

const config: CapacitorConfig = {
  appId: 'com.roots.learning',
  appName: 'Roots',
  webDir: 'www',
  server: {
    url,
    cleartext: false,
    allowNavigation: [new URL(url).host],
  },
}

export default config
