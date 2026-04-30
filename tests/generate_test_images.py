#!/usr/bin/env python3
"""
测试图片生成脚本
用于生成 E2E 测试所需的测试图片
"""

from PIL import Image, ImageDraw
import os


def generate_test_images(output_dir="."):
    """
    生成多种测试图片
    """
    
    os.makedirs(output_dir, exist_ok=True)
    
    # 1. 基础测试图片（红色）
    img1 = Image.new('RGB', (400, 300), color='red')
    draw1 = ImageDraw.Draw(img1)
    draw1.text((150, 130), "TEST IMAGE", fill='white')
    img1.save(os.path.join(output_dir, 'test_image.png'))
    print(f"✓ 已生成: {os.path.join(output_dir, 'test_image.png')}")
    
    # 2. 大尺寸测试图片
    img2 = Image.new('RGB', (1920, 1080), color='blue')
    draw2 = ImageDraw.Draw(img2)
    draw2.text((800, 500), "LARGE IMAGE", fill='white')
    img2.save(os.path.join(output_dir, 'test_large.png'))
    print(f"✓ 已生成: {os.path.join(output_dir, 'test_large.png')}")
    
    # 3. 小尺寸测试图片
    img3 = Image.new('RGB', (100, 100), color='green')
    draw3 = ImageDraw.Draw(img3)
    draw3.text((20, 40), "SMALL", fill='white')
    img3.save(os.path.join(output_dir, 'test_small.png'))
    print(f"✓ 已生成: {os.path.join(output_dir, 'test_small.png')}")
    
    # 4. 透明背景 PNG
    img4 = Image.new('RGBA', (300, 200), color=(255, 0, 0, 128))
    draw4 = ImageDraw.Draw(img4)
    draw4.text((100, 80), "TRANSPARENT", fill='white')
    img4.save(os.path.join(output_dir, 'test_transparent.png'))
    print(f"✓ 已生成: {os.path.join(output_dir, 'test_transparent.png')}")
    
    print("\n所有测试图片生成完成!")
    return True


if __name__ == "__main__":
    try:
        # 检查 PIL 是否安装
        from PIL import Image
    except ImportError:
        print("请先安装 Pillow: pip install Pillow")
        print("或者手动创建一个简单的测试图片文件")
        exit(1)
    
    generate_test_images(os.path.dirname(os.path.abspath(__file__)))
