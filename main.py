from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
import uvicorn
import os
import webbrowser

app = FastAPI(title="表情包制作工具", description="一个轻量化的在线表情包制作Web应用")

static_dir = os.path.join(os.path.dirname(__file__), "static")
templates_dir = os.path.join(os.path.dirname(__file__), "templates")

app.mount("/static", StaticFiles(directory=static_dir), name="static")
templates = Jinja2Templates(directory=templates_dir)

@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "表情包制作工具服务运行正常"}

if __name__ == "__main__":
    port = 8000
    print(f"表情包制作工具正在启动...")
    print(f"请在浏览器中访问: http://localhost:{port}")
    
    webbrowser.open(f"http://localhost:{port}")
    
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=port,
        reload=True,
        log_level="info"
    )
