import puppeteer from 'puppeteer';

const url = 'http://localhost:5173';

const browser = await puppeteer.launch({
  headless: 'new',
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});
const page = await browser.newPage();

page.on('console', (msg) => {
  console.log(`[PAGE console.${msg.type()}] ${msg.text()}`);
});

page.on('pageerror', (err) => {
  console.error('[PAGE ERROR]', err.toString());
});

page.on('requestfailed', (req) => {
  console.warn('[REQUEST FAILED]', req.url(), req.failure()?.errorText);
});

try {
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
  await page.screenshot({ path: 'screenshot.png', fullPage: true });
  console.log('Screenshot saved to screenshot.png');
} catch (error) {
  console.error('Error while loading page:', error);
} finally {
  await browser.close();
}
