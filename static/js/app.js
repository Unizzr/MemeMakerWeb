class MemeMakerApp {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.originalImage = null;
        this.originalImageDataURL = null;
        this.currentImage = null;
        this.currentImageDataURL = null;
        this.textLayers = [];
        this.selectedTextLayer = null;
        this.history = [];
        this.historyIndex = -1;
        this.maxHistory = 50;
        
        this.imageAdjustments = {
            brightness: 0,
            contrast: 0,
            rotation: 0,
            flipH: false,
            flipV: false
        };
        
        this.isCropping = false;
        this.cropSelection = null;
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.resizeHandle = null;
        
        this.init();
    }
    
    init() {
        this.canvas = document.getElementById('main-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.setupEventListeners();
        this.loadTheme();
        this.updateUI();
    }
    
    setupEventListeners() {
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());
        
        document.getElementById('upload-btn').addEventListener('click', () => {
            document.getElementById('image-input').click();
        });
        
        document.getElementById('image-input').addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.loadImage(e.target.files[0]);
            }
        });
        
        const uploadArea = document.getElementById('upload-area');
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });
        
        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            if (e.dataTransfer.files.length > 0) {
                this.loadImage(e.dataTransfer.files[0]);
            }
        });
        
        const canvasWrapper = document.getElementById('canvas-wrapper');
        canvasWrapper.addEventListener('dragover', (e) => {
            e.preventDefault();
            canvasWrapper.classList.add('drag-over');
        });
        
        canvasWrapper.addEventListener('dragleave', (e) => {
            e.preventDefault();
            canvasWrapper.classList.remove('drag-over');
        });
        
        canvasWrapper.addEventListener('drop', (e) => {
            e.preventDefault();
            canvasWrapper.classList.remove('drag-over');
            if (e.dataTransfer.files.length > 0) {
                this.loadImage(e.dataTransfer.files[0]);
            }
        });
        
        document.getElementById('add-text-btn').addEventListener('click', () => {
            const input = document.getElementById('new-text-input');
            if (input.value.trim()) {
                this.addTextLayer(input.value.trim());
                input.value = '';
            }
        });
        
        document.getElementById('new-text-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('add-text-btn').click();
            }
        });
        
        document.getElementById('brightness').addEventListener('input', (e) => {
            this.imageAdjustments.brightness = parseInt(e.target.value);
            document.getElementById('brightness-value').textContent = e.target.value + '%';
            this.applyImageAdjustments();
        });
        
        document.getElementById('contrast').addEventListener('input', (e) => {
            this.imageAdjustments.contrast = parseInt(e.target.value);
            document.getElementById('contrast-value').textContent = e.target.value + '%';
            this.applyImageAdjustments();
        });
        
        document.getElementById('rotate-left').addEventListener('click', () => {
            this.imageAdjustments.rotation -= 90;
            this.applyImageAdjustments();
            this.saveState();
        });
        
        document.getElementById('rotate-right').addEventListener('click', () => {
            this.imageAdjustments.rotation += 90;
            this.applyImageAdjustments();
            this.saveState();
        });
        
        document.getElementById('flip-h').addEventListener('click', () => {
            this.imageAdjustments.flipH = !this.imageAdjustments.flipH;
            this.applyImageAdjustments();
            this.saveState();
        });
        
        document.getElementById('flip-v').addEventListener('click', () => {
            this.imageAdjustments.flipV = !this.imageAdjustments.flipV;
            this.applyImageAdjustments();
            this.saveState();
        });
        
        document.getElementById('start-crop').addEventListener('click', () => {
            if (this.currentImage) {
                this.startCropping();
            }
        });
        
        document.getElementById('apply-crop').addEventListener('click', () => {
            if (this.cropSelection) {
                this.applyCrop();
            }
        });
        
        document.getElementById('cancel-crop').addEventListener('click', () => {
            this.cancelCropping();
        });
        
        document.getElementById('undo-btn').addEventListener('click', () => {
            this.undo();
        });
        
        document.getElementById('redo-btn').addEventListener('click', () => {
            this.redo();
        });
        
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.reset();
        });
        
        document.getElementById('delete-selected').addEventListener('click', () => {
            if (this.selectedTextLayer) {
                this.deleteTextLayer(this.selectedTextLayer.id);
            }
        });
        
        this.setupTextPropertyListeners();
        
        document.getElementById('export-btn').addEventListener('click', () => {
            this.showExportPreview();
        });
        
        document.getElementById('cancel-export').addEventListener('click', () => {
            this.hideExportModal();
        });
        
        document.getElementById('confirm-export').addEventListener('click', () => {
            this.exportImage();
        });
        
        document.getElementById('export-format').addEventListener('change', (e) => {
            const qualityControl = document.getElementById('quality-control');
            if (e.target.value === 'jpg') {
                qualityControl.style.display = 'block';
            } else {
                qualityControl.style.display = 'none';
            }
        });
        
        document.getElementById('export-quality').addEventListener('input', (e) => {
            document.getElementById('quality-value').textContent = Math.round(e.target.value * 100) + '%';
        });
        
        this.canvas.addEventListener('mousedown', (e) => this.handleCanvasMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleCanvasMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleCanvasMouseUp(e));
        this.canvas.addEventListener('mouseleave', (e) => this.handleCanvasMouseUp(e));
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (this.selectedTextLayer && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
                    e.preventDefault();
                    this.deleteTextLayer(this.selectedTextLayer.id);
                }
            }
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'z') {
                    e.preventDefault();
                    if (e.shiftKey) {
                        this.redo();
                    } else {
                        this.undo();
                    }
                } else if (e.key === 'y') {
                    e.preventDefault();
                    this.redo();
                }
            }
        });
    }
    
    setupTextPropertyListeners() {
        document.getElementById('text-content').addEventListener('input', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.text = e.target.value;
                this.render();
                this.updateLayersList();
            }
        });
        
        document.getElementById('font-size').addEventListener('change', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.fontSize = parseInt(e.target.value);
                this.render();
                this.saveState();
            }
        });
        
        document.getElementById('font-size-decrease').addEventListener('click', () => {
            const input = document.getElementById('font-size');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 2);
            input.dispatchEvent(new Event('change'));
        });
        
        document.getElementById('font-size-increase').addEventListener('click', () => {
            const input = document.getElementById('font-size');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 2);
            input.dispatchEvent(new Event('change'));
        });
        
        document.getElementById('font-color').addEventListener('input', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.color = e.target.value;
                document.getElementById('font-color-hex').value = e.target.value;
                this.render();
            }
        });
        
        document.getElementById('font-color-hex').addEventListener('change', (e) => {
            if (this.selectedTextLayer && this.isValidHexColor(e.target.value)) {
                this.selectedTextLayer.color = e.target.value;
                document.getElementById('font-color').value = e.target.value;
                this.render();
            }
        });
        
        document.getElementById('stroke-color').addEventListener('input', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.strokeColor = e.target.value;
                document.getElementById('stroke-color-hex').value = e.target.value;
                this.render();
            }
        });
        
        document.getElementById('stroke-color-hex').addEventListener('change', (e) => {
            if (this.selectedTextLayer && this.isValidHexColor(e.target.value)) {
                this.selectedTextLayer.strokeColor = e.target.value;
                document.getElementById('stroke-color').value = e.target.value;
                this.render();
            }
        });
        
        document.getElementById('stroke-width').addEventListener('input', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.strokeWidth = parseInt(e.target.value);
                document.getElementById('stroke-width-value').textContent = e.target.value + 'px';
                this.render();
            }
        });
        
        document.getElementById('toggle-bold').addEventListener('click', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.bold = !this.selectedTextLayer.bold;
                e.target.classList.toggle('active', this.selectedTextLayer.bold);
                this.render();
                this.saveState();
            }
        });
        
        document.getElementById('toggle-italic').addEventListener('click', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.italic = !this.selectedTextLayer.italic;
                e.target.classList.toggle('active', this.selectedTextLayer.italic);
                this.render();
                this.saveState();
            }
        });
        
        document.getElementById('align-left').addEventListener('click', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.align = 'left';
                this.updateAlignButtons('left');
                this.render();
                this.saveState();
            }
        });
        
        document.getElementById('align-center').addEventListener('click', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.align = 'center';
                this.updateAlignButtons('center');
                this.render();
                this.saveState();
            }
        });
        
        document.getElementById('align-right').addEventListener('click', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.align = 'right';
                this.updateAlignButtons('right');
                this.render();
                this.saveState();
            }
        });
        
        document.getElementById('line-height').addEventListener('input', (e) => {
            if (this.selectedTextLayer) {
                this.selectedTextLayer.lineHeight = parseFloat(e.target.value);
                document.getElementById('line-height-value').textContent = e.target.value;
                this.render();
            }
        });
    }
    
    updateAlignButtons(activeAlign) {
        document.getElementById('align-left').classList.toggle('active', activeAlign === 'left');
        document.getElementById('align-center').classList.toggle('active', activeAlign === 'center');
        document.getElementById('align-right').classList.toggle('active', activeAlign === 'right');
    }
    
    loadTheme() {
        const savedTheme = localStorage.getItem('meme-theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            document.getElementById('theme-icon').textContent = '☀️';
        }
    }
    
    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        document.getElementById('theme-icon').textContent = isDark ? '☀️' : '🌙';
        localStorage.setItem('meme-theme', isDark ? 'dark' : 'light');
    }
    
    loadImage(file) {
        if (!file.type.startsWith('image/')) {
            alert('请选择有效的图片文件');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageDataURL = e.target.result;
            const img = new Image();
            img.onload = () => {
                this.originalImage = img;
                this.originalImageDataURL = imageDataURL;
                this.currentImage = img;
                this.currentImageDataURL = imageDataURL;
                this.textLayers = [];
                this.selectedTextLayer = null;
                this.imageAdjustments = {
                    brightness: 0,
                    contrast: 0,
                    rotation: 0,
                    flipH: false,
                    flipV: false
                };
                
                this.resizeCanvasToImage();
                this.render();
                this.saveState();
                this.updateUI();
                
                document.getElementById('no-image-placeholder').style.display = 'none';
            };
            img.src = imageDataURL;
        };
        reader.readAsDataURL(file);
    }
    
    resizeCanvasToImage() {
        if (!this.currentImage) return;
        
        const rotation = this.imageAdjustments.rotation % 360;
        const isRotated90 = Math.abs(rotation) === 90 || Math.abs(rotation) === 270;
        
        if (isRotated90) {
            this.canvas.width = this.currentImage.height;
            this.canvas.height = this.currentImage.width;
        } else {
            this.canvas.width = this.currentImage.width;
            this.canvas.height = this.currentImage.height;
        }
        
        this.canvas.style.maxWidth = '90%';
        this.canvas.style.maxHeight = '80vh';
    }
    
    applyImageAdjustments() {
        if (!this.originalImage) return;
        
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        const rotation = this.imageAdjustments.rotation % 360;
        const isRotated90 = Math.abs(rotation) === 90 || Math.abs(rotation) === 270;
        
        if (isRotated90) {
            tempCanvas.width = this.originalImage.height;
            tempCanvas.height = this.originalImage.width;
        } else {
            tempCanvas.width = this.originalImage.width;
            tempCanvas.height = this.originalImage.height;
        }
        
        tempCtx.save();
        tempCtx.translate(tempCanvas.width / 2, tempCanvas.height / 2);
        tempCtx.rotate((rotation * Math.PI) / 180);
        tempCtx.scale(
            this.imageAdjustments.flipH ? -1 : 1,
            this.imageAdjustments.flipV ? -1 : 1
        );
        tempCtx.drawImage(
            this.originalImage,
            -this.originalImage.width / 2,
            -this.originalImage.height / 2
        );
        tempCtx.restore();
        
        if (this.imageAdjustments.brightness !== 0 || this.imageAdjustments.contrast !== 0) {
            const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
            const data = imageData.data;
            
            const brightness = this.imageAdjustments.brightness / 100;
            const contrast = (this.imageAdjustments.contrast / 100) + 1;
            const intercept = 128 * (1 - contrast);
            
            for (let i = 0; i < data.length; i += 4) {
                data[i] = Math.max(0, Math.min(255, data[i] * contrast + intercept + brightness * 255));
                data[i + 1] = Math.max(0, Math.min(255, data[i + 1] * contrast + intercept + brightness * 255));
                data[i + 2] = Math.max(0, Math.min(255, data[i + 2] * contrast + intercept + brightness * 255));
            }
            
            tempCtx.putImageData(imageData, 0, 0);
        }
        
        const newImageDataURL = tempCanvas.toDataURL();
        const newImage = new Image();
        newImage.onload = () => {
            this.currentImage = newImage;
            this.currentImageDataURL = newImageDataURL;
            this.resizeCanvasToImage();
            this.render();
        };
        newImage.src = newImageDataURL;
    }
    
    addTextLayer(text) {
        if (!this.currentImage) {
            alert('请先上传图片');
            return;
        }
        
        const layer = {
            id: Date.now().toString(),
            text: text,
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            fontSize: 32,
            color: '#ffffff',
            strokeColor: '#000000',
            strokeWidth: 2,
            bold: false,
            italic: false,
            align: 'center',
            lineHeight: 1.2,
            rotation: 0
        };
        
        this.textLayers.push(layer);
        this.selectedTextLayer = layer;
        this.render();
        this.saveState();
        this.updateUI();
        this.updateTextPropertiesPanel();
    }
    
    deleteTextLayer(id) {
        const index = this.textLayers.findIndex(l => l.id === id);
        if (index !== -1) {
            this.textLayers.splice(index, 1);
            if (this.selectedTextLayer && this.selectedTextLayer.id === id) {
                this.selectedTextLayer = null;
            }
            this.render();
            this.saveState();
            this.updateUI();
            this.updateTextPropertiesPanel();
        }
    }
    
    selectTextLayer(layer) {
        this.selectedTextLayer = layer;
        this.render();
        this.updateUI();
        this.updateTextPropertiesPanel();
        this.updateLayersList();
    }
    
    updateTextPropertiesPanel() {
        const panel = document.getElementById('text-properties');
        
        if (this.selectedTextLayer) {
            panel.style.display = 'block';
            
            const layer = this.selectedTextLayer;
            document.getElementById('text-content').value = layer.text;
            document.getElementById('font-size').value = layer.fontSize;
            document.getElementById('font-color').value = layer.color;
            document.getElementById('font-color-hex').value = layer.color;
            document.getElementById('stroke-color').value = layer.strokeColor;
            document.getElementById('stroke-color-hex').value = layer.strokeColor;
            document.getElementById('stroke-width').value = layer.strokeWidth;
            document.getElementById('stroke-width-value').textContent = layer.strokeWidth + 'px';
            document.getElementById('line-height').value = layer.lineHeight;
            document.getElementById('line-height-value').textContent = layer.lineHeight;
            
            document.getElementById('toggle-bold').classList.toggle('active', layer.bold);
            document.getElementById('toggle-italic').classList.toggle('active', layer.italic);
            this.updateAlignButtons(layer.align);
        } else {
            panel.style.display = 'none';
        }
    }
    
    getTextBounds(layer) {
        this.ctx.save();
        this.ctx.font = this.getFontString(layer);
        this.ctx.textAlign = layer.align;
        this.ctx.textBaseline = 'middle';
        
        const lines = layer.text.split('\n');
        const lineHeight = layer.fontSize * layer.lineHeight;
        
        let maxWidth = 0;
        lines.forEach(line => {
            const metrics = this.ctx.measureText(line);
            maxWidth = Math.max(maxWidth, metrics.width);
        });
        
        const totalHeight = lines.length * lineHeight;
        
        let x, y;
        if (layer.align === 'center') {
            x = layer.x - maxWidth / 2;
        } else if (layer.align === 'right') {
            x = layer.x - maxWidth;
        } else {
            x = layer.x;
        }
        y = layer.y - totalHeight / 2;
        
        this.ctx.restore();
        
        return {
            x: x,
            y: y,
            width: maxWidth,
            height: totalHeight
        };
    }
    
    getFontString(layer) {
        let fontParts = [];
        if (layer.italic) fontParts.push('italic');
        if (layer.bold) fontParts.push('bold');
        fontParts.push(`${layer.fontSize}px`);
        fontParts.push('Arial, sans-serif');
        return fontParts.join(' ');
    }
    
    isPointInTextBounds(x, y, layer) {
        const bounds = this.getTextBounds(layer);
        
        const cos = Math.cos((layer.rotation * Math.PI) / 180);
        const sin = Math.sin((layer.rotation * Math.PI) / 180);
        
        const centerX = bounds.x + bounds.width / 2;
        const centerY = bounds.y + bounds.height / 2;
        
        const dx = x - centerX;
        const dy = y - centerY;
        
        const localX = dx * cos + dy * sin;
        const localY = -dx * sin + dy * cos;
        
        return (
            localX >= -bounds.width / 2 - 10 &&
            localX <= bounds.width / 2 + 10 &&
            localY >= -bounds.height / 2 - 10 &&
            localY <= bounds.height / 2 + 10
        );
    }
    
    handleCanvasMouseDown(e) {
        if (!this.currentImage) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        
        if (this.isCropping) {
            if (this.cropSelection) {
                const handle = this.getCropResizeHandle(x, y);
                if (handle) {
                    this.resizeHandle = handle;
                    this.isDragging = true;
                    this.dragStartX = x;
                    this.dragStartY = y;
                    return;
                }
                
                if (this.isPointInRect(x, y, this.cropSelection)) {
                    this.isDragging = true;
                    this.dragStartX = x;
                    this.dragStartY = y;
                    return;
                }
            }
            
            this.cropSelection = {
                x: x,
                y: y,
                width: 0,
                height: 0
            };
            this.isDragging = true;
            this.dragStartX = x;
            this.dragStartY = y;
            this.render();
            return;
        }
        
        for (let i = this.textLayers.length - 1; i >= 0; i--) {
            const layer = this.textLayers[i];
            if (this.isPointInTextBounds(x, y, layer)) {
                this.selectTextLayer(layer);
                this.isDragging = true;
                this.dragStartX = x;
                this.dragStartY = y;
                
                this.resizeHandle = this.getTextResizeHandle(x, y, layer);
                return;
            }
        }
        
        this.selectedTextLayer = null;
        this.render();
        this.updateUI();
        this.updateTextPropertiesPanel();
        this.updateLayersList();
    }
    
    handleCanvasMouseMove(e) {
        if (!this.currentImage) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        
        if (this.isDragging) {
            if (this.isCropping && this.cropSelection) {
                if (this.resizeHandle) {
                    this.resizeCropSelection(x, y);
                } else {
                    const dx = x - this.dragStartX;
                    const dy = y - this.dragStartY;
                    
                    this.cropSelection.x += dx;
                    this.cropSelection.y += dy;
                    
                    this.cropSelection.x = Math.max(0, Math.min(this.canvas.width - this.cropSelection.width, this.cropSelection.x));
                    this.cropSelection.y = Math.max(0, Math.min(this.canvas.height - this.cropSelection.height, this.cropSelection.y));
                }
            } else if (this.selectedTextLayer) {
                if (this.resizeHandle) {
                    this.resizeTextLayer(x, y);
                } else {
                    const dx = x - this.dragStartX;
                    const dy = y - this.dragStartY;
                    
                    this.selectedTextLayer.x += dx;
                    this.selectedTextLayer.y += dy;
                }
            } else if (this.isCropping) {
                this.cropSelection.width = x - this.dragStartX;
                this.cropSelection.height = y - this.dragStartY;
            }
            
            this.dragStartX = x;
            this.dragStartY = y;
            this.render();
        }
    }
    
    handleCanvasMouseUp(e) {
        if (this.isDragging) {
            this.isDragging = false;
            this.resizeHandle = null;
            
            if (this.selectedTextLayer) {
                this.saveState();
            }
            
            if (this.isCropping && this.cropSelection) {
                if (this.cropSelection.width < 0) {
                    this.cropSelection.x += this.cropSelection.width;
                    this.cropSelection.width = Math.abs(this.cropSelection.width);
                }
                if (this.cropSelection.height < 0) {
                    this.cropSelection.y += this.cropSelection.height;
                    this.cropSelection.height = Math.abs(this.cropSelection.height);
                }
                
                this.cropSelection.x = Math.max(0, this.cropSelection.x);
                this.cropSelection.y = Math.max(0, this.cropSelection.y);
                this.cropSelection.width = Math.min(this.canvas.width - this.cropSelection.x, this.cropSelection.width);
                this.cropSelection.height = Math.min(this.canvas.height - this.cropSelection.y, this.cropSelection.height);
                
                this.render();
            }
        }
    }
    
    getCropResizeHandle(x, y) {
        if (!this.cropSelection) return null;
        
        const s = this.cropSelection;
        const handleSize = 12;
        
        if (this.isPointInRect(x, y, { x: s.x - handleSize/2, y: s.y - handleSize/2, width: handleSize, height: handleSize })) return 'nw';
        if (this.isPointInRect(x, y, { x: s.x + s.width - handleSize/2, y: s.y - handleSize/2, width: handleSize, height: handleSize })) return 'ne';
        if (this.isPointInRect(x, y, { x: s.x - handleSize/2, y: s.y + s.height - handleSize/2, width: handleSize, height: handleSize })) return 'sw';
        if (this.isPointInRect(x, y, { x: s.x + s.width - handleSize/2, y: s.y + s.height - handleSize/2, width: handleSize, height: handleSize })) return 'se';
        if (this.isPointInRect(x, y, { x: s.x + s.width/2 - handleSize/2, y: s.y - handleSize/2, width: handleSize, height: handleSize })) return 'n';
        if (this.isPointInRect(x, y, { x: s.x + s.width/2 - handleSize/2, y: s.y + s.height - handleSize/2, width: handleSize, height: handleSize })) return 's';
        if (this.isPointInRect(x, y, { x: s.x - handleSize/2, y: s.y + s.height/2 - handleSize/2, width: handleSize, height: handleSize })) return 'w';
        if (this.isPointInRect(x, y, { x: s.x + s.width - handleSize/2, y: s.y + s.height/2 - handleSize/2, width: handleSize, height: handleSize })) return 'e';
        
        return null;
    }
    
    getTextResizeHandle(x, y, layer) {
        const bounds = this.getTextBounds(layer);
        const handleSize = 12;
        
        if (this.isPointInRect(x, y, { x: bounds.x - handleSize/2, y: bounds.y - handleSize/2, width: handleSize, height: handleSize })) return 'nw';
        if (this.isPointInRect(x, y, { x: bounds.x + bounds.width - handleSize/2, y: bounds.y - handleSize/2, width: handleSize, height: handleSize })) return 'ne';
        if (this.isPointInRect(x, y, { x: bounds.x - handleSize/2, y: bounds.y + bounds.height - handleSize/2, width: handleSize, height: handleSize })) return 'sw';
        if (this.isPointInRect(x, y, { x: bounds.x + bounds.width - handleSize/2, y: bounds.y + bounds.height - handleSize/2, width: handleSize, height: handleSize })) return 'se';
        
        return null;
    }
    
    resizeCropSelection(x, y) {
        const s = this.cropSelection;
        const minSize = 20;
        
        switch (this.resizeHandle) {
            case 'nw':
                const newW = s.x + s.width - x;
                const newH = s.y + s.height - y;
                if (newW > minSize) {
                    s.width = newW;
                    s.x = x;
                }
                if (newH > minSize) {
                    s.height = newH;
                    s.y = y;
                }
                break;
            case 'ne':
                s.width = Math.max(minSize, x - s.x);
                const newHn = s.y + s.height - y;
                if (newHn > minSize) {
                    s.height = newHn;
                    s.y = y;
                }
                break;
            case 'sw':
                const newWs = s.x + s.width - x;
                if (newWs > minSize) {
                    s.width = newWs;
                    s.x = x;
                }
                s.height = Math.max(minSize, y - s.y);
                break;
            case 'se':
                s.width = Math.max(minSize, x - s.x);
                s.height = Math.max(minSize, y - s.y);
                break;
            case 'n':
                const newHnt = s.y + s.height - y;
                if (newHnt > minSize) {
                    s.height = newHnt;
                    s.y = y;
                }
                break;
            case 's':
                s.height = Math.max(minSize, y - s.y);
                break;
            case 'w':
                const newWw = s.x + s.width - x;
                if (newWw > minSize) {
                    s.width = newWw;
                    s.x = x;
                }
                break;
            case 'e':
                s.width = Math.max(minSize, x - s.x);
                break;
        }
    }
    
    resizeTextLayer(x, y) {
        if (!this.selectedTextLayer) return;
        
        const bounds = this.getTextBounds(this.selectedTextLayer);
        const dx = x - this.dragStartX;
        
        let scaleFactor = 1;
        if (this.resizeHandle === 'se' || this.resizeHandle === 'ne') {
            scaleFactor = 1 + dx / bounds.width;
        } else if (this.resizeHandle === 'sw' || this.resizeHandle === 'nw') {
            scaleFactor = 1 - dx / bounds.width;
        }
        
        if (scaleFactor > 0.5 && scaleFactor < 2) {
            const newSize = Math.round(this.selectedTextLayer.fontSize * scaleFactor);
            this.selectedTextLayer.fontSize = Math.max(8, Math.min(200, newSize));
            document.getElementById('font-size').value = this.selectedTextLayer.fontSize;
        }
    }
    
    isPointInRect(x, y, rect) {
        return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
    }
    
    startCropping() {
        if (!this.currentImage) return;
        
        this.isCropping = true;
        this.cropSelection = {
            x: this.canvas.width * 0.1,
            y: this.canvas.height * 0.1,
            width: this.canvas.width * 0.8,
            height: this.canvas.height * 0.8
        };
        
        this.canvas.classList.add('cropping-mode');
        document.getElementById('start-crop').disabled = true;
        document.getElementById('apply-crop').disabled = false;
        document.getElementById('cancel-crop').disabled = false;
        
        this.render();
    }
    
    applyCrop() {
        if (!this.cropSelection || this.cropSelection.width < 10 || this.cropSelection.height < 10) {
            alert('请选择有效的裁剪区域');
            return;
        }
        
        if (!this.currentImage) {
            alert('没有可裁剪的图片');
            return;
        }
        
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.cropSelection.width;
        tempCanvas.height = this.cropSelection.height;
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCtx.drawImage(
            this.currentImage,
            this.cropSelection.x,
            this.cropSelection.y,
            this.cropSelection.width,
            this.cropSelection.height,
            0,
            0,
            this.cropSelection.width,
            this.cropSelection.height
        );
        
        const newImageDataURL = tempCanvas.toDataURL();
        const newImage = new Image();
        newImage.onload = () => {
            this.currentImage = newImage;
            this.currentImageDataURL = newImageDataURL;
            this.originalImage = newImage;
            this.originalImageDataURL = newImageDataURL;
            
            const offsetX = this.cropSelection.x;
            const offsetY = this.cropSelection.y;
            
            this.textLayers.forEach(layer => {
                layer.x -= offsetX;
                layer.y -= offsetY;
            });
            
            this.imageAdjustments = {
                brightness: 0,
                contrast: 0,
                rotation: 0,
                flipH: false,
                flipV: false
            };
            
            this.canvas.width = this.cropSelection.width;
            this.canvas.height = this.cropSelection.height;
            
            this.cancelCropping();
            this.render();
            this.saveState();
            this.updateUI();
        };
        newImage.src = newImageDataURL;
    }
    
    cancelCropping() {
        this.isCropping = false;
        this.cropSelection = null;
        this.canvas.classList.remove('cropping-mode');
        document.getElementById('start-crop').disabled = false;
        document.getElementById('apply-crop').disabled = true;
        document.getElementById('cancel-crop').disabled = true;
        this.render();
    }
    
    render() {
        if (!this.currentImage) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(this.currentImage, 0, 0, this.canvas.width, this.canvas.height);
        
        this.textLayers.forEach(layer => {
            this.drawTextLayer(layer);
        });
        
        if (this.selectedTextLayer && !this.isCropping) {
            this.drawTextSelectionHandles(this.selectedTextLayer);
        }
        
        if (this.isCropping && this.cropSelection) {
            this.drawCropOverlay();
        }
    }
    
    drawTextLayer(layer) {
        this.ctx.save();
        this.ctx.translate(layer.x, layer.y);
        this.ctx.rotate((layer.rotation * Math.PI) / 180);
        
        this.ctx.font = this.getFontString(layer);
        this.ctx.textAlign = layer.align;
        this.ctx.textBaseline = 'middle';
        
        const lines = layer.text.split('\n');
        const lineHeight = layer.fontSize * layer.lineHeight;
        const startY = -((lines.length - 1) * lineHeight) / 2;
        
        lines.forEach((line, index) => {
            const y = startY + index * lineHeight;
            
            if (layer.strokeWidth > 0) {
                this.ctx.strokeStyle = layer.strokeColor;
                this.ctx.lineWidth = layer.strokeWidth * 2;
                this.ctx.lineJoin = 'round';
                this.ctx.strokeText(line, 0, y);
            }
            
            this.ctx.fillStyle = layer.color;
            this.ctx.fillText(line, 0, y);
        });
        
        this.ctx.restore();
    }
    
    drawTextSelectionHandles(layer) {
        const bounds = this.getTextBounds(layer);
        
        this.ctx.save();
        this.ctx.strokeStyle = '#6366f1';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        
        this.ctx.strokeRect(bounds.x - 2, bounds.y - 2, bounds.width + 4, bounds.height + 4);
        
        this.ctx.setLineDash([]);
        this.ctx.fillStyle = '#6366f1';
        this.ctx.strokeStyle = 'white';
        this.ctx.lineWidth = 2;
        
        const handleSize = 8;
        const handles = [
            { x: bounds.x, y: bounds.y },
            { x: bounds.x + bounds.width, y: bounds.y },
            { x: bounds.x, y: bounds.y + bounds.height },
            { x: bounds.x + bounds.width, y: bounds.y + bounds.height }
        ];
        
        handles.forEach(h => {
            this.ctx.fillRect(h.x - handleSize/2, h.y - handleSize/2, handleSize, handleSize);
            this.ctx.strokeRect(h.x - handleSize/2, h.y - handleSize/2, handleSize, handleSize);
        });
        
        this.ctx.restore();
    }
    
    drawCropOverlay() {
        const s = this.cropSelection;
        
        this.ctx.save();
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, 0, this.canvas.width, s.y);
        this.ctx.fillRect(0, s.y + s.height, this.canvas.width, this.canvas.height - s.y - s.height);
        this.ctx.fillRect(0, s.y, s.x, s.height);
        this.ctx.fillRect(s.x + s.width, s.y, this.canvas.width - s.x - s.width, s.height);
        
        this.ctx.strokeStyle = '#6366f1';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.strokeRect(s.x, s.y, s.width, s.height);
        
        this.ctx.setLineDash([]);
        this.ctx.fillStyle = 'white';
        this.ctx.strokeStyle = '#6366f1';
        this.ctx.lineWidth = 2;
        
        const handleSize = 10;
        const handles = [
            { x: s.x, y: s.y },
            { x: s.x + s.width, y: s.y },
            { x: s.x, y: s.y + s.height },
            { x: s.x + s.width, y: s.y + s.height },
            { x: s.x + s.width/2, y: s.y },
            { x: s.x + s.width/2, y: s.y + s.height },
            { x: s.x, y: s.y + s.height/2 },
            { x: s.x + s.width, y: s.y + s.height/2 }
        ];
        
        handles.forEach(h => {
            this.ctx.fillRect(h.x - handleSize/2, h.y - handleSize/2, handleSize, handleSize);
            this.ctx.strokeRect(h.x - handleSize/2, h.y - handleSize/2, handleSize, handleSize);
        });
        
        this.ctx.fillStyle = 'white';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            `${Math.round(s.width)} × ${Math.round(s.height)}`,
            s.x + s.width / 2,
            s.y - 10
        );
        
        this.ctx.restore();
    }
    
    saveState() {
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        
        const state = {
            imageAdjustments: JSON.parse(JSON.stringify(this.imageAdjustments)),
            textLayers: JSON.parse(JSON.stringify(this.textLayers)),
            canvasWidth: this.canvas.width,
            canvasHeight: this.canvas.height
        };
        
        if (this.originalImageDataURL) {
            state.originalImageDataURL = this.originalImageDataURL;
        }
        
        if (this.currentImageDataURL) {
            state.currentImageDataURL = this.currentImageDataURL;
        }
        
        this.history.push(state);
        
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        } else {
            this.historyIndex = this.history.length - 1;
        }
        
        this.updateHistoryButtons();
    }
    
    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.restoreState(this.history[this.historyIndex]);
            this.updateHistoryButtons();
        }
    }
    
    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.restoreState(this.history[this.historyIndex]);
            this.updateHistoryButtons();
        }
    }
    
    restoreState(state) {
        this.imageAdjustments = JSON.parse(JSON.stringify(state.imageAdjustments));
        this.textLayers = JSON.parse(JSON.stringify(state.textLayers));
        this.selectedTextLayer = null;
        
        this.canvas.width = state.canvasWidth;
        this.canvas.height = state.canvasHeight;
        
        if (state.originalImageDataURL && state.currentImageDataURL) {
            let imagesLoaded = 0;
            const totalImages = 2;
            
            const checkAllLoaded = () => {
                imagesLoaded++;
                if (imagesLoaded === totalImages) {
                    this.render();
                    this.updateUI();
                    this.updateTextPropertiesPanel();
                    this.updateLayersList();
                }
            };
            
            if (state.originalImageDataURL) {
                const originalImg = new Image();
                originalImg.onload = () => {
                    this.originalImage = originalImg;
                    this.originalImageDataURL = state.originalImageDataURL;
                    checkAllLoaded();
                };
                originalImg.onerror = () => checkAllLoaded();
                originalImg.src = state.originalImageDataURL;
            } else {
                checkAllLoaded();
            }
            
            if (state.currentImageDataURL) {
                const currentImg = new Image();
                currentImg.onload = () => {
                    this.currentImage = currentImg;
                    this.currentImageDataURL = state.currentImageDataURL;
                    checkAllLoaded();
                };
                currentImg.onerror = () => checkAllLoaded();
                currentImg.src = state.currentImageDataURL;
            } else {
                checkAllLoaded();
            }
        } else if (state.currentImageDataURL) {
            const currentImg = new Image();
            currentImg.onload = () => {
                this.currentImage = currentImg;
                this.currentImageDataURL = state.currentImageDataURL;
                if (!this.originalImageDataURL) {
                    this.originalImage = currentImg;
                    this.originalImageDataURL = state.currentImageDataURL;
                }
                this.render();
                this.updateUI();
                this.updateTextPropertiesPanel();
                this.updateLayersList();
            };
            currentImg.src = state.currentImageDataURL;
        } else {
            this.render();
            this.updateUI();
            this.updateTextPropertiesPanel();
            this.updateLayersList();
        }
    }
    
    updateHistoryButtons() {
        document.getElementById('undo-btn').disabled = this.historyIndex <= 0;
        document.getElementById('redo-btn').disabled = this.historyIndex >= this.history.length - 1;
    }
    
    reset() {
        if (confirm('确定要重置所有操作吗？这将清除当前编辑。')) {
            this.originalImage = null;
            this.originalImageDataURL = null;
            this.currentImage = null;
            this.currentImageDataURL = null;
            this.textLayers = [];
            this.selectedTextLayer = null;
            this.history = [];
            this.historyIndex = -1;
            this.imageAdjustments = {
                brightness: 0,
                contrast: 0,
                rotation: 0,
                flipH: false,
                flipV: false
            };
            
            document.getElementById('brightness').value = 0;
            document.getElementById('brightness-value').textContent = '0%';
            document.getElementById('contrast').value = 0;
            document.getElementById('contrast-value').textContent = '0%';
            
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.canvas.width = 0;
            this.canvas.height = 0;
            
            document.getElementById('no-image-placeholder').style.display = 'flex';
            
            this.cancelCropping();
            this.updateUI();
            this.updateTextPropertiesPanel();
            this.updateLayersList();
        }
    }
    
    showExportPreview() {
        if (!this.currentImage) {
            alert('请先上传图片并编辑');
            return;
        }
        
        const modal = document.getElementById('export-modal');
        const previewImage = document.getElementById('preview-image');
        
        const exportData = this.getExportData();
        previewImage.src = exportData;
        
        modal.style.display = 'flex';
    }
    
    hideExportModal() {
        document.getElementById('export-modal').style.display = 'none';
    }
    
    getExportData() {
        const exportFormat = document.getElementById('export-format').value;
        const exportQuality = parseFloat(document.getElementById('export-quality').value);
        
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
        tempCtx.drawImage(this.currentImage, 0, 0, tempCanvas.width, tempCanvas.height);
        
        this.textLayers.forEach(layer => {
            tempCtx.save();
            tempCtx.translate(layer.x, layer.y);
            tempCtx.rotate((layer.rotation * Math.PI) / 180);
            
            tempCtx.font = this.getFontString(layer);
            tempCtx.textAlign = layer.align;
            tempCtx.textBaseline = 'middle';
            
            const lines = layer.text.split('\n');
            const lineHeight = layer.fontSize * layer.lineHeight;
            const startY = -((lines.length - 1) * lineHeight) / 2;
            
            lines.forEach((line, index) => {
                const y = startY + index * lineHeight;
                
                if (layer.strokeWidth > 0) {
                    tempCtx.strokeStyle = layer.strokeColor;
                    tempCtx.lineWidth = layer.strokeWidth * 2;
                    tempCtx.lineJoin = 'round';
                    tempCtx.strokeText(line, 0, y);
                }
                
                tempCtx.fillStyle = layer.color;
                tempCtx.fillText(line, 0, y);
            });
            
            tempCtx.restore();
        });
        
        if (exportFormat === 'jpg') {
            return tempCanvas.toDataURL('image/jpeg', exportQuality);
        } else if (exportFormat === 'png') {
            return tempCanvas.toDataURL('image/png');
        } else {
            return tempCanvas.toDataURL('image/png');
        }
    }
    
    exportImage() {
        const exportFormat = document.getElementById('export-format').value;
        const exportData = this.getExportData();
        
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 10);
        
        if (exportFormat === 'jpg') {
            link.download = `meme_${timestamp}.jpg`;
        } else if (exportFormat === 'gif') {
            link.download = `meme_${timestamp}.png`;
        } else {
            link.download = `meme_${timestamp}.png`;
        }
        
        link.href = exportData;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.hideExportModal();
    }
    
    updateUI() {
        const hasImage = this.currentImage !== null;
        const hasSelection = this.selectedTextLayer !== null;
        
        document.getElementById('delete-selected').disabled = !hasSelection;
        document.getElementById('start-crop').disabled = !hasImage;
        
        document.getElementById('brightness').disabled = !hasImage;
        document.getElementById('contrast').disabled = !hasImage;
        document.getElementById('rotate-left').disabled = !hasImage;
        document.getElementById('rotate-right').disabled = !hasImage;
        document.getElementById('flip-h').disabled = !hasImage;
        document.getElementById('flip-v').disabled = !hasImage;
        
        document.getElementById('export-btn').disabled = !hasImage;
        
        this.updateLayersList();
        this.updateHistoryButtons();
    }
    
    updateLayersList() {
        const layersList = document.getElementById('layers-list');
        
        if (this.textLayers.length === 0 && !this.currentImage) {
            layersList.innerHTML = '<p class="layers-empty">暂无图层</p>';
            return;
        }
        
        let html = '';
        
        if (this.currentImage) {
            html += `
                <div class="layer-item">
                    <span class="layer-name">🖼️ 背景图片</span>
                </div>
            `;
        }
        
        for (let i = this.textLayers.length - 1; i >= 0; i--) {
            const layer = this.textLayers[i];
            const isSelected = this.selectedTextLayer && this.selectedTextLayer.id === layer.id;
            const displayText = layer.text.substring(0, 20) + (layer.text.length > 20 ? '...' : '');
            
            html += `
                <div class="layer-item ${isSelected ? 'selected' : ''}" data-layer-id="${layer.id}">
                    <span class="layer-name">📝 ${displayText}</span>
                    <div class="layer-actions">
                        <button class="layer-action-btn delete" data-action="delete" data-layer-id="${layer.id}" title="删除">🗑️</button>
                    </div>
                </div>
            `;
        }
        
        layersList.innerHTML = html;
        
        layersList.querySelectorAll('.layer-item[data-layer-id]').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.layer-action-btn')) {
                    const layerId = item.dataset.layerId;
                    const layer = this.textLayers.find(l => l.id === layerId);
                    if (layer) {
                        this.selectTextLayer(layer);
                    }
                }
            });
        });
        
        layersList.querySelectorAll('.layer-action-btn[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const layerId = btn.dataset.layerId;
                this.deleteTextLayer(layerId);
            });
        });
    }
    
    isValidHexColor(hex) {
        return /^#([0-9A-Fa-f]{3}){1,2}$/.test(hex);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.memeApp = new MemeMakerApp();
});
