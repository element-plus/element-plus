import consola from 'consola'
import { REPO_BRANCH, REPO_PATH } from '@element-plus/build-constants'
import { docsDirName } from '@element-plus/build-utils'
import { languages } from '../utils/lang.ts'
import { features } from './features.ts'
import { head } from './head.ts'
import { nav } from './nav.ts'
import { mdPlugin } from './plugins.ts'
import { sidebars } from './sidebars.ts'
import { getViteConfig } from './vite.ts'

import type { UserConfig } from 'vitepress'

const buildTransformers = () => {
  const transformer = () => {
    return {
      props: [],
      needRuntime: true,
    }
  }

  const transformers = {}
  const directives = [
    'infinite-scroll',
    'loading',
    'popover',
    'click-outside',
    'repeat-click',
    'trap-focus',
    'mousewheel',
    'resize',
  ]
  directives.forEach((k) => {
    transformers[k] = transformer
  })

  return transformers
}

consola.debug(`DOC_ENV: ${process.env.DOC_ENV}`)

const locales = {}
languages.forEach((lang) => {
  // NOTE: VitePress matches the locale by building the regex `^/${key}/`
  // against the page path, so the key must not start with a slash.
  // A key like `/zh-CN` never matches, which makes every page fall back to
  // the root locale and renders `<html lang="en-US">` for all languages.
  // That breaks i18n/SEO metadata and makes the Algolia DocSearch crawler
  // tag all records as `language: en-US`, so searching on non-English docs
  // returns no results (see #25190).
  locales[lang] = {
    label: lang,
    lang,
  }
})

const setupConfig = (configEnv) => {
  const config: UserConfig<any> = {
    title: 'Element Plus',
    description: 'A Vue 3 based component library for designers and developers',
    lastUpdated: true,
    head,
    themeConfig: {
      repo: REPO_PATH,
      docsBranch: REPO_BRANCH,
      docsDir: docsDirName,

      editLinks: true,
      editLinkText: 'Edit this page on GitHub',

      logo: '/images/element-plus-logo.svg',
      logoSmall: '/images/element-plus-logo-small.svg',
      sidebars,
      nav,
      agolia: {
        apiKey: '99caf32e743ba77d78b095b763b8e380',
        appId: 'ZM3TI8AKL4',
      },
      features,
      langs: languages,
    },
    cleanUrls: true,
    sitemap: {
      hostname: 'https://element-plus.org',
    },
    locales,
    vite: getViteConfig(configEnv),
    markdown: {
      config: (md) => mdPlugin(md),
    },
    vue: {
      template: {
        compilerOptions: {
          hoistStatic: false,
          directiveTransforms: buildTransformers(),
        },
      },
    },

    postRender(context) {
      // Inject the teleport markup
      if (context.teleports) {
        const body = Object.entries(context.teleports).reduce(
          (all, [key, value]) => {
            if (key.startsWith('#el-popper-container-')) {
              return `${all}<div id="${key.slice(1)}">${value}</div>`
            }
            return all
          },
          context.teleports.body || ''
        )

        context.teleports = { ...context.teleports, body }
      }

      return context
    },
  }

  return config
}

export default setupConfig
