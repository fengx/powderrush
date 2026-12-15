const engines=require(process.env.PLAYWRIGHT_PATH || process.env.HOME+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
module.exports=async task=>{
 const browser=process.env.TEST_WEBKIT?await engines.webkit.launch():await engines.chromium.launch({channel:'chrome'})
 try {await task(browser)}finally{await browser.close()}
}
