import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import astroConfig from '../astro.config.mjs';

const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.mjs', 'application/javascript; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.woff2', 'font/woff2'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8'],
]);

function normalizeBase(base) {
  const trimmed = String(base ?? '')
    .trim()
    .replace(/^\/+|\/+$/g, '');
  return trimmed.length === 0 ? '/' : `/${trimmed}`;
}

function joinBasePath(basePath, route) {
  const normalizedBase = normalizeBase(basePath);
  const normalizedRoute = route.startsWith('/') ? route : `/${route}`;
  if (normalizedBase === '/') {
    return normalizedRoute;
  }
  if (normalizedRoute === normalizedBase || normalizedRoute.startsWith(`${normalizedBase}/`)) {
    return normalizedRoute;
  }
  return `${normalizedBase}${normalizedRoute}`;
}

function parseArgs(argv) {
  const options = {
    featureMapPath: 'docs/feature-map.json',
    distDir: 'dist',
    artifactsDir: '.verify-artifacts',
    basePath: normalizeBase(astroConfig.base ?? '/'),
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--feature-map' && argv[i + 1]) {
      options.featureMapPath = argv[i + 1];
      i += 1;
    } else if (arg === '--dist' && argv[i + 1]) {
      options.distDir = argv[i + 1];
      i += 1;
    } else if (arg === '--artifacts' && argv[i + 1]) {
      options.artifactsDir = argv[i + 1];
      i += 1;
    } else if (arg === '--base' && argv[i + 1]) {
      options.basePath = normalizeBase(argv[i + 1]);
      i += 1;
    }
  }

  return options;
}

async function resolveStaticFile(distRoot, requestPath, basePath) {
  const cleanUrlPath = decodeURIComponent(requestPath.split('?')[0] ?? '/');
  let appPath = cleanUrlPath;
  if (basePath !== '/') {
    if (cleanUrlPath === basePath || cleanUrlPath === `${basePath}/`) {
      appPath = '/';
    } else if (cleanUrlPath.startsWith(`${basePath}/`)) {
      appPath = cleanUrlPath.slice(basePath.length);
    } else {
      return null;
    }
  }

  const relativePath = appPath.replace(/^\/+/, '');
  const baseCandidate = path.resolve(distRoot, relativePath);

  if (!baseCandidate.startsWith(distRoot)) {
    return null;
  }

  const candidates = [
    baseCandidate,
    path.join(baseCandidate, 'index.html'),
    `${baseCandidate}.html`,
  ];

  for (const candidate of candidates) {
    if (!candidate.startsWith(distRoot)) {
      continue;
    }
    try {
      const stat = await fs.stat(candidate);
      if (stat.isFile()) {
        return candidate;
      }
    } catch {
      // Try next static candidate.
    }
  }

  return null;
}

function startStaticServer(distDir, basePath) {
  const distRoot = path.resolve(distDir);
  const server = http.createServer(async (req, res) => {
    try {
      const filePath = await resolveStaticFile(distRoot, req.url ?? '/', basePath);
      if (!filePath) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES.get(ext) ?? 'application/octet-stream';
      const body = await fs.readFile(filePath);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(body);
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(error instanceof Error ? error.message : 'Internal server error');
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        reject(new Error('Failed to bind ephemeral server port'));
        return;
      }
      resolve({ server, port: address.port });
    });
  });
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (primaryError) {
    const executablePath = process.env.CHROME_EXECUTABLE;
    if (executablePath) {
      return await chromium.launch({ headless: true, executablePath });
    }
    throw primaryError;
  }
}

async function loadPreconditions(options) {
  const distIndexPath = path.resolve(options.distDir, 'index.html');
  try {
    const stat = await fs.stat(distIndexPath);
    if (!stat.isFile()) {
      return { ok: false, reason: `Built site index missing at ${distIndexPath}` };
    }
  } catch {
    return {
      ok: false,
      reason: `Built site not found at ${path.resolve(options.distDir)}. Run 'pnpm build' first.`,
    };
  }

  const featureMapAbsPath = path.resolve(options.featureMapPath);
  let parsed;
  try {
    const raw = await fs.readFile(featureMapAbsPath, 'utf8');
    parsed = JSON.parse(raw);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      reason: `Feature map could not be read at ${featureMapAbsPath}: ${detail}`,
    };
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return {
      ok: false,
      reason: `Feature map at ${featureMapAbsPath} must be a non-empty JSON array.`,
    };
  }

  return { ok: true, features: parsed };
}

async function verifyFeature(browser, baseUrl, basePath, artifactsDir, feature) {
  const failures = [];
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  page.on('response', (res) => {
    if (res.url().startsWith(baseUrl) && res.status() >= 400) {
      httpErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  const mountedRoute = joinBasePath(basePath, feature.route);
  const targetUrl = `${baseUrl}${mountedRoute}`;
  const desktopShot = path.join(artifactsDir, `${feature.id}-desktop.png`);
  const mobileShot = path.join(artifactsDir, `${feature.id}-mobile.png`);

  try {
    const response = await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
    if (!response || response.status() >= 400) {
      failures.push(`HTTP status ${response ? response.status() : 'none'} for ${mountedRoute}`);
    }

    const title = await page.title();
    if (feature.expectedTitleContains && !title.includes(feature.expectedTitleContains)) {
      failures.push(
        `Title "${title}" does not include expected substring "${feature.expectedTitleContains}"`,
      );
    }

    for (const selector of feature.requiredSelectors ?? []) {
      const locator = page.locator(selector).first();
      const visible = await locator.isVisible().catch(() => false);
      if (!visible) {
        failures.push(`Required selector not visible: ${selector}`);
      }
    }

    await page.screenshot({ path: desktopShot, fullPage: true });

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    if (overflow) {
      failures.push('Horizontal overflow detected at mobile viewport (390x844)');
    }
    await page.screenshot({ path: mobileShot, fullPage: true });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.reload({ waitUntil: 'domcontentloaded' });

    if (feature.clickThrough) {
      const link = page.locator(feature.clickThrough.selector).first();
      const canClick = await link.isVisible().catch(() => false);
      if (!canClick) {
        failures.push(`Click-through selector not visible: ${feature.clickThrough.selector}`);
      } else {
        const beforePathname = new URL(page.url()).pathname;
        await Promise.all([
          page.waitForURL((url) => url.pathname !== beforePathname),
          link.click(),
        ]);
        await page.waitForLoadState('domcontentloaded');
        const pathname = new URL(page.url()).pathname;
        const expectedPattern = joinBasePath(basePath, feature.clickThrough.expectedUrlPattern);
        if (!pathname.includes(expectedPattern)) {
          failures.push(
            `Click-through navigated to "${pathname}", expected pattern "${expectedPattern}"`,
          );
        }
      }
    }

    if (httpErrors.length > 0) {
      failures.push(`Local HTTP errors: ${httpErrors.join('; ')}`);
    }
    if (pageErrors.length > 0) {
      failures.push(`Uncaught page errors: ${pageErrors.join('; ')}`);
    }
    if (consoleErrors.length > 0) {
      failures.push(`Console errors: ${consoleErrors.join('; ')}`);
    }
  } finally {
    await context.close();
  }

  return {
    id: feature.id,
    route: mountedRoute,
    passed: failures.length === 0,
    failures,
    screenshots: [desktopShot, mobileShot],
  };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const preconditions = await loadPreconditions(options);

  if (!preconditions.ok) {
    console.error(`BLOCKED: ${preconditions.reason}`);
    console.log('VERDICT: BLOCKED');
    process.exitCode = 2;
    return;
  }

  await fs.mkdir(options.artifactsDir, { recursive: true });

  let serverHandle;
  let browser;
  try {
    serverHandle = await startStaticServer(options.distDir, options.basePath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`BLOCKED: Failed to start static preview server: ${detail}`);
    console.log('VERDICT: BLOCKED');
    process.exitCode = 2;
    return;
  }

  try {
    browser = await launchBrowser();
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`BLOCKED: Failed to launch headless Chromium: ${detail}`);
    console.log('VERDICT: BLOCKED');
    serverHandle.server.close();
    process.exitCode = 2;
    return;
  }

  const baseUrl = `http://127.0.0.1:${serverHandle.port}`;
  const results = [];

  try {
    for (const feature of preconditions.features) {
      const result = await verifyFeature(
        browser,
        baseUrl,
        options.basePath,
        options.artifactsDir,
        feature,
      );
      results.push(result);
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => serverHandle.server.close(resolve));
  }

  let anyFailed = false;
  for (const result of results) {
    if (result.passed) {
      console.log(
        `PASS [${result.id}] ${result.route} -> screenshots: ${result.screenshots.join(', ')}`,
      );
    } else {
      anyFailed = true;
      console.error(`FAIL [${result.id}] ${result.route}: ${result.failures.join(' | ')}`);
    }
  }

  if (anyFailed) {
    console.log('VERDICT: FAIL');
    process.exitCode = 1;
  } else {
    console.log('VERDICT: PASS');
    process.exitCode = 0;
  }
}

await main();
