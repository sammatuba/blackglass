// Print all example paths from the same map that players can inspect.
// Run after npm run build. No external requests or real browser profile.
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server=await preview({preview:{host:'127.0.0.1',port:4176}})
let browser
try {
  browser=await chromium.launch()
  const page=await browser.newPage()
  await page.goto(server.resolvedUrls.local[0]+'#storyboard')
  await page.waitForSelector('.sb-traces')
  const examples=page.locator('.sb-traces a')
  const pages=[]
  // The first link is the browser save, not an example.
  for(let index=1;index<await examples.count();index++) {
    const link=examples.nth(index)
    await link.click()
    await page.waitForFunction(i=>document.querySelectorAll('.sb-traces a')[i].hasAttribute('aria-current'),index)
    pages.push(await page.locator('.sb').evaluate((el,i)=>{
      const copy=el.cloneNode(true)
      copy.querySelector('header').remove()
      copy.querySelector('nav').remove()
      copy.querySelector('.sb-flow').remove()
      const route=copy.querySelector('.sb-traces a[aria-current]').textContent
      copy.querySelector('.sb-traces').textContent='Route 0'+i+'   /   '+route
      copy.querySelector('.sb-map > p').textContent='Read down each column. Teal marks this route. Dashed steps are optional.'
      for(const a of copy.querySelectorAll('a')) a.removeAttribute('href')
      return copy.outerHTML
    },index))
  }
  await page.evaluate(pages=>{
    document.title='Dead Air · Storyboard'
    document.body.innerHTML=pages.join('')
  },pages)
  await page.addStyleTag({content:`
    @page {size:A4;margin:14mm 10mm}
    body:has(.sb-map) {background:#faf8f0}
    .sb+.sb {break-before:page}
    .sb-heading h1 {font-size:38px}
    .sb-traces {font-size:18px;font-weight:700;color:#a44026}
    .sb-map>p {font-size:14px}
    .sb-lane a {padding:6px 4px;font-size:12px}
    .sb-acts h2 {font-size:19px}
    .sb-result {border-top:1px solid #15394230}
  `})
  await page.evaluate(()=>document.fonts.ready)
  const pdf=await page.pdf({printBackground:true,preferCSSPageSize:true})
  assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,pages.length,'Each route should fit one sheet')
  const path=process.argv[2]??'docs/work/dead-air-routes.pdf'
  await writeFile(path,pdf)
  console.log('Printed',pages.length,'routes to',path)
} finally {
  await browser?.close()
  await server.close()
}
