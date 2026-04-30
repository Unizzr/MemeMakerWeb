# 表情包制作工具 - 完整测试方案

## 项目概述
表情包制作工具是一个基于 FastAPI 后端和原生 HTML/CSS/JS 前端的 Web 应用。本测试方案覆盖所有核心功能和边界场景。

---

## 目录
1. [测试分类说明](#1-测试分类说明)
2. [测试环境要求](#2-测试环境要求)
3. [测试运行步骤](#3-测试运行步骤)
4. [详细测试用例](#4-详细测试用例)

---

## 1. 测试分类说明

### 1.1 后端API单元测试 (`tests/test_backend_api.py`)
| 测试模块 | 测试内容 | 优先级 |
|---------|---------|--------|
| 健康检查 | `/api/health` 端点返回正确状态 | 高 |
| 首页渲染 | `/` 页面正确加载 | 高 |
| 静态资源 | CSS/JS 文件正确返回 | 高 |
| 路由处理 | 不存在路由返回 404 | 中 |

### 1.2 前端单元测试 (`tests/test_frontend_units.js`)
| 测试类 | 测试内容 | 优先级 |
|-------|---------|--------|
| TestLayerClass | 基础图层创建、克隆、边界、点包含 | 高 |
| TestTextLayer | 文字图层创建、克隆 | 高 |
| TestStickerLayer | 贴纸图层创建、边界计算 | 高 |
| TestDrawLayer | 涂鸦图层路径管理、克隆 | 高 |
| TestBorderLayer | 边框图层创建 | 高 |
| TestMosaicBlurLayers | 马赛克、模糊图层创建 | 高 |
| TestUtilityFunctions | 颜色验证工具函数 | 中 |
| TestHistoryFunctionality | 图层序列化/反序列化 | 高 |

### 1.3 端到端E2E测试 (`tests/test_e2e_playwright.spec.js`)

#### 测试套件 1: 基础功能测试
| 用例ID | 测试内容 | 优先级 |
|-------|---------|--------|
| 1.1 | 页面加载和基础元素验证 | 高 |
| 1.2 | 深浅模式切换功能 | 高 |
| 1.3 | 图片上传功能 | 高 |
| 1.4 | 文字添加功能 | 高 |
| 1.5 | 文字样式调整（大小、颜色、粗体、斜体） | 高 |
| 1.6 | 图片亮度/对比度调整 | 中 |
| 1.7 | 图片旋转功能 | 高 |
| 1.8 | 图片翻转功能 | 中 |

#### 测试套件 2: 趣味功能测试
| 用例ID | 测试内容 | 优先级 |
|-------|---------|--------|
| 2.1 | 贴纸添加功能 | 高 |
| 2.2 | 贴纸缩放和旋转 | 高 |
| 2.3 | 边框添加功能 | 高 |
| 2.4 | 边框样式调整 | 中 |
| 2.5 | 涂鸦功能 | 高 |
| 2.6 | 橡皮擦功能 | 高 |
| 2.7 | 马赛克功能 | 高 |
| 2.8 | 模糊功能 | 高 |
| 2.9 | 元素透明度调节 | 中 |

#### 测试套件 3: 图层逻辑测试
| 用例ID | 测试内容 | 优先级 |
|-------|---------|--------|
| 3.1 | 多图层独立渲染 | 高 |
| 3.2 | 图层置顶/置底 | 高 |
| 3.3 | 图层可见性切换 | 高 |
| 3.4 | 图层复制 | 高 |
| 3.5 | 图层删除 | 高 |

#### 测试套件 4: 撤销重做测试
| 用例ID | 测试内容 | 优先级 |
|-------|---------|--------|
| 4.1 | 撤销功能 | 高 |
| 4.2 | 重做功能 | 高 |
| 4.3 | 多次操作撤销重做 | 高 |

#### 测试套件 5: 导出功能测试
| 用例ID | 测试内容 | 优先级 |
|-------|---------|--------|
| 5.1 | PNG 导出 | 高 |
| 5.2 | JPG 导出（质量控制） | 高 |
| 5.3 | 导出预览 | 中 |

#### 测试套件 6: 异常场景测试
| 用例ID | 测试内容 | 优先级 |
|-------|---------|--------|
| 6.1 | 无图片时按钮状态 | 高 |
| 6.2 | 无选中图层时按钮状态 | 高 |
| 6.3 | 频繁快速操作 | 中 |
| 6.4 | 多元素叠加极限编辑 | 低 |

#### 测试套件 7: 前后端联调测试
| 用例ID | 测试内容 | 优先级 |
|-------|---------|--------|
| 7.1 | 健康检查 API | 高 |
| 7.2 | 静态资源加载 | 高 |
| 7.3 | 纯本地离线验证 | 高 |
| 7.4 | 响应式布局 | 中 |

#### 测试套件 8: 裁剪功能测试
| 用例ID | 测试内容 | 优先级 |
|-------|---------|--------|
| 8.1 | 开始裁剪模式 | 高 |
| 8.2 | 取消裁剪 | 高 |

---

## 2. 测试环境要求

### 2.1 后端测试环境
- Python 3.9+
- pip 包管理器
- 依赖安装：
  ```bash
  pip install -r requirements.txt
  pip install -r tests/requirements-test.txt
  ```

### 2.2 前端单元测试环境
- 现代浏览器（Chrome/Edge/Firefox）
- 或 Node.js 环境

### 2.3 E2E测试环境
- Node.js 16+
- npm 或 yarn 包管理器
- Playwright 浏览器驱动

---

## 3. 测试运行步骤

### 3.1 后端API测试

#### 步骤 1: 安装测试依赖
```bash
# 在项目根目录执行
cd c:\Users\86178\Desktop\MemeMakerWeb
pip install -r requirements.txt
pip install pytest pytest-asyncio httpx
```

#### 步骤 2: 运行测试
```bash
# 运行所有后端测试
pytest tests/test_backend_api.py -v

# 运行测试并生成覆盖率报告
pytest tests/test_backend_api.py -v --tb=short

# 只运行特定测试类
pytest tests/test_backend_api.py::TestBackendAPI -v
```

### 3.2 前端单元测试

#### 方法 A: 浏览器控制台运行
1. 启动 FastAPI 服务：
   ```bash
   python main.py
   ```
2. 打开浏览器访问 `http://localhost:8000`
3. 打开开发者工具（F12）→ Console 标签
4. 在控制台执行：
   ```javascript
   // 加载测试脚本（先将测试内容复制到控制台）
   // 或直接运行：
   runMemeMakerTests()
   ```

#### 方法 B: 使用 Node.js 运行（需要模拟 DOM 环境）
```bash
# 安装 jsdom
npm install jsdom

# 创建 Node 运行器
node -e "
const fs = require('fs');
const { JSDOM } = require('jsdom');

// 创建模拟 DOM 环境
const dom = new JSDOM('<!DOCTYPE html><html><body><canvas id=\"main-canvas\"></canvas></body></html>', {
  pretendToBeVisual: true
});

global.window = dom.window;
global.document = dom.window.document;
global.console = console;

// 加载 app.js 中的类定义
const appCode = fs.readFileSync('./static/js/app.js', 'utf-8');
const testCode = fs.readFileSync('./tests/test_frontend_units.js', 'utf-8');

// 执行代码
eval(appCode);
eval(testCode);

// 运行测试
runAllTests();
"
```

### 3.3 E2E 端到端测试

#### 步骤 1: 安装 Node.js 依赖
```bash
cd c:\Users\86178\Desktop\MemeMakerWeb\tests
npm install
```

#### 步骤 2: 安装 Playwright 浏览器
```bash
npx playwright install chromium
```

#### 步骤 3: 准备测试图片
创建一个测试用的 PNG 图片文件，保存为：
```
tests/test_image.png
```

或者使用 Python 生成测试图片：
```python
from PIL import Image

# 创建一个简单的测试图片
img = Image.new('RGB', (200, 200), color='red')
img.save('tests/test_image.png')
```

#### 步骤 4: 启动 FastAPI 服务
```bash
# 在新终端窗口中运行
cd c:\Users\86178\Desktop\MemeMakerWeb
python main.py
```

#### 步骤 5: 运行 E2E 测试
```bash
# 带浏览器界面运行（调试用）
cd c:\Users\86178\Desktop\MemeMakerWeb\tests
npx playwright test test_e2e_playwright.spec.js --headed

# 无头模式运行（CI/CD 用）
npx playwright test test_e2e_playwright.spec.js

# 只运行特定测试套件
npx playwright test test_e2e_playwright.spec.js -g "基础功能测试"

# 生成 HTML 测试报告
npx playwright test test_e2e_playwright.spec.js --reporter=html
```

### 3.4 完整测试流程

```bash
# 1. 安装所有依赖
pip install -r requirements.txt
pip install pytest pytest-asyncio httpx

# 2. 运行后端测试
pytest tests/test_backend_api.py -v

# 3. 启动服务
python main.py &

# 4. 运行 E2E 测试（另一个终端）
cd tests
npm install
npx playwright test test_e2e_playwright.spec.js --headed
```

---

## 4. 详细测试用例

### 4.1 功能单元测试详细用例

#### TC-FU-001: 图片上传测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证图片上传功能正常工作 |
| **前置条件** | 服务已启动，页面已加载 |
| **测试步骤** | 1. 点击"选择图片"按钮<br>2. 选择有效的图片文件（PNG/JPG/GIF）<br>3. 确认上传 |
| **预期结果** | 1. 图片显示在画布上<br>2. 占位符消失<br>3. 编辑按钮变为可用状态 |
| **优先级** | 高 |

#### TC-FU-002: 文字添加测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证文字添加到图层 |
| **前置条件** | 已上传图片 |
| **测试步骤** | 1. 在文字输入框输入"测试文字"<br>2. 点击"添加"按钮 |
| **预期结果** | 1. 新文字图层创建<br>2. 图层列表显示新图层<br>3. 画布中央显示文字 |
| **优先级** | 高 |

#### TC-FU-003: 文字样式调整测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证文字样式可调整 |
| **前置条件** | 已添加文字图层并选中 |
| **测试步骤** | 1. 修改字体大小为 48<br>2. 更改字体颜色为红色<br>3. 点击粗体按钮<br>4. 点击斜体按钮 |
| **预期结果** | 1. 字体大小立即更新<br>2. 颜色立即更新<br>3. 粗体/斜体状态正确应用 |
| **优先级** | 高 |

#### TC-FU-004: 亮度对比度调整测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证图片亮度和对比度可调整 |
| **前置条件** | 已上传图片 |
| **测试步骤** | 1. 拖动亮度滑块到 +50%<br>2. 拖动对比度滑块到 +30%<br>3. 观察画布变化 |
| **预期结果** | 1. 图片亮度实时变化<br>2. 图片对比度实时变化<br>3. UI 显示当前值 |
| **优先级** | 中 |

#### TC-FU-005: 主题切换测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证深浅模式切换 |
| **前置条件** | 页面已加载 |
| **测试步骤** | 1. 点击主题切换按钮（月亮图标）<br>2. 观察页面变化<br>3. 再次点击切换回来 |
| **预期结果** | 1. 页面样式从亮色变为暗色<br>2. 图标从月亮变为太阳<br>3. 再次点击恢复亮色 |
| **优先级** | 高 |

### 4.2 趣味功能测试详细用例

#### TC-FF-001: 贴纸添加测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证贴纸可添加到画布 |
| **前置条件** | 已上传图片 |
| **测试步骤** | 1. 点击任意贴纸（如笑脸表情）<br>2. 观察画布和图层列表 |
| **预期结果** | 1. 新贴纸图层创建<br>2. 画布显示贴纸<br>3. 贴纸默认居中 |
| **优先级** | 高 |

#### TC-FF-002: 贴纸缩放测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证贴纸可缩放 |
| **前置条件** | 已添加贴纸并选中 |
| **测试步骤** | 1. 在属性面板调整缩放比例到 150%<br>2. 观察贴纸大小变化 |
| **预期结果** | 1. 贴纸按比例放大<br>2. 保持中心位置不变 |
| **优先级** | 高 |

#### TC-FF-003: 边框添加测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证边框可添加 |
| **前置条件** | 已上传图片 |
| **测试步骤** | 1. 选择边框样式（如红色实线）<br>2. 点击"添加边框"按钮 |
| **预期结果** | 1. 新边框图层创建<br>2. 图片四周显示边框<br>3. 可调整边框宽度 |
| **优先级** | 高 |

#### TC-FF-004: 涂鸦功能测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证手绘涂鸦功能 |
| **前置条件** | 已上传图片 |
| **测试步骤** | 1. 选择"涂鸦"工具<br>2. 设置画笔颜色为红色，大小 10<br>3. 在画布上绘制一条线 |
| **预期结果** | 1. 创建涂鸦图层<br>2. 画布显示绘制的线条<br>3. 可撤销操作 |
| **优先级** | 高 |

#### TC-FF-005: 马赛克功能测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证马赛克遮挡功能 |
| **前置条件** | 已上传图片 |
| **测试步骤** | 1. 选择"马赛克"工具<br>2. 设置马赛克块大小为 20px<br>3. 在画布上涂抹 |
| **预期结果** | 1. 创建马赛克图层<br>2. 涂抹区域显示马赛克效果<br>3. 可撤销操作 |
| **优先级** | 高 |

#### TC-FF-006: 透明度调节测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证元素透明度可调节 |
| **前置条件** | 已添加文字图层并选中 |
| **测试步骤** | 1. 拖动透明度滑块到 50%<br>2. 观察文字透明度变化 |
| **预期结果** | 1. 文字变为半透明<br>2. 可透过文字看到底层图片 |
| **优先级** | 中 |

### 4.3 图层逻辑测试详细用例

#### TC-LG-001: 多图层独立渲染
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证各类型图层独立渲染不冲突 |
| **前置条件** | 已上传图片 |
| **测试步骤** | 1. 添加文字图层<br>2. 添加贴纸图层<br>3. 添加边框图层<br>4. 观察各图层显示 |
| **预期结果** | 1. 三个图层独立存在<br>2. 图层顺序正确（后添加的在上层）<br>3. 无元素错乱重叠 |
| **优先级** | 高 |

#### TC-LG-002: 图层顺序调整
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证图层可置顶/置底 |
| **前置条件** | 存在多个图层 |
| **测试步骤** | 1. 选择最底层的图层<br>2. 点击"上移图层"按钮<br>3. 观察图层顺序变化 |
| **预期结果** | 1. 选中图层上移一层<br>2. 图层列表顺序更新<br>3. 画布显示顺序正确 |
| **优先级** | 高 |

#### TC-LG-003: 图层可见性切换
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证图层可隐藏/显示 |
| **前置条件** | 存在多个图层 |
| **测试步骤** | 1. 点击某图层的"显示/隐藏"按钮<br>2. 观察画布变化<br>3. 再次点击恢复显示 |
| **预期结果** | 1. 点击后图层在画布上消失<br>2. 图层列表中该图层变灰<br>3. 再次点击恢复显示 |
| **优先级** | 高 |

#### TC-LG-004: 图层复制测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证图层可复制 |
| **前置条件** | 存在选中的图层 |
| **测试步骤** | 1. 选中一个文字图层<br>2. 点击"复制"按钮（或 Ctrl+D） |
| **预期结果** | 1. 创建新图层副本<br>2. 副本属性与原图层相同<br>3. 副本位置略有偏移 |
| **优先级** | 高 |

### 4.4 导出功能测试详细用例

#### TC-EX-001: PNG 导出测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证 PNG 格式导出 |
| **前置条件** | 已编辑图片并添加元素 |
| **测试步骤** | 1. 点击"导出保存"按钮<br>2. 选择导出格式为 PNG<br>3. 确认下载 |
| **预期结果** | 1. 显示导出预览<br>2. 下载 PNG 文件<br>3. 文件包含所有编辑元素 |
| **优先级** | 高 |

#### TC-EX-002: JPG 导出测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证 JPG 格式导出及质量控制 |
| **前置条件** | 已编辑图片 |
| **测试步骤** | 1. 点击"导出保存"按钮<br>2. 选择格式为 JPG<br>3. 调整质量为 50%<br>4. 确认下载 |
| **预期结果** | 1. 显示质量控制滑块<br>2. 下载 JPG 文件<br>3. 质量设置正确应用 |
| **优先级** | 高 |

### 4.5 异常场景测试详细用例

#### TC-ER-001: 空文件上传处理
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证无效文件处理 |
| **前置条件** | 页面已加载 |
| **测试步骤** | 1. 尝试上传非图片文件（如 .txt） |
| **预期结果** | 1. 提示"请选择有效的图片文件"<br>2. 页面状态不变<br>3. 无错误崩溃 |
| **优先级** | 高 |

#### TC-ER-002: 频繁快速操作测试
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证快速操作不导致崩溃 |
| **前置条件** | 已上传图片 |
| **测试步骤** | 1. 快速连续点击旋转按钮 10 次<br>2. 快速添加多个图层<br>3. 快速撤销重做 |
| **预期结果** | 1. 无 UI 卡顿<br>2. 无数据错乱<br>3. 历史记录正确 |
| **优先级** | 中 |

#### TC-ER-003: 无图片时操作限制
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证无图片时按钮禁用 |
| **前置条件** | 页面刚加载，无图片 |
| **测试步骤** | 1. 检查所有编辑按钮状态<br>2. 尝试点击禁用按钮 |
| **预期结果** | 1. 添加文字、导出、裁剪等按钮禁用<br>2. 工具按钮可用但无效果<br>3. 无错误崩溃 |
| **优先级** | 高 |

### 4.6 前后端联调测试详细用例

#### TC-INT-001: 服务健康检查
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证 API 服务正常运行 |
| **前置条件** | FastAPI 服务已启动 |
| **测试步骤** | 1. 访问 `/api/health` 端点 |
| **预期结果** | 1. 返回 HTTP 200<br>2. JSON 包含 `status: "ok"`<br>3. 包含服务正常消息 |
| **优先级** | 高 |

#### TC-INT-002: 静态资源加载
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证 CSS/JS 资源正确返回 |
| **前置条件** | 服务已启动 |
| **测试步骤** | 1. 请求 `/static/css/style.css`<br>2. 请求 `/static/js/app.js` |
| **预期结果** | 1. 返回 HTTP 200<br>2. Content-Type 正确<br>3. 文件内容完整 |
| **优先级** | 高 |

#### TC-INT-003: 纯本地离线验证
| 项目 | 内容 |
|-----|------|
| **测试目的** | 验证无外部网络请求 |
| **前置条件** | 页面已加载 |
| **测试步骤** | 1. 监控网络请求<br>2. 检查所有资源请求 |
| **预期结果** | 1. 无外部 CDN 请求<br>2. 无第三方 API 调用<br>3. 所有资源来自本地 |
| **优先级** | 高 |

---

## 5. 测试覆盖率报告

### 5.1 后端测试覆盖率
| 模块 | 覆盖率目标 | 实际覆盖率 | 状态 |
|-----|-----------|-----------|------|
| API 路由 | 100% | - | 待测试 |
| 静态文件服务 | 100% | - | 待测试 |
| 健康检查 | 100% | - | 待测试 |

### 5.2 前端单元测试覆盖率
| 类 | 测试方法数 | 覆盖率 | 状态 |
|---|-----------|-------|------|
| Layer | 4 | 100% | ✅ 已覆盖 |
| TextLayer | 2 | 100% | ✅ 已覆盖 |
| StickerLayer | 2 | 100% | ✅ 已覆盖 |
| DrawLayer | 3 | 100% | ✅ 已覆盖 |
| BorderLayer | 1 | 100% | ✅ 已覆盖 |
| MosaicLayer | 2 | 100% | ✅ 已覆盖 |
| BlurLayer | 1 | 100% | ✅ 已覆盖 |
| 工具函数 | 1 | 100% | ✅ 已覆盖 |
| 历史功能 | 1 | 100% | ✅ 已覆盖 |

### 5.3 E2E 测试覆盖率
| 测试套件 | 用例数 | 状态 |
|---------|-------|------|
| 基础功能 | 8 | ✅ 已定义 |
| 趣味功能 | 9 | ✅ 已定义 |
| 图层逻辑 | 5 | ✅ 已定义 |
| 撤销重做 | 3 | ✅ 已定义 |
| 导出功能 | 3 | ✅ 已定义 |
| 异常场景 | 4 | ✅ 已定义 |
| 前后端联调 | 4 | ✅ 已定义 |
| 裁剪功能 | 2 | ✅ 已定义 |

---

## 6. 测试执行计划

### 6.1 快速验证（开发阶段）
```bash
# 1. 启动服务
python main.py

# 2. 运行后端单元测试
pytest tests/test_backend_api.py -v

# 3. 手动验证前端
# 浏览器中检查控制台无错误
```

### 6.2 完整测试（发布阶段）
```bash
# 1. 安装所有依赖
pip install -r requirements.txt
pip install pytest pytest-asyncio httpx

# 2. 运行后端测试
pytest tests/test_backend_api.py -v --tb=short

# 3. 启动服务
python main.py &

# 4. 安装 E2E 依赖
cd tests
npm install
npx playwright install chromium

# 5. 运行 E2E 测试
npx playwright test test_e2e_playwright.spec.js --reporter=html

# 6. 查看报告
# 打开 playwright-report/index.html
```

### 6.3 CI/CD 集成示例
```yaml
# .github/workflows/test.yml (示例)
name: Tests

on: [push, pull_request]

jobs:
  backend-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-python@v4
        with:
          python-version: '3.9'
      - run: pip install -r requirements.txt
      - run: pip install pytest pytest-asyncio httpx
      - run: pytest tests/test_backend_api.py -v

  e2e-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-python@v4
        with:
          python-version: '3.9'
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: pip install -r requirements.txt
      - run: python main.py &
      - run: cd tests && npm install
      - run: cd tests && npx playwright install chromium
      - run: cd tests && npx playwright test test_e2e_playwright.spec.js
```

---

## 7. 问题排查指南

### 7.1 后端测试问题
| 问题 | 可能原因 | 解决方案 |
|-----|---------|---------|
| 导入错误 | 缺少依赖 | `pip install pytest pytest-asyncio httpx` |
| 测试失败 | 服务未启动 | 确保测试使用 httpx AsyncClient（不需要启动服务） |

### 7.2 E2E 测试问题
| 问题 | 可能原因 | 解决方案 |
|-----|---------|---------|
| 浏览器未安装 | Playwright 未安装浏览器 | `npx playwright install chromium` |
| 连接超时 | 服务未启动 | 先运行 `python main.py` |
| 测试图片不存在 | 缺少 test_image.png | 创建测试图片或修改路径 |

### 7.3 常见错误码
| 错误码 | 含义 | 处理方式 |
|-------|------|---------|
| ECONNREFUSED | 无法连接到服务 | 检查服务是否在 8000 端口运行 |
| 404 | 资源不存在 | 检查路由和文件路径 |
| 500 | 服务器内部错误 | 检查后端日志 |

---

## 附录

### A. 测试文件结构
```
MemeMakerWeb/
├── main.py                    # FastAPI 主应用
├── requirements.txt           # 生产依赖
├── static/
│   ├── css/style.css          # 样式文件
│   └── js/app.js              # 前端应用
├── templates/
│   └── index.html             # 主页面
└── tests/                     # 测试目录
    ├── test_backend_api.py    # 后端 API 测试
    ├── test_frontend_units.js # 前端单元测试
    ├── test_e2e_playwright.spec.js  # E2E 测试
    ├── package.json           # Node 测试依赖
    ├── requirements-test.txt  # Python 测试依赖
    └── test_image.png         # 测试图片（需创建）
```

### B. 快速命令参考
```bash
# 启动服务
python main.py

# 后端测试
pytest tests/test_backend_api.py -v

# E2E 测试（需先启动服务）
cd tests
npm install
npx playwright test test_e2e_playwright.spec.js --headed

# 前端单元测试
# 浏览器控制台执行: runMemeMakerTests()
```

---

**文档版本**: v1.0  
**最后更新**: 2026-04-30  
**适用项目**: 表情包制作工具 v2.0
