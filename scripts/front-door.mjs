// Everybody comes in through the building, which loads every other page while they look at it.
// Opening a page by its own address hides whatever the others do to it, so the checks come in
// the same way. DIRECT=1 opens the address instead.
const pages=19
export async function enter(page,url,path='') {
  if(process.env.DIRECT) {await page.goto(url+path,{timeout:90000});return}
  await page.goto(url,{timeout:90000})
  // Until the styles of every page are in.
  await page.waitForFunction(n=>new Set([...document.styleSheets].flatMap(s=>{
    for(const r of s.cssRules) {const m=/data-in="?([\w-]+)/.exec(r.cssText);if(m) return [m[1]]}
    return []
  })).size>=n,pages,{timeout:90000,polling:250})
  const door=page.locator(`main a[href$="/${path}"]`)
  if(path && !path.includes('#') && await door.count()) await door.first().click()
  else await page.evaluate(to=>{history.pushState(null,'',to);dispatchEvent(new PopStateEvent('popstate'))},new URL(path,url).pathname+new URL(path,url).hash)
  // The building stays up until the page behind the window is ready.
  if(path) await page.locator('[data-in=tower]').waitFor({state:'detached',timeout:60000})
}
