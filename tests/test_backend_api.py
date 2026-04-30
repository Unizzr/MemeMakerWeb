"""
表情包制作工具 - 后端API单元测试
测试覆盖：FastAPI路由、静态资源加载、健康检查等
"""

import pytest
from httpx import AsyncClient
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app


class TestBackendAPI:
    """后端API测试套件"""
    
    @pytest.mark.asyncio
    async def test_health_check_endpoint(self):
        """测试健康检查端点"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            response = await client.get("/api/health")
            assert response.status_code == 200
            data = response.json()
            assert data["status"] == "ok"
            assert "表情包制作工具服务运行正常" in data["message"]
    
    @pytest.mark.asyncio
    async def test_index_page_render(self):
        """测试首页渲染"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            response = await client.get("/")
            assert response.status_code == 200
            assert "表情包制作工具" in response.text
            assert "main-canvas" in response.text
            assert "theme-toggle" in response.text
    
    @pytest.mark.asyncio
    async def test_static_css_loading(self):
        """测试CSS静态资源加载"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            response = await client.get("/static/css/style.css")
            assert response.status_code == 200
            assert response.headers["content-type"].startswith("text/css")
            assert "--primary-color" in response.text
    
    @pytest.mark.asyncio
    async def test_static_js_loading(self):
        """测试JavaScript静态资源加载"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            response = await client.get("/static/js/app.js")
            assert response.status_code == 200
            assert response.headers["content-type"].startswith("application/javascript")
            assert "class Layer" in response.text
            assert "class MemeMakerApp" in response.text
    
    @pytest.mark.asyncio
    async def test_404_for_nonexistent_route(self):
        """测试不存在的路由返回404"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            response = await client.get("/api/nonexistent")
            assert response.status_code == 404


class TestApplicationStructure:
    """应用结构测试"""
    
    def test_app_title(self):
        """测试应用标题配置"""
        assert app.title == "表情包制作工具"
    
    def test_app_description(self):
        """测试应用描述配置"""
        assert "轻量化的在线表情包制作Web应用" in app.description
    
    def test_required_dependencies(self):
        """测试必要依赖存在"""
        required_imports = [
            "FastAPI",
            "StaticFiles",
            "Jinja2Templates",
            "uvicorn"
        ]
        
        with open("main.py", "r", encoding="utf-8") as f:
            content = f.read()
            for dep in required_imports:
                assert dep in content, f"缺少必要依赖: {dep}"


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
