"""
Playwright 配置文件
用于 E2E 端到端测试
"""

from playwright.sync_api import sync_playwright
import subprocess
import time
import sys
import os

# 添加项目根目录到路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def start_fastapi_server():
    """启动 FastAPI 服务"""
    print("正在启动 FastAPI 服务...")
    
    # 使用 subprocess 启动服务
    process = subprocess.Popen(
        [sys.executable, "main.py"],
        cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    
    # 等待服务启动
    time.sleep(3)
    
    return process


def stop_fastapi_server(process):
    """停止 FastAPI 服务"""
    print("正在停止 FastAPI 服务...")
    process.terminate()
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        process.kill()
    print("服务已停止")


def run_manual_test():
    """手动测试入口"""
    print("=" * 60)
    print("表情包制作工具 - 手动测试指南")
    print("=" * 60)
    
    print("""
请按照以下步骤进行手动测试：

1. 启动服务：
   python main.py

2. 打开浏览器访问：
   http://localhost:8000

3. 执行测试用例：

【基础功能测试】
□ 页面加载成功，所有元素可见
□ 主题切换正常（亮色/暗色模式）
□ 图片上传正常（支持 PNG/JPG/GIF）
□ 文字添加和编辑正常
□ 文字样式调整正常（大小、颜色、粗体、斜体）
□ 亮度/对比度调整正常
□ 图片旋转正常（90度步进）
□ 图片翻转正常（水平/垂直）

【趣味功能测试】
□ 贴纸添加正常
□ 贴纸缩放和旋转正常
□ 边框添加和编辑正常
□ 涂鸦功能正常
□ 橡皮擦功能正常
□ 马赛克功能正常
□ 模糊功能正常
□ 透明度调节正常

【图层逻辑测试】
□ 多图层独立渲染正常
□ 图层置顶/置底正常
□ 图层可见性切换正常
□ 图层复制正常
□ 图层删除正常

【撤销重做测试】
□ 撤销功能正常（Ctrl+Z）
□ 重做功能正常（Ctrl+Y 或 Ctrl+Shift+Z）

【导出功能测试】
□ PNG 导出正常
□ JPG 导出正常（质量控制）
□ 导出预览正常

【异常场景测试】
□ 无图片时按钮状态正确（禁用）
□ 无选中图层时按钮状态正确
□ 频繁快速操作无崩溃
□ 多元素叠加编辑无问题

【前后端联调测试】
□ 健康检查 API 正常：http://localhost:8000/api/health
□ 静态资源加载正常
□ 无外部网络请求（纯本地运行）
□ 响应式布局正常
""")
    
    print("=" * 60)
    input("按回车键退出...")


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='表情包制作工具测试工具')
    parser.add_argument('--manual', action='store_true', help='显示手动测试指南')
    parser.add_argument('--generate-images', action='store_true', help='生成测试图片')
    
    args = parser.parse_args()
    
    if args.generate_images:
        from generate_test_images import generate_test_images
        generate_test_images(os.path.dirname(os.path.abspath(__file__)))
    elif args.manual:
        run_manual_test()
    else:
        print("使用方法:")
        print("  python test_helper.py --manual          # 显示手动测试指南")
        print("  python test_helper.py --generate-images # 生成测试图片")
        print("\n自动化测试:")
        print("  后端测试: pytest tests/test_backend_api.py -v")
        print("  E2E测试: cd tests && npx playwright test test_e2e_playwright.spec.js --headed")
