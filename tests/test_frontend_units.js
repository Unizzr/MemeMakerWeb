/**
 * 表情包制作工具 - 前端JavaScript单元测试
 * 测试覆盖：图层类、核心功能、业务逻辑
 * 
 * 运行方式：在浏览器控制台执行，或使用测试框架
 */

// ============================================
// 图层类单元测试
// ============================================

class TestLayerClass {
    /**
     * 测试基础图层创建
     */
    testLayerCreation() {
        console.log('测试: 基础图层创建');
        
        const layer = new Layer({
            type: 'test',
            name: '测试图层',
            x: 100,
            y: 200,
            opacity: 0.8
        });
        
        console.assert(layer.id, '图层应该有唯一ID');
        console.assert(layer.type === 'test', `图层类型应该是'test'，实际是'${layer.type}'`);
        console.assert(layer.name === '测试图层', `图层名称应该是'测试图层'，实际是'${layer.name}'`);
        console.assert(layer.x === 100, `x坐标应该是100，实际是${layer.x}`);
        console.assert(layer.y === 200, `y坐标应该是200，实际是${layer.y}`);
        console.assert(layer.opacity === 0.8, `不透明度应该是0.8，实际是${layer.opacity}`);
        console.assert(layer.visible === true, '默认应该可见');
        console.assert(layer.locked === false, '默认不应该锁定');
        
        console.log('✓ 基础图层创建测试通过');
        return true;
    }

    /**
     * 测试图层克隆
     */
    testLayerClone() {
        console.log('测试: 图层克隆');
        
        const original = new Layer({
            type: 'test',
            name: '原始图层',
            x: 50,
            y: 50,
            opacity: 0.5,
            rotation: 45,
            scale: 1.5
        });
        
        const cloned = original.clone();
        
        console.assert(cloned.id !== original.id, '克隆图层应该有不同的ID');
        console.assert(cloned.name === '原始图层 副本', `克隆图层名称应该包含'副本'，实际是'${cloned.name}'`);
        console.assert(cloned.type === original.type, '克隆图层类型应该相同');
        console.assert(cloned.opacity === original.opacity, '克隆图层不透明度应该相同');
        console.assert(cloned.rotation === original.rotation, '克隆图层旋转角度应该相同');
        console.assert(cloned.scale === original.scale, '克隆图层缩放比例应该相同');
        
        console.log('✓ 图层克隆测试通过');
        return true;
    }

    /**
     * 测试图层边界
     */
    testLayerBounds() {
        console.log('测试: 图层边界');
        
        const layer = new Layer({ x: 100, y: 100 });
        const bounds = layer.getBounds();
        
        console.assert(bounds.x === 50, `边界x应该是50，实际是${bounds.x}`);
        console.assert(bounds.y === 50, `边界y应该是50，实际是${bounds.y}`);
        console.assert(bounds.width === 100, `边界宽度应该是100，实际是${bounds.width}`);
        console.assert(bounds.height === 100, `边界高度应该是100，实际是${bounds.height}`);
        
        console.log('✓ 图层边界测试通过');
        return true;
    }

    /**
     * 测试点是否在图层内
     */
    testContainsPoint() {
        console.log('测试: 点包含检测');
        
        const layer = new Layer({ x: 100, y: 100 });
        
        console.assert(layer.containsPoint(100, 100) === true, '中心点应该在图层内');
        console.assert(layer.containsPoint(50, 50) === true, '左上角应该在图层内');
        console.assert(layer.containsPoint(150, 150) === true, '右下角应该在图层内');
        console.assert(layer.containsPoint(0, 0) === false, '远点不应该在图层内');
        console.assert(layer.containsPoint(200, 200) === false, '远点不应该在图层内');
        
        console.log('✓ 点包含检测测试通过');
        return true;
    }
}

// ============================================
// 文字图层测试
// ============================================

class TestTextLayer {
    testTextLayerCreation() {
        console.log('测试: 文字图层创建');
        
        const textLayer = new TextLayer({
            text: '测试文字',
            fontSize: 32,
            color: '#ffffff',
            strokeColor: '#000000',
            strokeWidth: 2,
            bold: true,
            italic: false,
            align: 'center'
        });
        
        console.assert(textLayer.type === 'text', `类型应该是'text'，实际是'${textLayer.type}'`);
        console.assert(textLayer.text === '测试文字', `文字内容应该是'测试文字'`);
        console.assert(textLayer.fontSize === 32, `字体大小应该是32，实际是${textLayer.fontSize}`);
        console.assert(textLayer.color === '#ffffff', `颜色应该是'#ffffff'`);
        console.assert(textLayer.bold === true, '应该是粗体');
        console.assert(textLayer.italic === false, '不应该是斜体');
        console.assert(textLayer.align === 'center', `对齐方式应该是'center'`);
        
        console.log('✓ 文字图层创建测试通过');
        return true;
    }

    testTextLayerClone() {
        console.log('测试: 文字图层克隆');
        
        const original = new TextLayer({
            text: '原始文字',
            fontSize: 24,
            color: '#ff0000',
            bold: true
        });
        
        const cloned = original.clone();
        
        console.assert(cloned.text === original.text, '克隆文字内容应该相同');
        console.assert(cloned.fontSize === original.fontSize, '克隆字体大小应该相同');
        console.assert(cloned.color === original.color, '克隆颜色应该相同');
        console.assert(cloned.bold === original.bold, '克隆粗体属性应该相同');
        console.assert(cloned.id !== original.id, '克隆应该有不同的ID');
        
        console.log('✓ 文字图层克隆测试通过');
        return true;
    }
}

// ============================================
// 贴纸图层测试
// ============================================

class TestStickerLayer {
    testStickerLayerCreation() {
        console.log('测试: 贴纸图层创建');
        
        const sticker = new StickerLayer({
            emoji: '😊',
            size: 48,
            category: 'emoji',
            x: 200,
            y: 150
        });
        
        console.assert(sticker.type === 'sticker', `类型应该是'sticker'`);
        console.assert(sticker.emoji === '😊', `表情应该是'😊'`);
        console.assert(sticker.size === 48, `大小应该是48，实际是${sticker.size}`);
        console.assert(sticker.category === 'emoji', `分类应该是'emoji'`);
        
        console.log('✓ 贴纸图层创建测试通过');
        return true;
    }

    testStickerBounds() {
        console.log('测试: 贴纸图层边界');
        
        const sticker = new StickerLayer({
            emoji: '😊',
            size: 48,
            scale: 2,
            x: 100,
            y: 100
        });
        
        const bounds = sticker.getBounds();
        const expectedSize = 48 * 2;
        
        console.assert(bounds.width === expectedSize, `边界宽度应该是${expectedSize}，实际是${bounds.width}`);
        console.assert(bounds.height === expectedSize, `边界高度应该是${expectedSize}，实际是${bounds.height}`);
        
        console.log('✓ 贴纸图层边界测试通过');
        return true;
    }
}

// ============================================
// 涂鸦图层测试
// ============================================

class TestDrawLayer {
    testDrawLayerCreation() {
        console.log('测试: 涂鸦图层创建');
        
        const draw = new DrawLayer();
        
        console.assert(draw.type === 'draw', `类型应该是'draw'`);
        console.assert(Array.isArray(draw.paths), 'paths应该是数组');
        console.assert(draw.paths.length === 0, '初始paths应该为空');
        
        console.log('✓ 涂鸦图层创建测试通过');
        return true;
    }

    testPathManagement() {
        console.log('测试: 路径管理');
        
        const draw = new DrawLayer();
        
        draw.startPath(10, 10, '#ff0000', 5, 1, 100);
        console.assert(draw.currentPath !== null, '开始路径后currentPath不应该为空');
        
        draw.continuePath(20, 20);
        draw.continuePath(30, 15);
        console.assert(draw.currentPath.points.length === 3, `应该有3个点，实际是${draw.currentPath.points.length}`);
        
        const success = draw.endPath();
        console.assert(success === true, '结束路径应该返回true');
        console.assert(draw.paths.length === 1, `应该有1条路径，实际是${draw.paths.length}`);
        console.assert(draw.currentPath === null, '结束路径后currentPath应该为空');
        
        console.log('✓ 路径管理测试通过');
        return true;
    }

    testDrawLayerClone() {
        console.log('测试: 涂鸦图层克隆');
        
        const original = new DrawLayer();
        original.startPath(10, 10, '#ff0000', 5, 1, 100);
        original.continuePath(20, 20);
        original.endPath();
        
        const cloned = original.clone();
        
        console.assert(cloned.paths.length === original.paths.length, '克隆路径数量应该相同');
        console.assert(cloned.paths[0].points.length === original.paths[0].points.length, '克隆路径点数量应该相同');
        console.assert(cloned.id !== original.id, '克隆应该有不同的ID');
        
        console.log('✓ 涂鸦图层克隆测试通过');
        return true;
    }
}

// ============================================
// 边框图层测试
// ============================================

class TestBorderLayer {
    testBorderLayerCreation() {
        console.log('测试: 边框图层创建');
        
        const border = new BorderLayer({
            borderWidth: 20,
            borderColor: '#ff0000',
            borderStyle: 'dashed',
            cornerRadius: 10,
            innerPadding: 5
        });
        
        console.assert(border.type === 'border', `类型应该是'border'`);
        console.assert(border.borderWidth === 20, `边框宽度应该是20，实际是${border.borderWidth}`);
        console.assert(border.borderColor === '#ff0000', `边框颜色应该是'#ff0000'`);
        console.assert(border.borderStyle === 'dashed', `边框样式应该是'dashed'`);
        console.assert(border.cornerRadius === 10, `圆角半径应该是10，实际是${border.cornerRadius}`);
        
        console.log('✓ 边框图层创建测试通过');
        return true;
    }
}

// ============================================
// 马赛克和模糊图层测试
// ============================================

class TestMosaicBlurLayers {
    testMosaicLayerCreation() {
        console.log('测试: 马赛克图层创建');
        
        const mosaic = new MosaicLayer({
            mosaicSize: 20,
            brushSize: 40
        });
        
        console.assert(mosaic.type === 'mosaic', `类型应该是'mosaic'`);
        console.assert(mosaic.mosaicSize === 20, `马赛克块大小应该是20，实际是${mosaic.mosaicSize}`);
        console.assert(mosaic.brushSize === 40, `画笔大小应该是40，实际是${mosaic.brushSize}`);
        console.assert(Array.isArray(mosaic.areas), 'areas应该是数组');
        
        console.log('✓ 马赛克图层创建测试通过');
        return true;
    }

    testBlurLayerCreation() {
        console.log('测试: 模糊图层创建');
        
        const blur = new BlurLayer({
            blurStrength: 8,
            brushSize: 50
        });
        
        console.assert(blur.type === 'blur', `类型应该是'blur'`);
        console.assert(blur.blurStrength === 8, `模糊强度应该是8，实际是${blur.blurStrength}`);
        console.assert(blur.brushSize === 50, `画笔大小应该是50，实际是${blur.brushSize}`);
        
        console.log('✓ 模糊图层创建测试通过');
        return true;
    }

    testMosaicAreaAddition() {
        console.log('测试: 马赛克区域添加');
        
        const mosaic = new MosaicLayer();
        mosaic.addArea(100, 100);
        mosaic.addArea(200, 200);
        
        console.assert(mosaic.areas.length === 2, `应该有2个区域，实际是${mosaic.areas.length}`);
        console.assert(mosaic.areas[0].x === 100, `第一个区域x应该是100`);
        console.assert(mosaic.areas[1].y === 200, `第二个区域y应该是200`);
        
        console.log('✓ 马赛克区域添加测试通过');
        return true;
    }
}

// ============================================
// 颜色验证工具函数测试
// ============================================

class TestUtilityFunctions {
    testIsValidHexColor() {
        console.log('测试: 十六进制颜色验证');
        
        const testApp = {
            isValidHexColor: function(hex) {
                return /^#([0-9A-Fa-f]{3}){1,2}$/.test(hex);
            }
        };
        
        const validColors = ['#ffffff', '#000000', '#ff0000', '#FFF', '#abc', '#123456'];
        const invalidColors = ['#gggggg', 'ffffff', '#12345', '#1234567', 'red', ''];
        
        validColors.forEach(color => {
            console.assert(testApp.isValidHexColor(color) === true, `'${color}' 应该是有效的颜色`);
        });
        
        invalidColors.forEach(color => {
            console.assert(testApp.isValidHexColor(color) === false, `'${color}' 应该是无效的颜色`);
        });
        
        console.log('✓ 十六进制颜色验证测试通过');
        return true;
    }
}

// ============================================
// 历史记录功能测试
// ============================================

class TestHistoryFunctionality {
    testHistorySerialization() {
        console.log('测试: 图层序列化与反序列化');
        
        const testApp = {
            serializeLayers: function(layers) {
                return layers.map(layer => {
                    return {
                        ...layer,
                        __type: layer.type
                    };
                });
            },
            
            deserializeLayers: function(layerData) {
                return layerData.map(data => {
                    let layer;
                    switch (data.__type) {
                        case 'text':
                            layer = new TextLayer(data);
                            break;
                        case 'sticker':
                            layer = new StickerLayer(data);
                            break;
                        case 'draw':
                            layer = new DrawLayer(data);
                            layer.paths = data.paths || [];
                            break;
                        case 'border':
                            layer = new BorderLayer(data);
                            break;
                        default:
                            layer = new Layer(data);
                    }
                    return layer;
                });
            }
        };
        
        const originalLayers = [
            new TextLayer({ text: '测试文字', x: 100, y: 100 }),
            new StickerLayer({ emoji: '😊', x: 200, y: 200 }),
            new BorderLayer({ borderWidth: 20 })
        ];
        
        const serialized = testApp.serializeLayers(originalLayers);
        
        console.assert(serialized.length === 3, `序列化后应该有3个图层，实际是${serialized.length}`);
        console.assert(serialized[0].__type === 'text', '第一个图层类型标记应该是text');
        console.assert(serialized[1].__type === 'sticker', '第二个图层类型标记应该是sticker');
        console.assert(serialized[2].__type === 'border', '第三个图层类型标记应该是border');
        
        const deserialized = testApp.deserializeLayers(serialized);
        
        console.assert(deserialized.length === 3, `反序列化后应该有3个图层，实际是${deserialized.length}`);
        console.assert(deserialized[0] instanceof TextLayer, '第一个应该是TextLayer实例');
        console.assert(deserialized[1] instanceof StickerLayer, '第二个应该是StickerLayer实例');
        console.assert(deserialized[2] instanceof BorderLayer, '第三个应该是BorderLayer实例');
        console.assert(deserialized[0].text === '测试文字', '文字内容应该保持');
        console.assert(deserialized[1].emoji === '😊', '表情应该保持');
        
        console.log('✓ 图层序列化与反序列化测试通过');
        return true;
    }
}

// ============================================
// 主测试运行器
// ============================================

function runAllTests() {
    console.log('='.repeat(60));
    console.log('表情包制作工具 - 前端单元测试');
    console.log('='.repeat(60));
    console.log('');
    
    const testSuites = [
        new TestLayerClass(),
        new TestTextLayer(),
        new TestStickerLayer(),
        new TestDrawLayer(),
        new TestBorderLayer(),
        new TestMosaicBlurLayers(),
        new TestUtilityFunctions(),
        new TestHistoryFunctionality()
    ];
    
    let totalTests = 0;
    let passedTests = 0;
    let failedTests = 0;
    
    testSuites.forEach(suite => {
        const suiteName = suite.constructor.name;
        console.log(`\n【${suiteName}】`);
        console.log('-'.repeat(40));
        
        const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(suite))
            .filter(name => name.startsWith('test'));
        
        methods.forEach(methodName => {
            totalTests++;
            try {
                const result = suite[methodName]();
                if (result === true) {
                    passedTests++;
                } else {
                    failedTests++;
                    console.error(`✗ ${methodName} 测试失败（返回非true）`);
                }
            } catch (error) {
                failedTests++;
                console.error(`✗ ${methodName} 测试抛出异常:`, error);
            }
        });
    });
    
    console.log('\n' + '='.repeat(60));
    console.log('测试结果汇总:');
    console.log(`  总测试数: ${totalTests}`);
    console.log(`  通过: ${passedTests}`);
    console.log(`  失败: ${failedTests}`);
    console.log(`  通过率: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    console.log('='.repeat(60));
    
    return {
        total: totalTests,
        passed: passedTests,
        failed: failedTests
    };
}

// 在Node.js环境下自动运行
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        TestLayerClass,
        TestTextLayer,
        TestStickerLayer,
        TestDrawLayer,
        TestBorderLayer,
        TestMosaicBlurLayers,
        TestUtilityFunctions,
        TestHistoryFunctionality,
        runAllTests
    };
}

// 在浏览器环境下
if (typeof window !== 'undefined') {
    window.runMemeMakerTests = runAllTests;
    console.log('测试已加载，在浏览器控制台执行 runMemeMakerTests() 运行测试');
}
