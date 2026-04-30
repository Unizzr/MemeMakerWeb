// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');

/**
 * Playwright 配置文件
 * 用于表情包制作工具的 E2E 测试
 */

module.exports = defineConfig({
  // 测试目录
  testDir: __dirname,
  
  // 测试文件匹配模式
  testMatch: '**/*playwright.spec.js',
  
  // 全局超时时间（毫秒）
  timeout: 120000,
  
  // 每个测试的超时时间
  expect: {
    timeout: 10000
  },
  
  // 完全并行运行
  fullyParallel: false,
  
  // 失败时重试次数
  retries: 1,
  
  // 工作进程数量
  workers: 1,
  
  // 测试报告
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: path.join(__dirname, 'test-results', 'html-report') }],
    ['json', { outputFile: path.join(__dirname, 'test-results', 'results.json') }]
  ],
  
  // 共享测试配置
  use: {
    // 基础 URL
    baseURL: 'http://localhost:8000',
    
    // 操作超时时间
    actionTimeout: 15000,
    
    // 导航超时时间
    navigationTimeout: 30000,
    
    // 失败时收集信息
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    
    // 视口大小
    viewport: { width: 1280, height: 720 },
    
    // 忽略 HTTPS 错误
    ignoreHTTPSErrors: true,
  },

  // 测试项目配置
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        channel: 'chrome',
      },
    },
    
    // 可选：Firefox 测试
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    
    // 可选：WebKit 测试
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
    
    // 可选：移动端测试
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
  ],

  // 测试前启动的本地服务器（可选）
  // webServer: {
  //   command: 'python main.py',
  //   url: 'http://localhost:8000',
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 30000,
  //   stdout: 'pipe',
  //   stderr: 'pipe',
  // },
});
