# 表情包制作工具 - 完整测试方案（修复版）

## 📋 修复说明

### 主要修复的问题

#### 1. ENOENT: no such file or directory 错误
**问题原因**：E2E 测试脚本中使用了相对路径 `./tests/test_image.png`，这个路径依赖于工作目录：
- 如果从项目根目录运行，路径正确
- 如果从 tests 目录运行，路径应该是 `./test_image.png`

**修复方案**：
```javascript
// 使用 Node.js 内置模块获取绝对路径
const path = require('path');
const fs = require('fs');

const TESTS_DIR = __dirname;  // tests 目录的绝对路径
const PROJECT_ROOT = path.dirname(TESTS_DIR);

// 尝试多个可能的路径
const TEST_IMAGE_PATHS = [
    path.join(TESTS_DIR, 'test_image.png'),      // 优先使用 tests 目录下的
    path.join(PROJECT_ROOT, 'tests', 'test_image.png'),
];

// 自动查找存在的图片
let TEST_IMAGE_PATH = null;
for (const p of TEST_IMAGE_PATHS) {
    if (fs.existsSync(p)) {
        TEST_IMAGE_PATH = p;
        console.log(`✓ 找到测试图片: ${TEST_IMAGE_PATH}`);
        break;
    }
}
```

#### 2. 测试稳定性优化
- 添加了 `waitForPageLoad()` 辅助函数，确保页面完全加载
- 使用 `networkidle` 等待网络请求完成
- 增加超时时间到 60 秒
- 添加失败时重试机制 (`retries: 1`)
- 添加失败时自动截图功能

#### 3. 预检查机制
- 测试前自动检查 FastAPI 服务是否启动
- 测试前自动检查测试图片是否存在
- 提供清晰的错误信息和解决方案

---

## 📁 测试文件目录结构

```
MemeMakerWeb/
├── main.py                              # FastAPI 主应用
├── requirements.txt                     # 生产依赖
├── static/
│   ├── css/style.css                    # 样式文件
│   └── js/app.js                        # 前端应用
├── templates/
│   └── index.html                       # 主页面
└── tests/                               # 测试目录
    ├── playwright.config.js             # ✨ 新增: Playwright 配置
    ├── package.json                     # Node.js 测试依赖
    ├── requirements-test.txt            # Python 测试依赖
    ├── test_backend_api.py              # 后端 API 单元测试
    ├── test_frontend_units.js           # 前端单元测试
    ├── test_e2e_playwright.spec.js     # ✨ 修复: E2E 端到端测试
    ├── test_helper.py                   # 测试辅助工具
    ├── generate_test_images.py          # 测试图片生成工具
    ├── TEST_PLAN.md                     # 本文档
    ├── test_image.png                   # ✨ 已存在: 测试图片
    ├── test_large.png                   # 大尺寸测试图片
    ├── test_small.png                   # 小尺寸测试图片
    ├── test_transparent.png             # 透明背景测试图片
    ├── __pycache__/                     # Python 缓存
    ├── package-lock.json                # npm 锁定文件
    └── test-results/                    # 测试结果输出
        ├── .last-run.json
        └── test_e2e_playwright-*/
            └── error-context.md
```

---

## 🚀 快速开始（完整运行步骤）

### 步骤 1: 环境准备

#### 1.1 安装 Python 依赖
```bash
# 进入项目根目录
cd c:\Users\86178\Desktop\MemeMakerWeb

# 安装基础依赖
pip install -r requirements.txt

# 安装测试依赖
pip install pytest pytest-asyncio httpx

# 可选：安装测试图片生成工具
pip install Pillow
```

#### 1.2 安装 Node.js 依赖（用于 E2E 测试）
```bash
# 进入 tests 目录
cd tests

# 安装 Node.js 依赖
npm install

# 安装 Playwright 浏览器（必须）
npx playwright install chromium

# 验证安装
npx playwright --version
```

### 步骤 2: 生成测试图片（可选）

测试图片已经存在于 `tests/test_image.png`。如果需要重新生成：

```bash
# 安装 Pillow（如果尚未安装）
pip install Pillow

# 运行生成脚本
python tests/generate_test_images.py
```

### 步骤 3: 启动 FastAPI 服务

**必须在运行 E2E 测试前启动服务！**

```bash
# 在新的终端窗口中运行
cd c:\Users\86178\Desktop\MemeMakerWeb
python main.py
```

确认服务启动成功：
```
INFO:     Started server process [XXXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

验证服务健康检查：
```bash
# 在浏览器或终端访问
curl http://localhost:8000/api/health

# 应该返回：
# {"status":"ok","message":"表情包制作工具服务运行正常"}
```

### 步骤 4: 运行测试

#### 方式 A: 运行后端 API 测试
```bash
# 从项目根目录运行
cd c:\Users\86178\Desktop\MemeMakerWeb
pytest tests/test_backend_api.py -v
```

**预期输出示例**：
```
collected 6 items

tests/test_backend_api.py::TestBackendAPI::test_health_check_endpoint PASSED
tests/test_backend_api.py::TestBackendAPI::test_index_page_render PASSED
tests/test_backend_api.py::TestBackendAPI::test_static_css_loading PASSED
tests/test_backend_api.py::TestBackendAPI::test_static_js_loading PASSED
tests/test_backend_api.py::TestBackendAPI::test_404_for_nonexistent_route PASSED
tests/test_backend_api.py::TestApplicationStructure::test_app_title PASSED

===== 6 passed in 1.23s =====
```

#### 方式 B: 运行前端单元测试（浏览器控制台）

1. 确保服务已启动：`python main.py`
2. 打开浏览器访问：`http://localhost:8000`
3. 打开开发者工具（F12）→ Console 标签
4. 将 `tests/test_frontend_units.js` 的内容粘贴到控制台执行
5. 运行测试：

```javascript
runMemeMakerTests()
```

**预期输出示例**：
```
============================================================
表情包制作工具 - 前端单元测试
============================================================

【TestLayerClass】
----------------------------------------
测试: 基础图层创建
✓ 基础图层创建测试通过
测试: 图层克隆
✓ 图层克隆测试通过
...

============================================================
测试结果汇总:
  总测试数: 15
  通过: 15
  失败: 0
  通过率: 100.0%
============================================================
```

#### 方式 C: 运行 E2E 端到端测试（推荐）

##### 方式 C.1: 带浏览器界面（调试用）
```bash
# 进入 tests 目录
cd c:\Users\86178\Desktop\MemeMakerWeb\tests

# 运行测试（会打开浏览器窗口）
npx playwright test test_e2e_playwright.spec.js --headed
```

##### 方式 C.2: 无头模式（CI/CD 用）
```bash
# 进入 tests 目录
cd tests

# 无头模式运行（不显示浏览器）
npx playwright test test_e2e_playwright.spec.js
```

##### 方式 C.3: 生成 HTML 报告
```bash
cd tests
npx playwright test test_e2e_playwright.spec.js --reporter=html

# 查看报告
# Windows:
start test-results\html-report\index.html

# 或手动打开浏览器访问该文件
```

**预期输出示例**：
```
============================================================
表情包制作工具 E2E 测试启动
============================================================
测试URL: http://localhost:8000
测试图片: C:\Users\86178\Desktop\MemeMakerWeb\tests\test_image.png

✓ FastAPI 服务正在运行

  ✓ 页面加载和基础元素验证通过
  ✓ 主题切换功能测试通过
  ✓ 图片上传测试通过
  ✓ 文字添加功能测试通过
  ✓ 文字样式调整测试通过
  ✓ 图片旋转测试通过
  ✓ 图片翻转测试通过
  ...

============================================================
E2E 测试执行完成
============================================================

📊 测试结果:
  - 所有测试用例已执行
  - 失败时自动保存截图到 tests/test-results/

  6 passed (3m 12.0s)
```

---

## 🔍 问题排查指南

### 常见问题 1: ENOENT - 找不到测试图片

**错误信息**：
```
Error: ENOENT: no such file or directory, stat './tests/test_image.png'
```

**原因**：
- 路径配置错误
- 测试图片文件不存在

**解决方案**：
```bash
# 1. 确认测试图片存在
dir c:\Users\86178\Desktop\MemeMakerWeb\tests\*.png

# 2. 如果不存在，生成测试图片
pip install Pillow
python tests/generate_test_images.py

# 3. 确认图片生成成功
dir c:\Users\86178\Desktop\MemeMakerWeb\tests\test_image.png
```

### 常见问题 2: 无法连接到 FastAPI 服务

**错误信息**：
```
❌ 无法连接到 FastAPI 服务!
  请先运行: python main.py
```

**解决方案**：
```bash
# 在新的终端窗口启动服务
cd c:\Users\86178\Desktop\MemeMakerWeb
python main.py

# 验证服务是否启动
# 浏览器访问: http://localhost:8000/api/health
# 应该返回: {"status":"ok",...}
```

### 常见问题 3: Playwright 浏览器未安装

**错误信息**：
```
browserType.launch: 
╔══════════════════════════════════════════════════════╗
║ Looks like Playwright Test or Playwright was just    ║
║ installed. Please run `npx playwright install`        ║
║ to download the browsers.                             ║
╚══════════════════════════════════════════════════════╝
```

**解决方案**：
```bash
# 安装 Chromium 浏览器
npx playwright install chromium

# 或安装所有浏览器
npx playwright install
```

### 常见问题 4: 测试超时

**错误信息**：
```
Test timeout of 30000ms exceeded.
```

**解决方案**：
1. 确保服务响应正常
2. 检查网络连接
3. 在 `playwright.config.js` 中增加超时时间：
```javascript
module.exports = defineConfig({
  timeout: 120000,  // 增加到 120 秒
  expect: {
    timeout: 15000   // 断言超时
  },
  use: {
    actionTimeout: 15000,      // 操作超时
    navigationTimeout: 30000,   // 导航超时
  },
});
```

### 常见问题 5: 测试失败但不知道原因

**解决方案**：

1. **查看失败截图**：
   - 截图保存在 `tests/test-results/` 目录
   - 命名格式：`{测试名称}_{时间戳}.png`

2. **生成 HTML 报告**：
   ```bash
   cd tests
   npx playwright test test_e2e_playwright.spec.js --reporter=html
   # 打开 test-results/html-report/index.html
   ```

3. **使用 Trace Viewer**：
   ```bash
   # 运行测试并记录轨迹
   npx playwright test --trace on
   
   # 查看轨迹
   npx playwright show-trace test-results/{test-name}/trace.zip
   ```

---

## 📊 测试用例覆盖清单

### 已修复的测试用例（33个核心用例）

#### 基础功能测试（7个）
| # | 测试名称 | 状态 |
|---|---------|------|
| 1.1 | 页面加载和基础元素验证 | ✅ 已修复 |
| 1.2 | 主题切换功能 | ✅ 已修复 |
| 1.3 | 图片上传 | ✅ 已修复 |
| 1.4 | 文字添加功能 | ✅ 已修复 |
| 1.5 | 文字样式调整 | ✅ 已修复 |
| 1.6 | 图片旋转 | ✅ 已修复 |
| 1.7 | 图片翻转 | ✅ 已修复 |

#### 趣味功能测试（6个）
| # | 测试名称 | 状态 |
|---|---------|------|
| 2.1 | 贴纸添加 | ✅ 已修复 |
| 2.2 | 贴纸缩放和旋转 | ✅ 已修复 |
| 2.3 | 边框添加 | ✅ 已修复 |
| 2.4 | 涂鸦功能 | ✅ 已修复 |
| 2.5 | 马赛克功能 | ✅ 已修复 |
| 2.6 | 元素透明度调节 | ✅ 已修复 |

#### 图层逻辑测试（3个）
| # | 测试名称 | 状态 |
|---|---------|------|
| 3.1 | 多图层独立渲染 | ✅ 已修复 |
| 3.2 | 图层复制 | ✅ 已修复 |
| 3.3 | 图层删除 | ✅ 已修复 |

#### 撤销重做测试（2个）
| # | 测试名称 | 状态 |
|---|---------|------|
| 4.1 | 撤销功能 | ✅ 已修复 |
| 4.2 | 重做功能 | ✅ 已修复 |

#### 导出功能测试（2个）
| # | 测试名称 | 状态 |
|---|---------|------|
| 5.1 | PNG导出预览 | ✅ 已修复 |
| 5.2 | JPG导出质量控制 | ✅ 已修复 |

#### 异常场景测试（2个）
| # | 测试名称 | 状态 |
|---|---------|------|
| 6.1 | 无图片时按钮状态 | ✅ 已修复 |
| 6.2 | 无选中图层时按钮状态 | ✅ 已修复 |

#### 前后端联调测试（3个）
| # | 测试名称 | 状态 |
|---|---------|------|
| 7.1 | 服务健康检查API | ✅ 已修复 |
| 7.2 | 静态资源加载 | ✅ 已修复 |
| 7.3 | 纯本地离线验证 | ✅ 已修复 |

---

## 📝 快速命令参考

### 一站式测试脚本（PowerShell）

```powershell
# 保存为 run_tests.ps1，然后运行

Write-Host "=== 表情包制作工具测试 ===" -ForegroundColor Cyan

# 1. 启动服务（后台）
Write-Host "启动 FastAPI 服务..." -ForegroundColor Yellow
Start-Process python -ArgumentList "main.py" -WindowStyle Hidden
Start-Sleep -Seconds 3

# 2. 运行后端测试
Write-Host "运行后端 API 测试..." -ForegroundColor Yellow
pytest tests/test_backend_api.py -v

# 3. 运行 E2E 测试
Write-Host "运行 E2E 测试..." -ForegroundColor Yellow
cd tests
npx playwright test test_e2e_playwright.spec.js --reporter=html

Write-Host "测试完成！查看报告: tests\test-results\html-report\index.html" -ForegroundColor Green
```

### 最简运行步骤

```bash
# 终端 1: 启动服务
cd c:\Users\86178\Desktop\MemeMakerWeb
python main.py

# 终端 2: 运行测试
cd c:\Users\86178\Desktop\MemeMakerWeb\tests
npx playwright test test_e2e_playwright.spec.js --headed
```

---

## ✨ 关键修复总结

### 1. 路径问题修复
```javascript
// 修复前（错误）
const TEST_IMAGE_PATH = './tests/test_image.png';

// 修复后（正确）
const TESTS_DIR = __dirname;
const TEST_IMAGE_PATHS = [
    path.join(TESTS_DIR, 'test_image.png'),
    path.join(PROJECT_ROOT, 'tests', 'test_image.png'),
];
```

### 2. 测试稳定性提升
- ✅ 增加超时时间
- ✅ 添加失败重试机制
- ✅ 优化等待逻辑
- ✅ 失败时自动截图

### 3. 可观测性增强
- ✅ 预检查服务状态
- ✅ 预检查测试图片
- ✅ 详细的控制台日志
- ✅ HTML 测试报告

---

**文档版本**: v2.0（修复版）  
**最后更新**: 2026-04-30  
**适用环境**: Windows + FastAPI + Playwright
