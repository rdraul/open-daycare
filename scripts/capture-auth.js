const { chromium } = await import("playwright");

(async () => {
  const browser = await chromium.launch();
  const contexts = [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ];

  const pages = [
    { route: "/auth/login", file: "auth-login" },
    { route: "/auth/activate-account", file: "auth-activate-account" },
  ];

  for (const ctx of contexts) {
    const context = await browser.newContext({
      viewport: { width: ctx.width, height: ctx.height },
      deviceScaleFactor: 1,
    });
    for (const p of pages) {
      const page = await context.newPage();
      await page.goto(`http://localhost:3000${p.route}`, {
        waitUntil: "networkidle",
      });
      await page.screenshot({
        path: `.playwright-ncp/${p.file}-${ctx.name}-${ctx.width}.png`,
        fullPage: true,
      });
      await page.close();
    }
    await context.close();
  }

  await browser.close();
  console.log("Capturas guardadas en .playwright-ncp/");
})();
