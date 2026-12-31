import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const baseURL = 'http://127.0.0.1:4177/justtouch-ui-design-system/';
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage();
const consoleErrors = [];
page.on('console', message => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});
page.on('pageerror', error => consoleErrors.push(error.message));

const widths = [1440, 1024, 768, 320];
const reports = [];

for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(50);
  const landing = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  reports.push({ page: 'landing', width, ...landing });

  await page.goto(`${baseURL}#overview`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(50);
  const overview = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  reports.push({ page: 'overview', width, ...overview });
}

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${baseURL}#buttons`, { waitUntil: 'domcontentloaded', timeout: 15000 });
await page.waitForTimeout(100);

const previewControls = await page.evaluate(() => {
  const buttons = Array.from(document.querySelectorAll('button'));
  return {
    preview: buttons.some(button => button.textContent?.trim() === 'Preview'),
    code: buttons.some(button => button.textContent?.trim() === 'Code'),
    copy: buttons.some(button => button.getAttribute('aria-label')?.includes('code')),
  };
});

await page.getByRole('button', { name: 'Code', exact: true }).first().click({ timeout: 5000 });
await page.waitForTimeout(50);
const codeVisible = await page.locator('pre code').first().isVisible();
await page.getByRole('button', { name: 'Copy code', exact: true }).first().click({ timeout: 5000 });
const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
const copyWorked = clipboardText.length > 0;
await page.getByRole('button', { name: 'Preview', exact: true }).first().click({ force: true, timeout: 5000 });
await page.getByRole('button', { name: 'Mobile view' }).first().click({ timeout: 5000 });
await page.getByRole('button', { name: 'Use dark preview' }).first().click({ timeout: 5000 });
await page.getByRole('button', { name: 'Dark mode', exact: true }).first().click({ timeout: 5000 });
await page.waitForTimeout(100);
const inheritedDarkMode = await page.locator('.preview-toolbar').first().evaluate((element) => getComputedStyle(element).backgroundColor);
const inheritedDarkModeWorked = inheritedDarkMode === 'rgb(36, 36, 42)';
await page.getByRole('button', { name: 'Light mode', exact: true }).first().click({ timeout: 5000 });

const viewportOverflow = await page.evaluate(() => ({
  clientWidth: document.documentElement.clientWidth,
  scrollWidth: document.documentElement.scrollWidth,
}));

await page.setViewportSize({ width: 320, height: 900 });
await page.goto(`${baseURL}#buttons`, { waitUntil: 'domcontentloaded', timeout: 15000 });
await page.waitForTimeout(100);
const mobileOverflow = await page.evaluate(() => ({
  clientWidth: document.documentElement.clientWidth,
  scrollWidth: document.documentElement.scrollWidth,
}));

const mobileOverflowElements = await page.evaluate(() => Array.from(document.querySelectorAll('body *')).map(element => {
  const rect = element.getBoundingClientRect();
  return { tag: element.tagName, text: (element.textContent || '').trim().slice(0, 60), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) };
}).filter(item => item.right > document.documentElement.clientWidth + 1 || item.left < -1).slice(0, 20));

const navigationIds = [
  'overview','avatars','badge-groups','badges','button-groups','buttons','checkboxes','context-menus','credit-cards','dropdowns','featured-icons','illustrations','inputs','loading-indicators','mobile-app-store-buttons','multi-select','progress-steps','qr-codes','radio-buttons','radio-groups','rating-badge-and-stars','select','sliders','social-buttons','tags','text-editors','textarea','toggles','tooltips','utility-buttons','verification-code-inputs','video-players',
  'app-ui-overview','header-navigations','metrics','charts','tables','modals','notifications','paginations','gradient-image-pickers','messaging',
  'dashboards-01','dashboards-02','settings-pages-01','settings-pages-02','informational-pages-01','informational-pages-02',
  'login-pages','signup-pages','verification-pages','forgot-password-pages','pricing-pages','error-pages','email-templates',
  'marketing-overview','hero-sections','feature-sections','cta-sections','testimonials','pricing-sections','faq-sections','footers','banners','blog-sections','contact-sections','team-sections','newsletter-cta','social-proof-sections',
  'landing-pages','about-pages','blog-pages','contact-pages','faq-pages','legal-pages','error-404-pages'
];

await page.setViewportSize({ width: 1440, height: 900 });
const navigationResults = [];
for (const id of navigationIds) {
  await page.goto(`${baseURL}#${id}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(25);
  const heading = await page.locator('h1').first().textContent().catch(() => null);
  navigationResults.push({ id, rendered: Boolean(heading), heading: heading?.trim() || null });
}

await page.goto(`${baseURL}#overview`, { waitUntil: 'domcontentloaded', timeout: 15000 });
await page.waitForTimeout(100);
const overviewCardTargets = await page.locator('main button').evaluateAll(buttons => buttons
  .map(button => button.textContent?.trim() || '')
  .filter(text => text.length > 0));

const accessibilityReport = await new AxeBuilder({ page }).analyze();
const accessibilityViolations = accessibilityReport.violations.map((violation) => ({
  id: violation.id,
  impact: violation.impact,
  nodes: violation.nodes.length,
  help: violation.help,
}));

console.log(JSON.stringify({
  status: accessibilityViolations.length === 0 ? 'PASS' : 'FAIL',
  viewportReports: reports,
  previewControls,
  codeVisible,
  copyWorked,
  inheritedDarkModeWorked,
  mobileOverflow,
  navigationCount: navigationResults.length,
  navigationPassed: navigationResults.filter((route) => route.rendered).length,
  overviewCardCount: overviewCardTargets.length,
  consoleErrorCount: consoleErrors.length,
  accessibilityViolationCount: accessibilityViolations.length,
  accessibilityViolations,
}, null, 2));
await browser.close();
