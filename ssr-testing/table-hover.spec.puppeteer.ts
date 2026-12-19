import { readFile } from 'node:fs/promises'
import { afterAll, beforeAll, expect, it } from 'vitest'
import puppeteer from 'puppeteer'

import type { Browser } from 'puppeteer'

let browser: Browser
let css: string

beforeAll(async () => {
  const themeDir = new URL('../dist/element-plus/theme-chalk/', import.meta.url)
  const styles = await Promise.all([
    readFile(new URL('index.css', themeDir), 'utf8'),
    readFile(new URL('dark/css-vars.css', themeDir), 'utf8'),
  ])
  css = styles.join('\n')
  browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })
})

afterAll(async () => {
  await browser?.close()
})

it('preserves hover-cell backgrounds on merged cells', async () => {
  const page = await browser.newPage()
  try {
    await page.setContent(`
      <div class="el-table el-table--enable-row-transition">
        <table class="el-table__body"><tbody>
          <tr class="el-table__row"><td rowspan="2" class="el-table__cell hover-cell">Merged</td><td>Top</td></tr>
          <tr class="el-table__row"><td>Bottom</td></tr>
        </tbody></table>
      </div>
    `)
    await page.addStyleTag({ content: css })
    await page.evaluate(() => new Promise((r) => setTimeout(r, 400)))
    const background = await page.$eval(
      '[rowspan="2"]',
      (cell) => getComputedStyle(cell).backgroundColor
    )
    expect(background).toBe('rgb(245, 247, 250)')
  } finally {
    await page.close()
  }
})

it.each(['light', 'dark'])(
  'clears hover paint after inserting rows under the pointer (%s)',
  async (theme) => {
    const page = await browser.newPage()
    try {
      await page.setViewport({ width: 800, height: 600, deviceScaleFactor: 1 })
      await page.setContent(`
        <html class="${theme}"><body>
          <div class="el-table el-table--enable-row-hover el-table--enable-row-transition" style="width:600px">
            <table class="el-table__body" style="width:600px"><tbody></tbody></table>
          </div>
          <button id="add" style="height:32px">Add</button>
        </body></html>
      `)
      await page.addStyleTag({ content: css })
      await page.evaluate(() => {
        document.querySelector<HTMLButtonElement>('#add')!.onclick = () => {
          const row = document.createElement('tr')
          row.className = 'el-table__row'
          row.innerHTML =
            '<td class="el-table__cell"><div class="cell">Example</div></td>'
          document.querySelector('tbody')!.append(row)
        }
      })

      for (let i = 0; i < 3; i++) {
        // Adding a row moves the button, leaving the new row under the pointer.
        await page.click('#add')
        await page.evaluate(() => new Promise((r) => setTimeout(r, 350)))
        await page.mouse.move(750, 550)
        await page.evaluate(() => new Promise((r) => setTimeout(r, 400)))
      }

      const points = await page.$$eval('td', (cells) =>
        cells.map((cell) => {
          const rect = cell.getBoundingClientRect()
          return {
            x: Math.floor(rect.right - 15),
            y: Math.floor(rect.top + rect.height / 2),
            hovered: cell.matches(':hover'),
          }
        })
      )
      expect(points.every((point) => !point.hovered)).toBe(true)

      // Computed styles can be correct while Chromium still paints stale hover
      // colors. Sample the rendered pixels, away from text and cell borders.
      const screenshot = await page.screenshot({ encoding: 'base64' })
      const pixels = await page.evaluate(
        async (screenshot, points) => {
          const image = new Image()
          image.src = `data:image/png;base64,${screenshot}`
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = image.width
          canvas.height = image.height
          const context = canvas.getContext('2d')!
          context.drawImage(image, 0, 0)
          return points.map(({ x, y }) =>
            Array.from(context.getImageData(x, y, 1, 1).data)
          )
        },
        screenshot,
        points
      )
      const background =
        theme === 'dark' ? [20, 20, 20, 255] : [255, 255, 255, 255]
      expect(pixels).toEqual([background, background, background])
    } finally {
      await page.close()
    }
  }
)
