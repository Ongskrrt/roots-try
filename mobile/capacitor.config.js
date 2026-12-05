const url = process.env.APP_URL
if (!url) throw new Error('Set APP_URL to the deployed https:// address of the Roots server.')

module.exports = {
  appId: 'com.roots.learning',
  appName: 'Roots',
  webDir: 'www',
  server: {
    url,
    cleartext: false,
    allowNavigation: [new URL(url).host],
  },
}
