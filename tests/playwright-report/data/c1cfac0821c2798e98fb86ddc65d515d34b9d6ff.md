# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: test_e2e_playwright.spec.js >> 基础功能测试 >> 1.4 文字添加功能测试
- Location: test_e2e_playwright.spec.js:230:5

# Error details

```
Error: expect(locator).not.toBeDisabled() failed

Locator:  locator('#delete-selected')
Expected: not disabled
Received: disabled
Timeout:  10000ms

Call log:
  - Expect "not toBeDisabled" with timeout 10000ms
  - waiting for locator('#delete-selected')
    14 × locator resolved to <button disabled class="btn-danger" id="delete-selected">🗑️ 删除 (Del)</button>
       - unexpected value "disabled"

```

# Test source

```ts
  152 | 
  153 | test.describe('基础功能测试', () => {
  154 |     
  155 |     test('1.1 页面加载和基础元素验证', async ({ page }) => {
  156 |         console.log('\n▶ 测试: 页面加载和基础元素验证');
  157 |         
  158 |         await waitForPageLoad(page);
  159 |         
  160 |         // 检查标题
  161 |         await expect(page).toHaveTitle(/表情包制作工具/);
  162 |         
  163 |         // 检查核心元素
  164 |         await expect(page.locator('#main-canvas')).toBeVisible();
  165 |         await expect(page.locator('#theme-toggle')).toBeVisible();
  166 |         await expect(page.locator('#upload-btn')).toBeVisible();
  167 |         await expect(page.locator('#export-btn')).toBeVisible();
  168 |         
  169 |         // 检查工具栏
  170 |         const tools = ['select', 'draw', 'eraser', 'mosaic', 'blur'];
  171 |         for (const tool of tools) {
  172 |             await expect(page.locator(`[data-tool="${tool}"]`)).toBeVisible();
  173 |         }
  174 |         
  175 |         console.log('✓ 页面加载和基础元素验证通过');
  176 |     });
  177 | 
  178 |     test('1.2 主题切换功能测试', async ({ page }) => {
  179 |         console.log('\n▶ 测试: 主题切换功能');
  180 |         
  181 |         await waitForPageLoad(page);
  182 |         
  183 |         const body = page.locator('body');
  184 |         
  185 |         // 获取初始状态
  186 |         const isDarkBefore = await body.evaluate(el => el.classList.contains('dark-mode'));
  187 |         console.log(`  初始主题: ${isDarkBefore ? '暗色' : '亮色'}`);
  188 |         
  189 |         // 点击切换
  190 |         await waitAndClick(page, '#theme-toggle');
  191 |         await page.waitForTimeout(300);
  192 |         
  193 |         // 检查是否切换
  194 |         const isDarkAfter = await body.evaluate(el => el.classList.contains('dark-mode'));
  195 |         expect(isDarkAfter).toBe(!isDarkBefore);
  196 |         console.log(`  切换后主题: ${isDarkAfter ? '暗色' : '亮色'}`);
  197 |         
  198 |         // 切换回来
  199 |         await waitAndClick(page, '#theme-toggle');
  200 |         await page.waitForTimeout(300);
  201 |         
  202 |         const isDarkFinal = await body.evaluate(el => el.classList.contains('dark-mode'));
  203 |         expect(isDarkFinal).toBe(isDarkBefore);
  204 |         
  205 |         console.log('✓ 主题切换功能测试通过');
  206 |     });
  207 | 
  208 |     test('1.3 图片上传测试', async ({ page }) => {
  209 |         console.log('\n▶ 测试: 图片上传');
  210 |         
  211 |         await waitForPageLoad(page);
  212 |         
  213 |         // 上传图片
  214 |         await uploadTestImage(page);
  215 |         
  216 |         // 验证画布有图片
  217 |         await expectCanvasHasImage(page);
  218 |         
  219 |         // 验证占位符已隐藏
  220 |         const placeholderVisible = await page.locator('#no-image-placeholder').isVisible();
  221 |         expect(placeholderVisible).toBe(false);
  222 |         
  223 |         // 检查编辑按钮已启用
  224 |         await expect(page.locator('#export-btn')).not.toBeDisabled();
  225 |         await expect(page.locator('#add-text-btn')).not.toBeDisabled();
  226 |         
  227 |         console.log('✓ 图片上传测试通过');
  228 |     });
  229 | 
  230 |     test('1.4 文字添加功能测试', async ({ page }) => {
  231 |         console.log('\n▶ 测试: 文字添加功能');
  232 |         
  233 |         await waitForPageLoad(page);
  234 |         await uploadTestImage(page);
  235 |         
  236 |         const testText = '测试文字内容';
  237 |         
  238 |         // 输入文字
  239 |         await page.locator('#new-text-input').fill(testText);
  240 |         await waitAndClick(page, '#add-text-btn');
  241 |         
  242 |         // 等待图层创建
  243 |         await page.waitForTimeout(500);
  244 |         
  245 |         // 验证图层
  246 |         const layers = await page.evaluate(() => window.memeApp.layers);
  247 |         expect(layers.length).toBe(1);
  248 |         expect(layers[0].type).toBe('text');
  249 |         expect(layers[0].text).toBe(testText);
  250 |         
  251 |         // 验证UI状态
> 252 |         await expect(page.locator('#delete-selected')).not.toBeDisabled();
      |                                                            ^ Error: expect(locator).not.toBeDisabled() failed
  253 |         await expect(page.locator('#text-properties')).toBeVisible();
  254 |         
  255 |         console.log('✓ 文字添加功能测试通过');
  256 |     });
  257 | 
  258 |     test('1.5 文字样式调整测试', async ({ page }) => {
  259 |         console.log('\n▶ 测试: 文字样式调整');
  260 |         
  261 |         await waitForPageLoad(page);
  262 |         await uploadTestImage(page);
  263 |         
  264 |         // 添加文字
  265 |         await page.locator('#new-text-input').fill('样式测试');
  266 |         await waitAndClick(page, '#add-text-btn');
  267 |         await page.waitForTimeout(300);
  268 |         
  269 |         // 修改字体大小
  270 |         const fontSizeInput = page.locator('#font-size');
  271 |         await fontSizeInput.fill('48');
  272 |         await fontSizeInput.dispatchEvent('change');
  273 |         await page.waitForTimeout(200);
  274 |         
  275 |         let fontSize = await page.evaluate(() => window.memeApp.selectedLayer.fontSize);
  276 |         expect(fontSize).toBe(48);
  277 |         console.log('  ✓ 字体大小调整成功');
  278 |         
  279 |         // 点击粗体
  280 |         await waitAndClick(page, '#toggle-bold');
  281 |         await page.waitForTimeout(200);
  282 |         let isBold = await page.evaluate(() => window.memeApp.selectedLayer.bold);
  283 |         expect(isBold).toBe(true);
  284 |         console.log('  ✓ 粗体设置成功');
  285 |         
  286 |         // 点击斜体
  287 |         await waitAndClick(page, '#toggle-italic');
  288 |         await page.waitForTimeout(200);
  289 |         let isItalic = await page.evaluate(() => window.memeApp.selectedLayer.italic);
  290 |         expect(isItalic).toBe(true);
  291 |         console.log('  ✓ 斜体设置成功');
  292 |         
  293 |         // 更改颜色
  294 |         const fontColor = page.locator('#font-color');
  295 |         await fontColor.fill('#ff0000');
  296 |         await fontColor.dispatchEvent('input');
  297 |         await page.waitForTimeout(200);
  298 |         
  299 |         let color = await page.evaluate(() => window.memeApp.selectedLayer.color);
  300 |         expect(color).toBe('#ff0000');
  301 |         console.log('  ✓ 颜色设置成功');
  302 |         
  303 |         console.log('✓ 文字样式调整测试通过');
  304 |     });
  305 | 
  306 |     test('1.6 图片旋转测试', async ({ page }) => {
  307 |         console.log('\n▶ 测试: 图片旋转');
  308 |         
  309 |         await waitForPageLoad(page);
  310 |         await uploadTestImage(page);
  311 |         
  312 |         // 向右旋转
  313 |         await waitAndClick(page, '#rotate-right');
  314 |         await page.waitForTimeout(500);
  315 |         
  316 |         let rotation = await page.evaluate(() => window.memeApp.imageAdjustments.rotation);
  317 |         expect(rotation).toBe(90);
  318 |         console.log('  ✓ 向右旋转 90° 成功');
  319 |         
  320 |         // 向左旋转（恢复）
  321 |         await waitAndClick(page, '#rotate-left');
  322 |         await page.waitForTimeout(500);
  323 |         
  324 |         rotation = await page.evaluate(() => window.memeApp.imageAdjustments.rotation);
  325 |         expect(rotation).toBe(0);
  326 |         console.log('  ✓ 向左旋转恢复成功');
  327 |         
  328 |         console.log('✓ 图片旋转测试通过');
  329 |     });
  330 | 
  331 |     test('1.7 图片翻转测试', async ({ page }) => {
  332 |         console.log('\n▶ 测试: 图片翻转');
  333 |         
  334 |         await waitForPageLoad(page);
  335 |         await uploadTestImage(page);
  336 |         
  337 |         // 水平翻转
  338 |         await waitAndClick(page, '#flip-h');
  339 |         await page.waitForTimeout(300);
  340 |         
  341 |         let flipH = await page.evaluate(() => window.memeApp.imageAdjustments.flipH);
  342 |         expect(flipH).toBe(true);
  343 |         console.log('  ✓ 水平翻转成功');
  344 |         
  345 |         // 垂直翻转
  346 |         await waitAndClick(page, '#flip-v');
  347 |         await page.waitForTimeout(300);
  348 |         
  349 |         let flipV = await page.evaluate(() => window.memeApp.imageAdjustments.flipV);
  350 |         expect(flipV).toBe(true);
  351 |         console.log('  ✓ 垂直翻转成功');
  352 |         
```