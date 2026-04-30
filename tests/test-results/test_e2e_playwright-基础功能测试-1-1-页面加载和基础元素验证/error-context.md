# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: test_e2e_playwright.spec.js >> 基础功能测试 >> 1.1 页面加载和基础元素验证
- Location: test_e2e_playwright.spec.js:34:5

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:8000/
Call log:
  - navigating to "http://localhost:8000/", waiting until "load"

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e6]:
    - heading "无法访问此网站" [level=1] [ref=e7]
    - paragraph [ref=e8]:
      - strong [ref=e9]: localhost
      - text: 拒绝了我们的连接请求。
    - generic [ref=e10]:
      - paragraph [ref=e11]: 请试试以下办法：
      - list [ref=e12]:
        - listitem [ref=e13]: 检查网络连接
        - listitem [ref=e14]:
          - link "检查代理服务器和防火墙" [ref=e15] [cursor=pointer]:
            - /url: "#buttons"
    - generic [ref=e16]: ERR_CONNECTION_REFUSED
  - generic [ref=e17]:
    - button "重新加载" [ref=e19] [cursor=pointer]
    - button "详情" [ref=e20] [cursor=pointer]
```

# Test source

```ts
  1   | /**
  2   |  * 表情包制作工具 - 端到端E2E测试
  3   |  * 使用Playwright测试完整的用户交互流程
  4   |  * 
  5   |  * 测试分类：
  6   |  * 1. 基础功能测试 - 图片上传、编辑、导出
  7   |  * 2. 趣味功能测试 - 贴纸、边框、涂鸦、马赛克、模糊
  8   |  * 3. 图层逻辑测试 - 独立图层、顺序、可见性
  9   |  * 4. 异常场景测试 - 空文件、非法格式、超大尺寸
  10  |  * 5. 前后端联调测试 - 服务启动、资源加载
  11  |  */
  12  | 
  13  | const { test, expect } = require('@playwright/test');
  14  | 
  15  | const TEST_URL = 'http://localhost:8000';
  16  | const TEST_IMAGE_PATH = './tests/test_image.png';
  17  | 
  18  | // ============================================
  19  | // 测试套件配置
  20  | // ============================================
  21  | test.describe.configure({ mode: 'serial' });
  22  | 
  23  | // 测试前确保服务已启动
  24  | test.beforeAll(async () => {
  25  |     console.log('确保FastAPI服务已启动: http://localhost:8000');
  26  | });
  27  | 
  28  | // ============================================
  29  | // 1. 基础功能测试
  30  | // ============================================
  31  | 
  32  | test.describe('基础功能测试', () => {
  33  |     
  34  |     test('1.1 页面加载和基础元素验证', async ({ page }) => {
> 35  |         await page.goto(TEST_URL);
      |                    ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:8000/
  36  |         
  37  |         await expect(page).toHaveTitle(/表情包制作工具/);
  38  |         
  39  |         await expect(page.locator('#main-canvas')).toBeVisible();
  40  |         await expect(page.locator('#theme-toggle')).toBeVisible();
  41  |         await expect(page.locator('#upload-btn')).toBeVisible();
  42  |         await expect(page.locator('#export-btn')).toBeVisible();
  43  |         
  44  |         const tools = ['select', 'draw', 'eraser', 'mosaic', 'blur'];
  45  |         for (const tool of tools) {
  46  |             await expect(page.locator(`[data-tool="${tool}"]`)).toBeVisible();
  47  |         }
  48  |         
  49  |         console.log('✓ 页面加载和基础元素验证通过');
  50  |     });
  51  | 
  52  |     test('1.2 主题切换功能测试', async ({ page }) => {
  53  |         await page.goto(TEST_URL);
  54  |         
  55  |         const body = page.locator('body');
  56  |         
  57  |         const isDarkBefore = await body.evaluate(el => el.classList.contains('dark-mode'));
  58  |         
  59  |         await page.locator('#theme-toggle').click();
  60  |         await page.waitForTimeout(300);
  61  |         
  62  |         const isDarkAfter = await body.evaluate(el => el.classList.contains('dark-mode'));
  63  |         expect(isDarkAfter).toBe(!isDarkBefore);
  64  |         
  65  |         await page.locator('#theme-toggle').click();
  66  |         await page.waitForTimeout(300);
  67  |         
  68  |         const isDarkFinal = await body.evaluate(el => el.classList.contains('dark-mode'));
  69  |         expect(isDarkFinal).toBe(isDarkBefore);
  70  |         
  71  |         console.log('✓ 主题切换功能测试通过');
  72  |     });
  73  | 
  74  |     test('1.3 图片上传测试（拖拽上传）', async ({ page }) => {
  75  |         await page.goto(TEST_URL);
  76  |         
  77  |         await expect(page.locator('#no-image-placeholder')).toBeVisible();
  78  |         
  79  |         const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
  80  |         await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
  81  |         
  82  |         await page.waitForTimeout(500);
  83  |         
  84  |         const placeholderVisible = await page.locator('#no-image-placeholder').isVisible();
  85  |         expect(placeholderVisible).toBe(false);
  86  |         
  87  |         const canvasWidth = await page.locator('#main-canvas').evaluate(el => el.width);
  88  |         const canvasHeight = await page.locator('#main-canvas').evaluate(el => el.height);
  89  |         expect(canvasWidth).toBeGreaterThan(0);
  90  |         expect(canvasHeight).toBeGreaterThan(0);
  91  |         
  92  |         console.log('✓ 图片上传测试通过');
  93  |     });
  94  | 
  95  |     test('1.4 文字添加功能测试', async ({ page }) => {
  96  |         await page.goto(TEST_URL);
  97  |         
  98  |         await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
  99  |         await page.waitForTimeout(500);
  100 |         
  101 |         const testText = '测试文字内容';
  102 |         await page.locator('#new-text-input').fill(testText);
  103 |         await page.locator('#add-text-btn').click();
  104 |         
  105 |         await page.waitForTimeout(300);
  106 |         
  107 |         const layers = await page.evaluate(() => window.memeApp.layers);
  108 |         expect(layers.length).toBe(1);
  109 |         expect(layers[0].type).toBe('text');
  110 |         expect(layers[0].text).toBe(testText);
  111 |         
  112 |         await expect(page.locator('#delete-selected')).not.toBeDisabled();
  113 |         await expect(page.locator('#text-properties')).toBeVisible();
  114 |         
  115 |         console.log('✓ 文字添加功能测试通过');
  116 |     });
  117 | 
  118 |     test('1.5 文字样式调整测试', async ({ page }) => {
  119 |         await page.goto(TEST_URL);
  120 |         await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
  121 |         await page.waitForTimeout(500);
  122 |         
  123 |         await page.locator('#new-text-input').fill('样式测试');
  124 |         await page.locator('#add-text-btn').click();
  125 |         await page.waitForTimeout(300);
  126 |         
  127 |         await page.locator('#font-size').fill('48');
  128 |         await page.locator('#font-size').dispatchEvent('change');
  129 |         await page.waitForTimeout(200);
  130 |         
  131 |         const fontSize = await page.evaluate(() => window.memeApp.selectedLayer.fontSize);
  132 |         expect(fontSize).toBe(48);
  133 |         
  134 |         await page.locator('#toggle-bold').click();
  135 |         await page.waitForTimeout(200);
```