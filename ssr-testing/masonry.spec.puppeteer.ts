import path from 'node:path'
import { createSSRApp } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { expect, it } from 'vitest'
import puppeteer from 'puppeteer'
import ElementPlus from '../dist/element-plus'

it('resizes masonry columns and reflows items when their content wraps', async () => {
  const template = `
    <el-masonry :columns="2" :gutter="[10, 8]" :items="[0, 30, 10]">
      <template #default="{ item }">
        <div v-if="item" :style="{ height: item + 'px' }"></div>
        <div v-else style="display: flex; flex-wrap: wrap">
          <span v-for="i in 2" :key="i" style="width: 80px; height: 20px"></span>
        </div>
      </template>
    </el-masonry>
  `
  const html = await renderToString(createSSRApp({ template }).use(ElementPlus))
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })
  try {
    const page = await browser.newPage()
    await page.setContent(
      `<!doctype html><main style="width:410px">${html}</main>`
    )
    await page.addStyleTag({
      path: path.resolve('dist/element-plus/dist/index.css'),
    })
    await page.addScriptTag({
      path: path.resolve('node_modules/vue/dist/vue.global.prod.js'),
    })
    await page.addScriptTag({
      path: path.resolve('dist/element-plus/dist/index.full.min.js'),
    })
    await page.addScriptTag({
      content: `Vue.createSSRApp({ template: ${JSON.stringify(template)} }).use(ElementPlus).mount('main')`,
    })

    const positions = () =>
      page.$$eval('.el-masonry__item', (items) =>
        items.map((item) => {
          const { left, top, width } = getComputedStyle(item)
          return [left, top, width].map(Number.parseFloat)
        })
      )
    const resize = (width: number) =>
      page.$eval(
        'main',
        (el, width) => {
          el.style.width = `${width}px`
        },
        width
      )

    await expect.poll(positions).toEqual([
      [0, 0, 200],
      [210, 0, 200],
      [0, 28, 200],
    ])

    await resize(351)
    expect((await positions())[1]).toEqual([180.5, 0, 170.5])

    await resize(210)
    await expect.poll(positions).toEqual([
      [0, 0, 100],
      [110, 0, 100],
      [110, 38, 100],
    ])

    await resize(5)
    expect((await positions())[1]).toEqual([10, 0, 0])
  } finally {
    await browser.close()
  }
})
