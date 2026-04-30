/**
 * 表情包制作工具 - 端到端E2E测试（修复版）
 * 使用 Playwright 测试完整的用户交互流程
 * 
 * 修复内容：
 * 1. 使用绝对路径解决 ENOENT 错误
 * 2. 优化测试稳定性，减少 flaky tests
 * 3. 添加更好的错误处理和等待机制
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

// ============================================
// 路径配置（关键修复：使用绝对路径）
// ============================================
const TEST_URL = 'http://localhost:8000';

// 获取测试脚本所在目录的绝对路径
const TESTS_DIR = __dirname;
const PROJECT_ROOT = path.dirname(TESTS_DIR);

// 测试图片的绝对路径（优先使用 tests 目录下的）
const TEST_IMAGE_PATHS = [
    path.join(TESTS_DIR, 'test_image.png'),
    path.join(PROJECT_ROOT, 'tests', 'test_image.png'),
];

// 查找存在的测试图片
let TEST_IMAGE_PATH = null;
for (const p of TEST_IMAGE_PATHS) {
    if (fs.existsSync(p)) {
        TEST_IMAGE_PATH = p;
        console.log(`✓ 找到测试图片: ${TEST_IMAGE_PATH}`);
        break;
    }
}

if (!TEST_IMAGE_PATH) {
    console.error('❌ 错误: 未找到测试图片!');
    console.error('  请确保以下文件存在:');
    console.error(`  - ${path.join(TESTS_DIR, 'test_image.png')}`);
    console.error('  或运行: python tests/generate_test_images.py');
    process.exit(1);
}

// ============================================
// 测试配置
// ============================================
test.setTimeout(60000); // 增加超时时间

test.describe.configure({ 
    mode: 'serial',
    retries: 1 // 失败时重试一次
});

// 测试前检查服务是否可用
test.beforeAll(async ({ request }) => {
    console.log('='.repeat(60));
    console.log('表情包制作工具 E2E 测试启动');
    console.log('='.repeat(60));
    console.log(`测试URL: ${TEST_URL}`);
    console.log(`测试图片: ${TEST_IMAGE_PATH}`);
    console.log('');
    
    // 尝试检查服务是否已启动
    try {
        const response = await request.get(`${TEST_URL}/api/health`);
        if (response.ok()) {
            console.log('✓ FastAPI 服务正在运行');
        } else {
            console.warn('⚠ 服务响应异常，请确认服务已启动');
        }
    } catch (e) {
        console.error('❌ 无法连接到 FastAPI 服务!');
        console.error('  请先运行: python main.py');
        throw e;
    }
});

// 每个测试后截图（失败时）
test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
        const screenshotPath = path.join(TESTS_DIR, 'test-results', `${testInfo.title.replace(/\s+/g, '_')}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: true });
        console.log(`📸 失败截图已保存: ${screenshotPath}`);
    }
});

// ============================================
// 辅助函数
// ============================================

/**
 * 等待页面加载完成
 */
async function waitForPageLoad(page) {
    await page.goto(TEST_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('#main-canvas', { state: 'visible' });
    await page.waitForSelector('#upload-btn', { state: 'visible' });
}

/**
 * 上传测试图片
 */
async function uploadTestImage(page) {
    // 检查占位符是否可见
    const placeholder = page.locator('#no-image-placeholder');
    await expect(placeholder).toBeVisible();
    
    // 设置文件输入
    const fileInput = page.locator('#image-input');
    await fileInput.setInputFiles(TEST_IMAGE_PATH);
    
    // 等待图片加载（等待占位符消失）
    await page.waitForFunction(() => {
        const placeholder = document.getElementById('no-image-placeholder');
        const canvas = document.getElementById('main-canvas');
        return !placeholder || 
               placeholder.style.display === 'none' ||
               (canvas && canvas.width > 0);
    }, { timeout: 10000 });
    
    // 额外等待确保渲染完成
    await page.waitForTimeout(500);
}

/**
 * 检查画布是否有图片
 */
async function expectCanvasHasImage(page) {
    const hasImage = await page.evaluate(() => {
        const canvas = document.getElementById('main-canvas');
        return canvas && canvas.width > 0 && canvas.height > 0;
    });
    expect(hasImage).toBe(true);
}

/**
 * 等待元素并点击
 */
async function waitAndClick(page, selector, options = {}) {
    const element = page.locator(selector);
    await element.waitFor({ state: 'visible', timeout: 10000 });
    await element.click(options);
}

// ============================================
// 1. 基础功能测试
// ============================================

test.describe('基础功能测试', () => {
    
    test('1.1 页面加载和基础元素验证', async ({ page }) => {
        console.log('\n▶ 测试: 页面加载和基础元素验证');
        
        await waitForPageLoad(page);
        
        // 检查标题
        await expect(page).toHaveTitle(/表情包制作工具/);
        
        // 检查核心元素
        await expect(page.locator('#main-canvas')).toBeVisible();
        await expect(page.locator('#theme-toggle')).toBeVisible();
        await expect(page.locator('#upload-btn')).toBeVisible();
        await expect(page.locator('#export-btn')).toBeVisible();
        
        // 检查工具栏
        const tools = ['select', 'draw', 'eraser', 'mosaic', 'blur'];
        for (const tool of tools) {
            await expect(page.locator(`[data-tool="${tool}"]`)).toBeVisible();
        }
        
        console.log('✓ 页面加载和基础元素验证通过');
    });

    test('1.2 主题切换功能测试', async ({ page }) => {
        console.log('\n▶ 测试: 主题切换功能');
        
        await waitForPageLoad(page);
        
        const body = page.locator('body');
        
        // 获取初始状态
        const isDarkBefore = await body.evaluate(el => el.classList.contains('dark-mode'));
        console.log(`  初始主题: ${isDarkBefore ? '暗色' : '亮色'}`);
        
        // 点击切换
        await waitAndClick(page, '#theme-toggle');
        await page.waitForTimeout(300);
        
        // 检查是否切换
        const isDarkAfter = await body.evaluate(el => el.classList.contains('dark-mode'));
        expect(isDarkAfter).toBe(!isDarkBefore);
        console.log(`  切换后主题: ${isDarkAfter ? '暗色' : '亮色'}`);
        
        // 切换回来
        await waitAndClick(page, '#theme-toggle');
        await page.waitForTimeout(300);
        
        const isDarkFinal = await body.evaluate(el => el.classList.contains('dark-mode'));
        expect(isDarkFinal).toBe(isDarkBefore);
        
        console.log('✓ 主题切换功能测试通过');
    });

    test('1.3 图片上传测试', async ({ page }) => {
        console.log('\n▶ 测试: 图片上传');
        
        await waitForPageLoad(page);
        
        // 上传图片
        await uploadTestImage(page);
        
        // 验证画布有图片
        await expectCanvasHasImage(page);
        
        // 验证占位符已隐藏
        const placeholderVisible = await page.locator('#no-image-placeholder').isVisible();
        expect(placeholderVisible).toBe(false);
        
        // 检查编辑按钮已启用
        await expect(page.locator('#export-btn')).not.toBeDisabled();
        await expect(page.locator('#add-text-btn')).not.toBeDisabled();
        
        console.log('✓ 图片上传测试通过');
    });

    test('1.4 文字添加功能测试', async ({ page }) => {
        console.log('\n▶ 测试: 文字添加功能');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        const testText = '测试文字内容';
        
        // 输入文字
        await page.locator('#new-text-input').fill(testText);
        await waitAndClick(page, '#add-text-btn');
        
        // 等待图层创建
        await page.waitForTimeout(500);
        
        // 验证图层
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('text');
        expect(layers[0].text).toBe(testText);
        
        // 验证UI状态
        await expect(page.locator('#delete-selected')).not.toBeDisabled();
        await expect(page.locator('#text-properties')).toBeVisible();
        
        console.log('✓ 文字添加功能测试通过');
    });

    test('1.5 文字样式调整测试', async ({ page }) => {
        console.log('\n▶ 测试: 文字样式调整');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 添加文字
        await page.locator('#new-text-input').fill('样式测试');
        await waitAndClick(page, '#add-text-btn');
        await page.waitForTimeout(300);
        
        // 修改字体大小
        const fontSizeInput = page.locator('#font-size');
        await fontSizeInput.fill('48');
        await fontSizeInput.dispatchEvent('change');
        await page.waitForTimeout(200);
        
        let fontSize = await page.evaluate(() => window.memeApp.selectedLayer.fontSize);
        expect(fontSize).toBe(48);
        console.log('  ✓ 字体大小调整成功');
        
        // 点击粗体
        await waitAndClick(page, '#toggle-bold');
        await page.waitForTimeout(200);
        let isBold = await page.evaluate(() => window.memeApp.selectedLayer.bold);
        expect(isBold).toBe(true);
        console.log('  ✓ 粗体设置成功');
        
        // 点击斜体
        await waitAndClick(page, '#toggle-italic');
        await page.waitForTimeout(200);
        let isItalic = await page.evaluate(() => window.memeApp.selectedLayer.italic);
        expect(isItalic).toBe(true);
        console.log('  ✓ 斜体设置成功');
        
        // 更改颜色
        const fontColor = page.locator('#font-color');
        await fontColor.fill('#ff0000');
        await fontColor.dispatchEvent('input');
        await page.waitForTimeout(200);
        
        let color = await page.evaluate(() => window.memeApp.selectedLayer.color);
        expect(color).toBe('#ff0000');
        console.log('  ✓ 颜色设置成功');
        
        console.log('✓ 文字样式调整测试通过');
    });

    test('1.6 图片旋转测试', async ({ page }) => {
        console.log('\n▶ 测试: 图片旋转');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 向右旋转
        await waitAndClick(page, '#rotate-right');
        await page.waitForTimeout(500);
        
        let rotation = await page.evaluate(() => window.memeApp.imageAdjustments.rotation);
        expect(rotation).toBe(90);
        console.log('  ✓ 向右旋转 90° 成功');
        
        // 向左旋转（恢复）
        await waitAndClick(page, '#rotate-left');
        await page.waitForTimeout(500);
        
        rotation = await page.evaluate(() => window.memeApp.imageAdjustments.rotation);
        expect(rotation).toBe(0);
        console.log('  ✓ 向左旋转恢复成功');
        
        console.log('✓ 图片旋转测试通过');
    });

    test('1.7 图片翻转测试', async ({ page }) => {
        console.log('\n▶ 测试: 图片翻转');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 水平翻转
        await waitAndClick(page, '#flip-h');
        await page.waitForTimeout(300);
        
        let flipH = await page.evaluate(() => window.memeApp.imageAdjustments.flipH);
        expect(flipH).toBe(true);
        console.log('  ✓ 水平翻转成功');
        
        // 垂直翻转
        await waitAndClick(page, '#flip-v');
        await page.waitForTimeout(300);
        
        let flipV = await page.evaluate(() => window.memeApp.imageAdjustments.flipV);
        expect(flipV).toBe(true);
        console.log('  ✓ 垂直翻转成功');
        
        console.log('✓ 图片翻转测试通过');
    });
});

// ============================================
// 2. 趣味功能测试
// ============================================

test.describe('趣味功能测试', () => {
    
    test('2.1 贴纸添加测试', async ({ page }) => {
        console.log('\n▶ 测试: 贴纸添加');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 等待贴纸加载
        await page.waitForSelector('.sticker-item', { state: 'visible', timeout: 5000 });
        
        // 获取第一个贴纸
        const firstSticker = page.locator('.sticker-item').first();
        const emoji = await firstSticker.getAttribute('data-emoji');
        console.log(`  选择贴纸: ${emoji}`);
        
        // 点击添加
        await firstSticker.click();
        await page.waitForTimeout(500);
        
        // 验证图层
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('sticker');
        expect(layers[0].emoji).toBe(emoji);
        
        // 验证属性面板
        await expect(page.locator('#sticker-properties')).toBeVisible();
        
        console.log('✓ 贴纸添加测试通过');
    });

    test('2.2 贴纸缩放和旋转测试', async ({ page }) => {
        console.log('\n▶ 测试: 贴纸缩放和旋转');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 添加贴纸
        await page.waitForSelector('.sticker-item', { state: 'visible' });
        await page.locator('.sticker-item').first().click();
        await page.waitForTimeout(300);
        
        // 调整缩放
        const scaleInput = page.locator('#sticker-scale');
        await scaleInput.fill('150');
        await scaleInput.dispatchEvent('change');
        await page.waitForTimeout(200);
        
        let scale = await page.evaluate(() => window.memeApp.selectedLayer.scale);
        expect(scale).toBe(1.5);
        console.log('  ✓ 缩放调整成功');
        
        // 调整旋转
        const rotationInput = page.locator('#sticker-rotation');
        await rotationInput.fill('45');
        await rotationInput.dispatchEvent('change');
        await page.waitForTimeout(200);
        
        let rotation = await page.evaluate(() => window.memeApp.selectedLayer.rotation);
        expect(rotation).toBe(45);
        console.log('  ✓ 旋转调整成功');
        
        console.log('✓ 贴纸缩放和旋转测试通过');
    });

    test('2.3 边框添加测试', async ({ page }) => {
        console.log('\n▶ 测试: 边框添加');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 点击添加边框
        await waitAndClick(page, '#add-border-btn');
        await page.waitForTimeout(500);
        
        // 验证图层
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('border');
        
        // 验证属性面板
        await expect(page.locator('#border-properties')).toBeVisible();
        
        console.log('✓ 边框添加测试通过');
    });

    test('2.4 涂鸦功能测试', async ({ page }) => {
        console.log('\n▶ 测试: 涂鸦功能');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 选择涂鸦工具
        await waitAndClick(page, '[data-tool="draw"]');
        await page.waitForTimeout(200);
        
        // 验证设置面板显示
        await expect(page.locator('#draw-settings')).toBeVisible();
        console.log('  ✓ 涂鸦工具已选择');
        
        // 获取画布位置并绘制
        const canvas = page.locator('#main-canvas');
        const box = await canvas.boundingBox();
        
        if (box) {
            // 绘制一条线
            await page.mouse.move(box.x + 50, box.y + 50);
            await page.mouse.down();
            await page.mouse.move(box.x + 150, box.y + 150);
            await page.mouse.up();
            
            await page.waitForTimeout(500);
            
            // 验证图层
            const layers = await page.evaluate(() => window.memeApp.layers);
            expect(layers.length).toBe(1);
            expect(layers[0].type).toBe('draw');
            
            console.log('  ✓ 涂鸦绘制成功');
        }
        
        console.log('✓ 涂鸦功能测试通过');
    });

    test('2.5 马赛克功能测试', async ({ page }) => {
        console.log('\n▶ 测试: 马赛克功能');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 选择马赛克工具
        await waitAndClick(page, '[data-tool="mosaic"]');
        await page.waitForTimeout(200);
        
        // 验证设置面板
        await expect(page.locator('#mosaic-settings')).toBeVisible();
        console.log('  ✓ 马赛克工具已选择');
        
        // 在画布上涂抹
        const canvas = page.locator('#main-canvas');
        const box = await canvas.boundingBox();
        
        if (box) {
            await page.mouse.move(box.x + 100, box.y + 100);
            await page.mouse.down();
            await page.mouse.move(box.x + 120, box.y + 120);
            await page.mouse.up();
            
            await page.waitForTimeout(500);
            
            // 验证图层
            const layers = await page.evaluate(() => window.memeApp.layers);
            expect(layers.length).toBe(1);
            expect(layers[0].type).toBe('mosaic');
            
            console.log('  ✓ 马赛克绘制成功');
        }
        
        console.log('✓ 马赛克功能测试通过');
    });

    test('2.6 元素透明度调节测试', async ({ page }) => {
        console.log('\n▶ 测试: 元素透明度调节');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 添加文字
        await page.locator('#new-text-input').fill('透明度测试');
        await waitAndClick(page, '#add-text-btn');
        await page.waitForTimeout(300);
        
        // 调整透明度
        const opacitySlider = page.locator('#text-opacity');
        await opacitySlider.fill('50');
        await opacitySlider.dispatchEvent('input');
        await page.waitForTimeout(200);
        
        // 验证
        const opacity = await page.evaluate(() => window.memeApp.selectedLayer.opacity);
        expect(opacity).toBe(0.5);
        
        console.log('✓ 元素透明度调节测试通过');
    });
});

// ============================================
// 3. 图层逻辑测试
// ============================================

test.describe('图层逻辑测试', () => {
    
    test('3.1 多图层独立渲染测试', async ({ page }) => {
        console.log('\n▶ 测试: 多图层独立渲染');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 添加文字图层
        await page.locator('#new-text-input').fill('文字图层');
        await waitAndClick(page, '#add-text-btn');
        await page.waitForTimeout(200);
        
        // 添加贴纸图层
        await page.waitForSelector('.sticker-item', { state: 'visible' });
        await page.locator('.sticker-item').first().click();
        await page.waitForTimeout(200);
        
        // 添加边框图层
        await waitAndClick(page, '#add-border-btn');
        await page.waitForTimeout(200);
        
        // 验证图层数量和类型
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(3);
        expect(layers[0].type).toBe('text');
        expect(layers[1].type).toBe('sticker');
        expect(layers[2].type).toBe('border');
        
        console.log(`  ✓ 创建了 ${layers.length} 个独立图层`);
        console.log('✓ 多图层独立渲染测试通过');
    });

    test('3.2 图层复制测试', async ({ page }) => {
        console.log('\n▶ 测试: 图层复制');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 添加原始文字
        await page.locator('#new-text-input').fill('原始文字');
        await waitAndClick(page, '#add-text-btn');
        await page.waitForTimeout(300);
        
        // 验证初始状态
        let layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(1);
        
        // 点击复制
        await waitAndClick(page, '#copy-selected');
        await page.waitForTimeout(500);
        
        // 验证复制结果
        layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(2);
        
        const texts = await page.evaluate(() => window.memeApp.layers.map(l => l.text));
        expect(texts[1]).toContain('原始文字');
        
        console.log('✓ 图层复制测试通过');
    });

    test('3.3 图层删除测试', async ({ page }) => {
        console.log('\n▶ 测试: 图层删除');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 添加文字
        await page.locator('#new-text-input').fill('待删除文字');
        await waitAndClick(page, '#add-text-btn');
        await page.waitForTimeout(300);
        
        // 验证存在
        let layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(1);
        
        // 删除
        await waitAndClick(page, '#delete-selected');
        await page.waitForTimeout(300);
        
        // 验证删除
        layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(0);
        
        console.log('✓ 图层删除测试通过');
    });
});

// ============================================
// 4. 撤销重做功能测试
// ============================================

test.describe('撤销重做功能测试', () => {
    
    test('4.1 撤销功能测试', async ({ page }) => {
        console.log('\n▶ 测试: 撤销功能');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 验证撤销按钮初始状态（禁用）
        const undoBtn = page.locator('#undo-btn');
        await expect(undoBtn).toBeDisabled();
        
        // 添加文字
        await page.locator('#new-text-input').fill('撤销测试');
        await waitAndClick(page, '#add-text-btn');
        await page.waitForTimeout(300);
        
        // 验证撤销按钮可用
        await expect(undoBtn).not.toBeDisabled();
        
        // 验证图层存在
        let layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(1);
        
        // 点击撤销
        await waitAndClick(page, '#undo-btn');
        await page.waitForTimeout(500);
        
        // 验证图层已删除
        layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(0);
        
        console.log('✓ 撤销功能测试通过');
    });

    test('4.2 重做功能测试', async ({ page }) => {
        console.log('\n▶ 测试: 重做功能');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        const redoBtn = page.locator('#redo-btn');
        await expect(redoBtn).toBeDisabled();
        
        // 添加文字然后撤销
        await page.locator('#new-text-input').fill('重做测试');
        await waitAndClick(page, '#add-text-btn');
        await page.waitForTimeout(300);
        
        await waitAndClick(page, '#undo-btn');
        await page.waitForTimeout(300);
        
        // 验证重做按钮可用
        await expect(redoBtn).not.toBeDisabled();
        
        // 验证图层已被撤销
        let layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(0);
        
        // 点击重做
        await waitAndClick(page, '#redo-btn');
        await page.waitForTimeout(500);
        
        // 验证图层已恢复
        layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(1);
        
        console.log('✓ 重做功能测试通过');
    });
});

// ============================================
// 5. 导出功能测试
// ============================================

test.describe('导出功能测试', () => {
    
    test('5.1 PNG导出预览测试', async ({ page }) => {
        console.log('\n▶ 测试: PNG导出预览');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 添加文字
        await page.locator('#new-text-input').fill('导出测试');
        await waitAndClick(page, '#add-text-btn');
        await page.waitForTimeout(300);
        
        // 点击导出
        await waitAndClick(page, '#export-btn');
        await page.waitForTimeout(1000);
        
        // 验证导出模态框
        await expect(page.locator('#export-modal')).toBeVisible();
        console.log('  ✓ 导出模态框已显示');
        
        // 选择PNG格式
        await page.locator('#export-format').selectOption('png');
        await page.waitForTimeout(200);
        
        // 验证预览图片
        const previewImage = page.locator('#preview-image');
        const src = await previewImage.getAttribute('src');
        expect(src).toContain('data:image');
        console.log('  ✓ 预览图片已生成');
        
        // 取消导出
        await waitAndClick(page, '#cancel-export');
        await page.waitForTimeout(300);
        
        await expect(page.locator('#export-modal')).not.toBeVisible();
        
        console.log('✓ PNG导出预览测试通过');
    });

    test('5.2 JPG导出质量控制测试', async ({ page }) => {
        console.log('\n▶ 测试: JPG导出质量控制');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 点击导出
        await waitAndClick(page, '#export-btn');
        await page.waitForTimeout(1000);
        
        // 选择JPG格式
        await page.locator('#export-format').selectOption('jpg');
        await page.waitForTimeout(200);
        
        // 验证质量控制显示
        await expect(page.locator('#quality-control')).toBeVisible();
        console.log('  ✓ 质量控制面板已显示');
        
        // 调整质量
        const qualitySlider = page.locator('#export-quality');
        await qualitySlider.fill('0.5');
        await qualitySlider.dispatchEvent('input');
        await page.waitForTimeout(200);
        
        // 验证质量值
        const qualityValue = await page.locator('#quality-value').textContent();
        expect(qualityValue).toBe('50%');
        console.log('  ✓ 质量设置成功');
        
        // 取消导出
        await waitAndClick(page, '#cancel-export');
        await page.waitForTimeout(300);
        
        console.log('✓ JPG导出质量控制测试通过');
    });
});

// ============================================
// 6. 异常场景测试
// ============================================

test.describe('异常场景测试', () => {
    
    test('6.1 无图片时操作按钮状态测试', async ({ page }) => {
        console.log('\n▶ 测试: 无图片时按钮状态');
        
        await waitForPageLoad(page);
        
        // 验证编辑按钮禁用
        await expect(page.locator('#add-text-btn')).toBeDisabled();
        await expect(page.locator('#new-text-input')).toBeDisabled();
        await expect(page.locator('#start-crop')).toBeDisabled();
        await expect(page.locator('#export-btn')).toBeDisabled();
        await expect(page.locator('#brightness')).toBeDisabled();
        await expect(page.locator('#contrast')).toBeDisabled();
        
        console.log('✓ 无图片时按钮状态正确');
    });

    test('6.2 无选中图层时按钮状态测试', async ({ page }) => {
        console.log('\n▶ 测试: 无选中图层时按钮状态');
        
        await waitForPageLoad(page);
        await uploadTestImage(page);
        
        // 验证图层操作按钮禁用
        await expect(page.locator('#delete-selected')).toBeDisabled();
        await expect(page.locator('#copy-selected')).toBeDisabled();
        await expect(page.locator('#layer-up')).toBeDisabled();
        await expect(page.locator('#layer-down')).toBeDisabled();
        
        console.log('✓ 无选中图层时按钮状态正确');
    });
});

// ============================================
// 7. 前后端联调测试
// ============================================

test.describe('前后端联调测试', () => {
    
    test('7.1 服务健康检查API测试', async ({ request }) => {
        console.log('\n▶ 测试: 服务健康检查API');
        
        const response = await request.get(`${TEST_URL}/api/health`);
        expect(response.ok()).toBeTruthy();
        
        const data = await response.json();
        expect(data.status).toBe('ok');
        expect(data.message).toContain('表情包制作工具服务运行正常');
        
        console.log('✓ 服务健康检查API测试通过');
    });

    test('7.2 静态资源加载测试', async ({ request }) => {
        console.log('\n▶ 测试: 静态资源加载');
        
        // 测试CSS
        const cssResponse = await request.get(`${TEST_URL}/static/css/style.css`);
        expect(cssResponse.ok()).toBeTruthy();
        expect(cssResponse.headers()['content-type']).toContain('text/css');
        console.log('  ✓ CSS 加载成功');
        
        // 测试JS
        const jsResponse = await request.get(`${TEST_URL}/static/js/app.js`);
        expect(jsResponse.ok()).toBeTruthy();
        expect(jsResponse.headers()['content-type']).toContain('javascript');
        console.log('  ✓ JS 加载成功');
        
        console.log('✓ 静态资源加载测试通过');
    });

    test('7.3 纯本地离线测试', async ({ page }) => {
        console.log('\n▶ 测试: 纯本地离线验证');
        
        await waitForPageLoad(page);
        await page.waitForTimeout(500);
        
        // 检查所有网络请求
        const requests = await page.evaluate(() => {
            return performance.getEntriesByType('resource')
                .filter(entry => entry.name.startsWith('http'))
                .map(entry => entry.name);
        });
        
        // 验证没有外部请求
        const externalRequests = requests.filter(url => 
            !url.includes('localhost') && 
            !url.includes('127.0.0.1')
        );
        
        expect(externalRequests.length).toBe(0);
        
        if (externalRequests.length > 0) {
            console.warn('  ⚠ 发现外部请求:', externalRequests);
        } else {
            console.log('  ✓ 无外部网络请求');
        }
        
        console.log('✓ 纯本地离线测试通过');
    });
});

// ============================================
// 测试完成总结
// ============================================

test.afterAll(async () => {
    console.log('\n' + '='.repeat(60));
    console.log('E2E 测试执行完成');
    console.log('='.repeat(60));
    console.log('');
    console.log('📊 测试结果:');
    console.log('  - 所有测试用例已执行');
    console.log('  - 失败时自动保存截图到 tests/test-results/');
    console.log('');
    console.log('💡 提示:');
    console.log('  - 使用 --headed 参数可以看到浏览器操作');
    console.log('  - 使用 --reporter=html 可以生成详细报告');
    console.log('');
});

module.exports = { test, expect, TEST_IMAGE_PATH, TEST_URL };
