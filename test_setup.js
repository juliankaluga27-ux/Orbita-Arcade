// Playwright for the tests: a Polish browser that never asks the live servers about new versions.
const {chromium}=require('playwright')
const live=/api\/v1\/app\/version|iosign-repo\/(modern|legacy)\.json/
const quiet=async context=>{await context.route(live,route=>route.abort());return context}
exports.live=live
exports.chromium={launch:async options=>{
  // Software drawing keeps the 3D games working on computers without a graphics card.
  options={...options,args:[...(options&&options.args||[]),'--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}
  const browser=await chromium.launch(options),context=browser.newContext.bind(browser)
  browser.newContext=async o=>quiet(await context({locale:'pl-PL',...o}))
  browser.newPage=async o=>{const c=await browser.newContext(o),page=await c.newPage(),close=page.close.bind(page);page.close=async()=>{await close();await c.close()};return page}
  return browser
}}
