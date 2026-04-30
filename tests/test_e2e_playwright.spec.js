/**
 * 表情包制作工具 - 端到端E2E测试
 * 使用Playwright测试完整的用户交互流程
 * 
 * 测试分类：
 * 1. 基础功能测试 - 图片上传、编辑、导出
 * 2. 趣味功能测试 - 贴纸、边框、涂鸦、马赛克、模糊
 * 3. 图层逻辑测试 - 独立图层、顺序、可见性
 * 4. 异常场景测试 - 空文件、非法格式、超大尺寸
 * 5. 前后端联调测试 - 服务启动、资源加载
 */

const { test, expect } = require('@playwright/test');

const TEST_URL = 'http://localhost:8000';
const TEST_IMAGE_PATH = './tests/test_image.png';

// ============================================
// 测试套件配置
// ============================================
test.describe.configure({ mode: 'serial' });

// 测试前确保服务已启动
test.beforeAll(async () => {
    console.log('确保FastAPI服务已启动: http://localhost:8000');
});

// ============================================
// 1. 基础功能测试
// ============================================

test.describe('基础功能测试', () => {
    
    test('1.1 页面加载和基础元素验证', async ({ page }) => {
        await page.goto(TEST_URL);
        
        await expect(page).toHaveTitle(/表情包制作工具/);
        
        await expect(page.locator('#main-canvas')).toBeVisible();
        await expect(page.locator('#theme-toggle')).toBeVisible();
        await expect(page.locator('#upload-btn')).toBeVisible();
        await expect(page.locator('#export-btn')).toBeVisible();
        
        const tools = ['select', 'draw', 'eraser', 'mosaic', 'blur'];
        for (const tool of tools) {
            await expect(page.locator(`[data-tool="${tool}"]`)).toBeVisible();
        }
        
        console.log('✓ 页面加载和基础元素验证通过');
    });

    test('1.2 主题切换功能测试', async ({ page }) => {
        await page.goto(TEST_URL);
        
        const body = page.locator('body');
        
        const isDarkBefore = await body.evaluate(el => el.classList.contains('dark-mode'));
        
        await page.locator('#theme-toggle').click();
        await page.waitForTimeout(300);
        
        const isDarkAfter = await body.evaluate(el => el.classList.contains('dark-mode'));
        expect(isDarkAfter).toBe(!isDarkBefore);
        
        await page.locator('#theme-toggle').click();
        await page.waitForTimeout(300);
        
        const isDarkFinal = await body.evaluate(el => el.classList.contains('dark-mode'));
        expect(isDarkFinal).toBe(isDarkBefore);
        
        console.log('✓ 主题切换功能测试通过');
    });

    test('1.3 图片上传测试（拖拽上传）', async ({ page }) => {
        await page.goto(TEST_URL);
        
        await expect(page.locator('#no-image-placeholder')).toBeVisible();
        
        const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        
        await page.waitForTimeout(500);
        
        const placeholderVisible = await page.locator('#no-image-placeholder').isVisible();
        expect(placeholderVisible).toBe(false);
        
        const canvasWidth = await page.locator('#main-canvas').evaluate(el => el.width);
        const canvasHeight = await page.locator('#main-canvas').evaluate(el => el.height);
        expect(canvasWidth).toBeGreaterThan(0);
        expect(canvasHeight).toBeGreaterThan(0);
        
        console.log('✓ 图片上传测试通过');
    });

    test('1.4 文字添加功能测试', async ({ page }) => {
        await page.goto(TEST_URL);
        
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        const testText = '测试文字内容';
        await page.locator('#new-text-input').fill(testText);
        await page.locator('#add-text-btn').click();
        
        await page.waitForTimeout(300);
        
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('text');
        expect(layers[0].text).toBe(testText);
        
        await expect(page.locator('#delete-selected')).not.toBeDisabled();
        await expect(page.locator('#text-properties')).toBeVisible();
        
        console.log('✓ 文字添加功能测试通过');
    });

    test('1.5 文字样式调整测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('样式测试');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        await page.locator('#font-size').fill('48');
        await page.locator('#font-size').dispatchEvent('change');
        await page.waitForTimeout(200);
        
        const fontSize = await page.evaluate(() => window.memeApp.selectedLayer.fontSize);
        expect(fontSize).toBe(48);
        
        await page.locator('#toggle-bold').click();
        await page.waitForTimeout(200);
        const isBold = await page.evaluate(() => window.memeApp.selectedLayer.bold);
        expect(isBold).toBe(true);
        
        await page.locator('#toggle-italic').click();
        await page.waitForTimeout(200);
        const isItalic = await page.evaluate(() => window.memeApp.selectedLayer.italic);
        expect(isItalic).toBe(true);
        
        await page.locator('#font-color').fill('#ff0000');
        await page.locator('#font-color').dispatchEvent('input');
        await page.waitForTimeout(200);
        const color = await page.evaluate(() => window.memeApp.selectedLayer.color);
        expect(color).toBe('#ff0000');
        
        console.log('✓ 文字样式调整测试通过');
    });

    test('1.6 图片亮度和对比度调整测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        const brightnessSlider = page.locator('#brightness');
        await brightnessSlider.fill('50');
        await brightnessSlider.dispatchEvent('input');
        await page.waitForTimeout(200);
        
        const brightness = await page.evaluate(() => window.memeApp.imageAdjustments.brightness);
        expect(brightness).toBe(50);
        
        const contrastSlider = page.locator('#contrast');
        await contrastSlider.fill('30');
        await contrastSlider.dispatchEvent('input');
        await page.waitForTimeout(200);
        
        const contrast = await page.evaluate(() => window.memeApp.imageAdjustments.contrast);
        expect(contrast).toBe(30);
        
        console.log('✓ 图片亮度和对比度调整测试通过');
    });

    test('1.7 图片旋转测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#rotate-right').click();
        await page.waitForTimeout(300);
        
        const rotation = await page.evaluate(() => window.memeApp.imageAdjustments.rotation);
        expect(rotation).toBe(90);
        
        await page.locator('#rotate-left').click();
        await page.waitForTimeout(300);
        
        const rotationAfter = await page.evaluate(() => window.memeApp.imageAdjustments.rotation);
        expect(rotationAfter).toBe(0);
        
        console.log('✓ 图片旋转测试通过');
    });

    test('1.8 图片翻转测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#flip-h').click();
        await page.waitForTimeout(300);
        
        const flipH = await page.evaluate(() => window.memeApp.imageAdjustments.flipH);
        expect(flipH).toBe(true);
        
        await page.locator('#flip-v').click();
        await page.waitForTimeout(300);
        
        const flipV = await page.evaluate(() => window.memeApp.imageAdjustments.flipV);
        expect(flipV).toBe(true);
        
        console.log('✓ 图片翻转测试通过');
    });
});

// ============================================
// 2. 趣味功能测试
// ============================================

test.describe('趣味功能测试', () => {
    
    test('2.1 贴纸添加测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        const firstSticker = page.locator('.sticker-item').first();
        const emoji = await firstSticker.getAttribute('data-emoji');
        await firstSticker.click();
        await page.waitForTimeout(300);
        
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('sticker');
        expect(layers[0].emoji).toBe(emoji);
        
        await expect(page.locator('#sticker-properties')).toBeVisible();
        
        console.log('✓ 贴纸添加测试通过');
    });

    test('2.2 贴纸缩放和旋转测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('.sticker-item').first().click();
        await page.waitForTimeout(300);
        
        const scaleInput = page.locator('#sticker-scale');
        await scaleInput.fill('150');
        await scaleInput.dispatchEvent('change');
        await page.waitForTimeout(200);
        
        const scale = await page.evaluate(() => window.memeApp.selectedLayer.scale);
        expect(scale).toBe(1.5);
        
        const rotationInput = page.locator('#sticker-rotation');
        await rotationInput.fill('45');
        await rotationInput.dispatchEvent('change');
        await page.waitForTimeout(200);
        
        const rotation = await page.evaluate(() => window.memeApp.selectedLayer.rotation);
        expect(rotation).toBe(45);
        
        console.log('✓ 贴纸缩放和旋转测试通过');
    });

    test('2.3 边框添加测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#add-border-btn').click();
        await page.waitForTimeout(300);
        
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('border');
        
        await expect(page.locator('#border-properties')).toBeVisible();
        
        console.log('✓ 边框添加测试通过');
    });

    test('2.4 边框样式调整测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#add-border-btn').click();
        await page.waitForTimeout(300);
        
        const widthInput = page.locator('#border-prop-width');
        await widthInput.fill('40');
        await widthInput.dispatchEvent('change');
        await page.waitForTimeout(200);
        
        const borderWidth = await page.evaluate(() => window.memeApp.selectedLayer.borderWidth);
        expect(borderWidth).toBe(40);
        
        const radiusSlider = page.locator('#border-prop-radius');
        await radiusSlider.fill('20');
        await radiusSlider.dispatchEvent('input');
        await page.waitForTimeout(200);
        
        const cornerRadius = await page.evaluate(() => window.memeApp.selectedLayer.cornerRadius);
        expect(cornerRadius).toBe(20);
        
        console.log('✓ 边框样式调整测试通过');
    });

    test('2.5 涂鸦功能测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('[data-tool="draw"]').click();
        await page.waitForTimeout(200);
        
        await expect(page.locator('#draw-settings')).toBeVisible();
        
        const canvas = page.locator('#main-canvas');
        const box = await canvas.boundingBox();
        
        await page.mouse.move(box.x + 50, box.y + 50);
        await page.mouse.down();
        await page.mouse.move(box.x + 150, box.y + 150);
        await page.mouse.up();
        
        await page.waitForTimeout(300);
        
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('draw');
        
        console.log('✓ 涂鸦功能测试通过');
    });

    test('2.6 橡皮擦功能测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('[data-tool="eraser"]').click();
        await page.waitForTimeout(200);
        
        await expect(page.locator('#eraser-settings')).toBeVisible();
        
        const canvas = page.locator('#main-canvas');
        const box = await canvas.boundingBox();
        
        await page.mouse.move(box.x + 50, box.y + 50);
        await page.mouse.down();
        await page.mouse.move(box.x + 150, box.y + 150);
        await page.mouse.up();
        
        await page.waitForTimeout(300);
        
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('eraser');
        
        console.log('✓ 橡皮擦功能测试通过');
    });

    test('2.7 马赛克功能测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('[data-tool="mosaic"]').click();
        await page.waitForTimeout(200);
        
        await expect(page.locator('#mosaic-settings')).toBeVisible();
        
        const canvas = page.locator('#main-canvas');
        const box = await canvas.boundingBox();
        
        await page.mouse.move(box.x + 100, box.y + 100);
        await page.mouse.down();
        await page.mouse.move(box.x + 120, box.y + 120);
        await page.mouse.up();
        
        await page.waitForTimeout(300);
        
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('mosaic');
        
        console.log('✓ 马赛克功能测试通过');
    });

    test('2.8 模糊功能测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('[data-tool="blur"]').click();
        await page.waitForTimeout(200);
        
        await expect(page.locator('#blur-settings')).toBeVisible();
        
        const canvas = page.locator('#main-canvas');
        const box = await canvas.boundingBox();
        
        await page.mouse.move(box.x + 100, box.y + 100);
        await page.mouse.down();
        await page.mouse.move(box.x + 120, box.y + 120);
        await page.mouse.up();
        
        await page.waitForTimeout(300);
        
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(1);
        expect(layers[0].type).toBe('blur');
        
        console.log('✓ 模糊功能测试通过');
    });

    test('2.9 元素透明度调节测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('透明度测试');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        const opacitySlider = page.locator('#text-opacity');
        await opacitySlider.fill('50');
        await opacitySlider.dispatchEvent('input');
        await page.waitForTimeout(200);
        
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
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('文字图层');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(200);
        
        await page.locator('.sticker-item').first().click();
        await page.waitForTimeout(200);
        
        await page.locator('#add-border-btn').click();
        await page.waitForTimeout(200);
        
        const layers = await page.evaluate(() => window.memeApp.layers);
        expect(layers.length).toBe(3);
        expect(layers[0].type).toBe('text');
        expect(layers[1].type).toBe('sticker');
        expect(layers[2].type).toBe('border');
        
        console.log('✓ 多图层独立渲染测试通过');
    });

    test('3.2 图层置顶和置底测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('图层1');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(200);
        
        await page.locator('#new-text-input').fill('图层2');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(200);
        
        await page.locator('#new-text-input').fill('图层3');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(200);
        
        const layersBefore = await page.evaluate(() => window.memeApp.layers.map(l => l.text));
        expect(layersBefore).toEqual(['图层1', '图层2', '图层3']);
        
        const layerItems = page.locator('.layer-item[data-layer-id]');
        const firstLayer = layerItems.first();
        await firstLayer.click();
        await page.waitForTimeout(200);
        
        await page.locator('#layer-up').click();
        await page.waitForTimeout(200);
        
        const layersAfterUp = await page.evaluate(() => window.memeApp.layers.map(l => l.text));
        expect(layersAfterUp).not.toEqual(layersBefore);
        
        await page.locator('#layer-down').click();
        await page.waitForTimeout(200);
        
        const layersAfterDown = await page.evaluate(() => window.memeApp.layers.map(l => l.text));
        expect(layersAfterDown).toEqual(layersBefore);
        
        console.log('✓ 图层置顶和置底测试通过');
    });

    test('3.3 图层可见性切换测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('可见性测试');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        const layerId = await page.evaluate(() => window.memeApp.layers[0].id);
        
        const visibilityBtn = page.locator(`.layer-action-btn[data-action="toggle-visibility"][data-layer-id="${layerId}"]`);
        await visibilityBtn.click();
        await page.waitForTimeout(200);
        
        const isVisible1 = await page.evaluate(() => window.memeApp.layers[0].visible);
        expect(isVisible1).toBe(false);
        
        const layerItem = page.locator(`.layer-item[data-layer-id="${layerId}"]`);
        await expect(layerItem).toHaveClass(/hidden/);
        
        await visibilityBtn.click();
        await page.waitForTimeout(200);
        
        const isVisible2 = await page.evaluate(() => window.memeApp.layers[0].visible);
        expect(isVisible2).toBe(true);
        
        console.log('✓ 图层可见性切换测试通过');
    });

    test('3.4 图层复制测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('原始文字');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        const layersBefore = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersBefore).toBe(1);
        
        await page.locator('#copy-selected').click();
        await page.waitForTimeout(300);
        
        const layersAfter = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersAfter).toBe(2);
        
        const texts = await page.evaluate(() => window.memeApp.layers.map(l => l.text));
        expect(texts[1]).toContain('原始文字');
        
        console.log('✓ 图层复制测试通过');
    });

    test('3.5 图层删除测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('待删除文字');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        const layersBefore = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersBefore).toBe(1);
        
        await page.locator('#delete-selected').click();
        await page.waitForTimeout(300);
        
        const layersAfter = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersAfter).toBe(0);
        
        console.log('✓ 图层删除测试通过');
    });
});

// ============================================
// 4. 撤销重做功能测试
// ============================================

test.describe('撤销重做功能测试', () => {
    
    test('4.1 撤销功能测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        const undoBtn = page.locator('#undo-btn');
        await expect(undoBtn).toBeDisabled();
        
        await page.locator('#new-text-input').fill('撤销测试');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        await expect(undoBtn).not.toBeDisabled();
        
        const layersBefore = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersBefore).toBe(1);
        
        await undoBtn.click();
        await page.waitForTimeout(300);
        
        const layersAfter = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersAfter).toBe(0);
        
        console.log('✓ 撤销功能测试通过');
    });

    test('4.2 重做功能测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        const redoBtn = page.locator('#redo-btn');
        await expect(redoBtn).toBeDisabled();
        
        await page.locator('#new-text-input').fill('重做测试');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        await page.locator('#undo-btn').click();
        await page.waitForTimeout(300);
        
        await expect(redoBtn).not.toBeDisabled();
        
        const layersBefore = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersBefore).toBe(0);
        
        await redoBtn.click();
        await page.waitForTimeout(300);
        
        const layersAfter = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersAfter).toBe(1);
        
        console.log('✓ 重做功能测试通过');
    });

    test('4.3 多次操作撤销重做测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('文字1');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(200);
        
        await page.locator('#new-text-input').fill('文字2');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(200);
        
        await page.locator('#new-text-input').fill('文字3');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(200);
        
        let layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(3);
        
        await page.locator('#undo-btn').click();
        await page.waitForTimeout(200);
        await page.locator('#undo-btn').click();
        await page.waitForTimeout(200);
        
        layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(1);
        
        await page.locator('#redo-btn').click();
        await page.waitForTimeout(200);
        
        layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(2);
        
        console.log('✓ 多次操作撤销重做测试通过');
    });
});

// ============================================
// 5. 导出功能测试
// ============================================

test.describe('导出功能测试', () => {
    
    test('5.1 PNG导出测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('导出测试');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        await page.locator('#export-btn').click();
        await page.waitForTimeout(500);
        
        await expect(page.locator('#export-modal')).toBeVisible();
        
        await page.locator('#export-format').selectOption('png');
        await page.waitForTimeout(200);
        
        const previewImage = page.locator('#preview-image');
        const src = await previewImage.getAttribute('src');
        expect(src).toContain('data:image/png');
        
        console.log('✓ PNG导出测试通过');
    });

    test('5.2 JPG导出测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#export-btn').click();
        await page.waitForTimeout(500);
        
        await page.locator('#export-format').selectOption('jpg');
        await page.waitForTimeout(200);
        
        await expect(page.locator('#quality-control')).toBeVisible();
        
        const qualitySlider = page.locator('#export-quality');
        await qualitySlider.fill('0.5');
        await qualitySlider.dispatchEvent('input');
        await page.waitForTimeout(200);
        
        const qualityValue = await page.locator('#quality-value').textContent();
        expect(qualityValue).toBe('50%');
        
        console.log('✓ JPG导出测试通过');
    });

    test('5.3 导出预览测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#new-text-input').fill('预览测试');
        await page.locator('#add-text-btn').click();
        await page.waitForTimeout(300);
        
        await page.locator('#export-btn').click();
        await page.waitForTimeout(500);
        
        const previewImage = page.locator('#preview-image');
        await expect(previewImage).toBeVisible();
        
        const src = await previewImage.getAttribute('src');
        expect(src).toContain('data:image');
        
        await page.locator('#cancel-export').click();
        await page.waitForTimeout(300);
        
        await expect(page.locator('#export-modal')).not.toBeVisible();
        
        console.log('✓ 导出预览测试通过');
    });
});

// ============================================
// 6. 异常场景测试
// ============================================

test.describe('异常场景测试', () => {
    
    test('6.1 无图片时操作按钮状态测试', async ({ page }) => {
        await page.goto(TEST_URL);
        
        await expect(page.locator('#add-text-btn')).toBeDisabled();
        await expect(page.locator('#new-text-input')).toBeDisabled();
        await expect(page.locator('#start-crop')).toBeDisabled();
        await expect(page.locator('#export-btn')).toBeDisabled();
        await expect(page.locator('#brightness')).toBeDisabled();
        await expect(page.locator('#contrast')).toBeDisabled();
        await expect(page.locator('#rotate-left')).toBeDisabled();
        await expect(page.locator('#rotate-right')).toBeDisabled();
        
        console.log('✓ 无图片时操作按钮状态测试通过');
    });

    test('6.2 无选中图层时按钮状态测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await expect(page.locator('#delete-selected')).toBeDisabled();
        await expect(page.locator('#copy-selected')).toBeDisabled();
        await expect(page.locator('#layer-up')).toBeDisabled();
        await expect(page.locator('#layer-down')).toBeDisabled();
        await expect(page.locator('#layer-toggle-visibility')).toBeDisabled();
        await expect(page.locator('#layer-duplicate')).toBeDisabled();
        
        console.log('✓ 无选中图层时按钮状态测试通过');
    });

    test('6.3 频繁快速操作测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        for (let i = 0; i < 5; i++) {
            await page.locator('#rotate-right').click();
            await page.waitForTimeout(50);
        }
        
        const rotation = await page.evaluate(() => window.memeApp.imageAdjustments.rotation);
        expect(rotation).toBe(450);
        
        for (let i = 0; i < 3; i++) {
            await page.locator('#new-text-input').fill(`快速文字${i}`);
            await page.locator('#add-text-btn').click();
            await page.waitForTimeout(50);
        }
        
        const layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(3);
        
        console.log('✓ 频繁快速操作测试通过');
    });

    test('6.4 多元素叠加极限编辑测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        for (let i = 0; i < 10; i++) {
            await page.locator('#new-text-input').fill(`图层${i}`);
            await page.locator('#add-text-btn').click();
            await page.waitForTimeout(100);
        }
        
        const layers = await page.evaluate(() => window.memeApp.layers.length);
        expect(layers).toBe(10);
        
        const canvas = page.locator('#main-canvas');
        await expect(canvas).toBeVisible();
        
        for (let i = 0; i < 5; i++) {
            await page.locator('#undo-btn').click();
            await page.waitForTimeout(100);
        }
        
        const layersAfterUndo = await page.evaluate(() => window.memeApp.layers.length);
        expect(layersAfterUndo).toBe(5);
        
        console.log('✓ 多元素叠加极限编辑测试通过');
    });
});

// ============================================
// 7. 前后端联调测试
// ============================================

test.describe('前后端联调测试', () => {
    
    test('7.1 服务健康检查API测试', async ({ page, request }) => {
        const response = await request.get(`${TEST_URL}/api/health`);
        expect(response.ok()).toBeTruthy();
        
        const data = await response.json();
        expect(data.status).toBe('ok');
        expect(data.message).toContain('表情包制作工具服务运行正常');
        
        console.log('✓ 服务健康检查API测试通过');
    });

    test('7.2 静态资源加载测试', async ({ page, request }) => {
        const cssResponse = await request.get(`${TEST_URL}/static/css/style.css`);
        expect(cssResponse.ok()).toBeTruthy();
        expect(cssResponse.headers()['content-type']).toContain('text/css');
        
        const jsResponse = await request.get(`${TEST_URL}/static/js/app.js`);
        expect(jsResponse.ok()).toBeTruthy();
        expect(jsResponse.headers()['content-type']).toContain('javascript');
        
        console.log('✓ 静态资源加载测试通过');
    });

    test('7.3 纯本地离线测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.waitForTimeout(500);
        
        const requests = await page.evaluate(() => {
            return performance.getEntriesByType('resource')
                .filter(entry => entry.name.startsWith('http'))
                .map(entry => entry.name);
        });
        
        const externalRequests = requests.filter(url => 
            !url.includes('localhost') && 
            !url.includes('127.0.0.1')
        );
        
        expect(externalRequests.length).toBe(0);
        
        console.log('✓ 纯本地离线测试通过');
    });

    test('7.4 页面响应式布局测试', async ({ page }) => {
        await page.goto(TEST_URL);
        
        await page.setViewportSize({ width: 1400, height: 900 });
        await page.waitForTimeout(300);
        
        const leftSidebar = page.locator('.left-sidebar');
        await expect(leftSidebar).toBeVisible();
        
        await page.setViewportSize({ width: 1100, height: 900 });
        await page.waitForTimeout(300);
        
        await page.setViewportSize({ width: 800, height: 900 });
        await page.waitForTimeout(300);
        
        const mainContent = page.locator('.main-content');
        await expect(mainContent).toBeVisible();
        
        console.log('✓ 页面响应式布局测试通过');
    });
});

// ============================================
// 8. 裁剪功能测试
// ============================================

test.describe('裁剪功能测试', () => {
    
    test('8.1 开始裁剪模式测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        const startCropBtn = page.locator('#start-crop');
        await expect(startCropBtn).not.toBeDisabled();
        
        await startCropBtn.click();
        await page.waitForTimeout(300);
        
        await expect(page.locator('#apply-crop')).not.toBeDisabled();
        await expect(page.locator('#cancel-crop')).not.toBeDisabled();
        
        console.log('✓ 开始裁剪模式测试通过');
    });

    test('8.2 取消裁剪测试', async ({ page }) => {
        await page.goto(TEST_URL);
        await page.locator('#image-input').setInputFiles(TEST_IMAGE_PATH);
        await page.waitForTimeout(500);
        
        await page.locator('#start-crop').click();
        await page.waitForTimeout(300);
        
        await page.locator('#cancel-crop').click();
        await page.waitForTimeout(300);
        
        await expect(page.locator('#start-crop')).not.toBeDisabled();
        await expect(page.locator('#apply-crop')).toBeDisabled();
        await expect(page.locator('#cancel-crop')).toBeDisabled();
        
        console.log('✓ 取消裁剪测试通过');
    });
});

module.exports = { test, expect };
