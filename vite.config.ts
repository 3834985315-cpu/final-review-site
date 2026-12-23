import { defineConfig } from 'vite'
const [owner, repo] = (process.env.GITHUB_REPOSITORY || '').split('/')
export default defineConfig({
  base:
    process.env.SITE_BASE ||
    (process.env.GITHUB_ACTIONS &&
    repo &&
    repo.toLowerCase() !== owner.toLowerCase() + '.github.io'
      ? '/' + repo + '/'
      : '/'),
  define: {
    __REPO__: JSON.stringify(
      process.env.VITE_REPOSITORY ||
        process.env.GITHUB_REPOSITORY ||
        '3834985315-cpu/final-review-site',
    ),
  },
})
