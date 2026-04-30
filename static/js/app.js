class Layer {
    constructor(options = {}) {
        this.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        this.type = options.type || 'generic';
        this.name = options.name || '图层';
        this.visible = options.visible !== false;
        this.locked = options.locked || false;
        this.opacity = options.opacity !== undefined ? options.opacity : 1;
        this.x = options.x || 0;
        this.y = options.y || 0;
        this.rotation = options.rotation || 0;
        this.scale = options.scale !== undefined ? options.scale : 1;
    }

    clone() {
        return new Layer({
            type: this.type,
            name: this.name + ' 副本',
            visible: this.visible,
            locked: this.locked,
            opacity: this.opacity,
            x: this.x + 20,
            y: this.y + 20,
            rotation: this.rotation,
            scale: this.scale
        });
    }

    getBounds() {
        return { x: this.x - 50, y: this.y - 50, width: 100, height: 100 };
    }

    containsPoint(x, y) {
        const bounds = this.getBounds();
        return x >= bounds.x && x <= bounds.x + bounds.width &&
               y >= bounds.y && y <= bounds.y + bounds.height;
    }
}

class TextLayer extends Layer {
    constructor(options = {}) {
        super({ ...options, type: 'text', name: options.text || '文字' });
        this.text = options.text || '';
        this.fontSize = options.fontSize || 32;
        this.color = options.color || '#ffffff';
        this.strokeColor = options.strokeColor || '#000000';
        this.strokeWidth = options.strokeWidth !== undefined ? options.strokeWidth : 2;
        this.bold = options.bold || false;
        this.italic = options.italic || false;
        this.align = options.align || 'center';
        this.lineHeight = options.lineHeight || 1.2;
    }

    clone() {
        return new TextLayer({
            text: this.text,
            fontSize: this.fontSize,
            color: this.color,
            strokeColor: this.strokeColor,
            strokeWidth: this.strokeWidth,
            bold: this.bold,
            italic: this.italic,
            align: this.align,
            lineHeight: this.lineHeight,
            opacity: this.opacity,
            x: this.x + 20,
            y: this.y + 20,
            rotation: this.rotation,
            scale: this.scale
        });
    }
}

class StickerLayer extends Layer {
    constructor(options = {}) {
        super({ ...options, type: 'sticker', name: '贴纸' });
        this.emoji = options.emoji || '😊';
        this.size = options.size || 48;
        this.category = options.category || 'emoji';
    }

    clone() {
        return new StickerLayer({
            emoji: this.emoji,
            size: this.size,
            category: this.category,
            opacity: this.opacity,
            x: this.x + 20,
            y: this.y + 20,
            rotation: this.rotation,
            scale: this.scale
        });
    }

    getBounds() {
        const size = this.size * this.scale;
        return {
            x: this.x - size / 2,
            y: this.y - size / 2,
            width: size,
            height: size
        };
    }
}

class DrawLayer extends Layer {
    constructor(options = {}) {
        super({ ...options, type: 'draw', name: '涂鸦' });
        this.paths = [];
        this.currentPath = null;
    }

    clone() {
        const cloned = new DrawLayer({
            opacity: this.opacity,
            x: this.x,
            y: this.y,
            rotation: this.rotation,
            scale: this.scale
        });
        cloned.paths = JSON.parse(JSON.stringify(this.paths));
        return cloned;
    }

    addPath(path) {
        this.paths.push(path);
    }

    startPath(x, y, color, size, opacity, hardness) {
        this.currentPath = {
            points: [{ x, y }],
            color,
            size,
            opacity,
            hardness
        };
    }

    continuePath(x, y) {
        if (this.currentPath) {
            this.currentPath.points.push({ x, y });
        }
    }

    endPath() {
        if (this.currentPath && this.currentPath.points.length > 0) {
            this.paths.push(this.currentPath);
            this.currentPath = null;
            return true;
        }
        return false;
    }
}

class EraserLayer extends Layer {
    constructor(options = {}) {
        super({ ...options, type: 'eraser', name: '橡皮擦' });
        this.paths = [];
        this.currentPath = null;
    }

    clone() {
        const cloned = new EraserLayer({
            opacity: this.opacity,
            x: this.x,
            y: this.y,
            rotation: this.rotation,
            scale: this.scale
        });
        cloned.paths = JSON.parse(JSON.stringify(this.paths));
        return cloned;
    }

    startPath(x, y, size, hardness) {
        this.currentPath = {
            points: [{ x, y }],
            size,
            hardness
        };
    }

    continuePath(x, y) {
        if (this.currentPath) {
            this.currentPath.points.push({ x, y });
        }
    }

    endPath() {
        if (this.currentPath && this.currentPath.points.length > 0) {
            this.paths.push(this.currentPath);
            this.currentPath = null;
            return true;
        }
        return false;
    }
}

class MosaicLayer extends Layer {
    constructor(options = {}) {
        super({ ...options, type: 'mosaic', name: '马赛克' });
        this.areas = [];
        this.mosaicSize = options.mosaicSize || 15;
        this.brushSize = options.brushSize || 30;
        this.isDrawing = false;
        this.currentPoints = [];
    }

    clone() {
        const cloned = new MosaicLayer({
            mosaicSize: this.mosaicSize,
            brushSize: this.brushSize,
            opacity: this.opacity,
            x: this.x,
            y: this.y,
            rotation: this.rotation,
            scale: this.scale
        });
        cloned.areas = JSON.parse(JSON.stringify(this.areas));
        return cloned;
    }

    addArea(x, y) {
        this.areas.push({
            type: 'circle',
            x,
            y,
            radius: this.brushSize / 2,
            mosaicSize: this.mosaicSize
        });
    }
}

class BlurLayer extends Layer {
    constructor(options = {}) {
        super({ ...options, type: 'blur', name: '模糊' });
        this.areas = [];
        this.blurStrength = options.blurStrength || 5;
        this.brushSize = options.brushSize || 30;
        this.isDrawing = false;
        this.currentPoints = [];
    }

    clone() {
        const cloned = new BlurLayer({
            blurStrength: this.blurStrength,
            brushSize: this.brushSize,
            opacity: this.opacity,
            x: this.x,
            y: this.y,
            rotation: this.rotation,
            scale: this.scale
        });
        cloned.areas = JSON.parse(JSON.stringify(this.areas));
        return cloned;
    }

    addArea(x, y) {
        this.areas.push({
            type: 'circle',
            x,
            y,
            radius: this.brushSize / 2,
            blurStrength: this.blurStrength
        });
    }
}

class BorderLayer extends Layer {
    constructor(options = {}) {
        super({ ...options, type: 'border', name: '边框' });
        this.borderWidth = options.borderWidth || 20;
        this.borderColor = options.borderColor || '#ff0000';
        this.borderStyle = options.borderStyle || 'solid';
        this.cornerRadius = options.cornerRadius || 0;
        this.innerPadding = options.innerPadding || 0;
    }

    clone() {
        return new BorderLayer({
            borderWidth: this.borderWidth,
            borderColor: this.borderColor,
            borderStyle: this.borderStyle,
            cornerRadius: this.cornerRadius,
            innerPadding: this.innerPadding,
            opacity: this.opacity,
            x: this.x,
            y: this.y,
            rotation: this.rotation,
            scale: this.scale
        });
    }
}

const BORDER_STYLES = [
    { id: 'solid-red', name: '红色实线', color: '#ff0000', style: 'solid' },
    { id: 'solid-blue', name: '蓝色实线', color: '#0000ff', style: 'solid' },
    { id: 'solid-green', name: '绿色实线', color: '#00ff00', style: 'solid' },
    { id: 'solid-yellow', name: '黄色实线', color: '#ffff00', style: 'solid' },
    { id: 'solid-purple', name: '紫色实线', color: '#800080', style: 'solid' },
    { id: 'solid-black', name: '黑色实线', color: '#000000', style: 'solid' },
    { id: 'solid-white', name: '白色实线', color: '#ffffff', style: 'solid' },
    { id: 'solid-pink', name: '粉色实线', color: '#ff69b4', style: 'solid' },
    { id: 'solid-orange', name: '橙色实线', color: '#ff8c00', style: 'solid' },
    { id: 'solid-cyan', name: '青色实线', color: '#00ffff', style: 'solid' },
    { id: 'dashed-red', name: '红色虚线', color: '#ff0000', style: 'dashed' },
    { id: 'dashed-blue', name: '蓝色虚线', color: '#0000ff', style: 'dashed' },
    { id: 'dotted-red', name: '红色点线', color: '#ff0000', style: 'dotted' },
    { id: 'dotted-blue', name: '蓝色点线', color: '#0000ff', style: 'dotted' },
    { id: 'double-black', name: '黑色双线', color: '#000000', style: 'double' },
    { id: 'double-white', name: '白色双线', color: '#ffffff', style: 'double' },
];

const STICKERS = {
    emoji: [
        '😀', '😁', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊',
        '😋', '😎', '😍', '🤩', '😘', '🥰', '😊', '🙂', '🙃', '😉',
        '😇', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶',
        '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴',
        '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵',
        '🤯', '🤠', '🥳', '😎', '🤓', '🧐', '😕', '😟', '🙁', '😮',
        '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢',
        '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤',
        '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '👻', '👽',
        '🤖', '🎃', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿',
        '😾', '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️',
        '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️',
        '👍', '👎', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🙏',
        '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🦷',
        '🦴', '👀', '👁️', '👅', '👄', '💋', '🩸', '💘', '💝', '💖',
        '💗', '💓', '💞', '💕', '💟', '❣️', '💔', '❤️', '🧡', '💛',
        '💚', '💙', '💜', '🤎', '🖤', '🤍', '💯', '💢', '💥', '💫',
        '💦', '💨', '🕳️', '💣', '💬', '🗨️', '🗯️', '💭', '💤', '👋'
    ],
    decoration: [
        '⭐', '🌟', '✨', '💫', '🎆', '🎇', '🎊', '🎉', '🎈', '🎁',
        '💝', '💖', '💕', '💗', '💓', '💞', '♥️', '❤️', '🧡', '💛',
        '💚', '💙', '💜', '🖤', '🤍', '💟', '❣️', '💔', '💯', '🔔',
        '🔔', '🔕', '🎵', '🎶', '🎼', '🎹', '🎸', '🎷', '🎺', '🎻',
        '🥁', '🎤', '🎧', '🎬', '🎭', '🎨', '🎰', '🎲', '🎳', '🎯',
        '🎮', '🎰', '🎱', '🎾', '🏀', '⚽', '🏈', '⚾', '🎾', '🏐',
        '🏉', '🎱', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '⛳', '🎣',
        '🤿', '🎽', '🎿', '🛷', '🥌', '🎯', '🎪', '🎭', '🎨', '🎬',
        '🎤', '🎧', '🎼', '🎹', '🎸', '🎷', '🎺', '🎻', '🥁', '🎵',
        '🎶', '🎰', '🎲', '🎳', '🎯', '🎮', '🎰', '🎱', '♠️', '♣️',
        '♥️', '♦️', '🃏', '🎴', '🀄', '🎯', '🎲', '🎰', '🎳', '🎮',
        '🕹️', '🎰', '🎲', '🎯', '🎳', '🎮', '🕹️', '🎰', '🎲', '🎯',
        '🌺', '🌸', '🌼', '🌻', '🌷', '🌹', '💐', '🌾', '🍀', '🍁',
        '🍂', '🍃', '🌿', '☘️', '🌱', '🌲', '🌳', '🌴', '🌵', '🌾',
        '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🌺', '🌸', '🌼', '🌻',
        '🌷', '🌹', '💐', '🍄', '🌰', '🦋', '🐛', '🐝', '🐞', '🦗',
        '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐',
        '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊',
        '🐅', '🐆', '🦓', '🦍', '🦧', '🐘', '🦛', '🦏', '🐪', '🐫',
        '🦒', '🦘', '🐃', '🐂', '🐄', '🦌', '🐎', '🐖', '🐏', '🐑'
    ]
};

class MemeMakerApp {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.originalImage = null;
        this.originalImageDataURL = null;
        this.currentImage = null;
        this.currentImageDataURL = null;
        this.imageAdjustments = {
            brightness: 0,
            contrast: 0,
            rotation: 0,
            flipH: false,
            flipV: false
        };

        this.layers = [];
        this.selectedLayer = null;
        this.backgroundLayer = null;

        this.currentTool = 'select';

        this.brushSettings = {
            color: '#ff0000',
            size: 5,
            opacity: 1,
            hardness: 100
        };

        this.eraserSettings = {
            size: 20,
            hardness: 100
        };

        this.mosaicSettings = {
            mosaicSize: 15,
            brushSize: 30
        };

        this.blurSettings = {
            blurStrength: 5,
            brushSize: 30
        };

        this.isDrawing = false;
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.resizeHandle = null;
        this.isRotating = false;

        this.isCropping = false;
        this.cropSelection = null;

        this.history = [];
        this.historyIndex = -1;
        this.maxHistory = 50;

        this.currentCategory = 'emoji';

        this.selectedBorderStyle = BORDER_STYLES[0];

        this.init();
    }

    init() {
        this.canvas = document.getElementById('main-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.setupEventListeners();
        this.loadTheme();
        this.loadStickers();
        this.loadBorderStyles();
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
            if (this.selectedLayer) {
                this.deleteLayer(this.selectedLayer.id);
            }
        });

        document.getElementById('copy-selected').addEventListener('click', () => {
            if (this.selectedLayer) {
                this.duplicateLayer(this.selectedLayer.id);
            }
        });

        document.getElementById('layer-up').addEventListener('click', () => {
            if (this.selectedLayer) {
                this.moveLayerUp(this.selectedLayer.id);
            }
        });

        document.getElementById('layer-down').addEventListener('click', () => {
            if (this.selectedLayer) {
                this.moveLayerDown(this.selectedLayer.id);
            }
        });

        document.getElementById('layer-toggle-visibility').addEventListener('click', () => {
            if (this.selectedLayer) {
                this.toggleLayerVisibility(this.selectedLayer.id);
            }
        });

        document.getElementById('layer-duplicate').addEventListener('click', () => {
            if (this.selectedLayer) {
                this.duplicateLayer(this.selectedLayer.id);
            }
        });

        this.setupToolListeners();
        this.setupBrushSettingsListeners();
        this.setupTextPropertyListeners();
        this.setupStickerPropertyListeners();
        this.setupCategoryListeners();
        this.setupBorderListeners();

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
                if (this.selectedLayer && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
                    e.preventDefault();
                    this.deleteLayer(this.selectedLayer.id);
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
                } else if (e.key === 'd') {
                    e.preventDefault();
                    if (this.selectedLayer) {
                        this.duplicateLayer(this.selectedLayer.id);
                    }
                }
            }
        });
    }

    setupToolListeners() {
        document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setTool(btn.dataset.tool);
            });
        });
    }

    setupBrushSettingsListeners() {
        document.getElementById('brush-color').addEventListener('input', (e) => {
            this.brushSettings.color = e.target.value;
            document.getElementById('brush-color-hex').value = e.target.value;
        });

        document.getElementById('brush-color-hex').addEventListener('change', (e) => {
            if (this.isValidHexColor(e.target.value)) {
                this.brushSettings.color = e.target.value;
                document.getElementById('brush-color').value = e.target.value;
            }
        });

        document.getElementById('brush-size').addEventListener('change', (e) => {
            this.brushSettings.size = parseInt(e.target.value);
            document.getElementById('brush-size-slider').value = e.target.value;
        });

        document.getElementById('brush-size-slider').addEventListener('input', (e) => {
            this.brushSettings.size = parseInt(e.target.value);
            document.getElementById('brush-size').value = e.target.value;
        });

        document.getElementById('brush-size-decrease').addEventListener('click', () => {
            const input = document.getElementById('brush-size');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 1);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('brush-size-increase').addEventListener('click', () => {
            const input = document.getElementById('brush-size');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 1);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('brush-opacity').addEventListener('input', (e) => {
            this.brushSettings.opacity = parseFloat(e.target.value);
            document.getElementById('brush-opacity-value').textContent = Math.round(this.brushSettings.opacity * 100) + '%';
        });

        document.getElementById('brush-hardness').addEventListener('input', (e) => {
            this.brushSettings.hardness = parseInt(e.target.value);
            document.getElementById('brush-hardness-value').textContent = e.target.value + '%';
        });

        document.getElementById('eraser-size').addEventListener('change', (e) => {
            this.eraserSettings.size = parseInt(e.target.value);
            document.getElementById('eraser-size-slider').value = e.target.value;
        });

        document.getElementById('eraser-size-slider').addEventListener('input', (e) => {
            this.eraserSettings.size = parseInt(e.target.value);
            document.getElementById('eraser-size').value = e.target.value;
        });

        document.getElementById('eraser-size-decrease').addEventListener('click', () => {
            const input = document.getElementById('eraser-size');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 1);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('eraser-size-increase').addEventListener('click', () => {
            const input = document.getElementById('eraser-size');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 1);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('eraser-hardness').addEventListener('input', (e) => {
            this.eraserSettings.hardness = parseInt(e.target.value);
            document.getElementById('eraser-hardness-value').textContent = e.target.value + '%';
        });

        document.getElementById('mosaic-size').addEventListener('input', (e) => {
            this.mosaicSettings.mosaicSize = parseInt(e.target.value);
            document.getElementById('mosaic-size-value').textContent = e.target.value + 'px';
        });

        document.getElementById('mosaic-brush-size').addEventListener('change', (e) => {
            this.mosaicSettings.brushSize = parseInt(e.target.value);
            document.getElementById('mosaic-brush-slider').value = e.target.value;
        });

        document.getElementById('mosaic-brush-slider').addEventListener('input', (e) => {
            this.mosaicSettings.brushSize = parseInt(e.target.value);
            document.getElementById('mosaic-brush-size').value = e.target.value;
        });

        document.getElementById('mosaic-brush-decrease').addEventListener('click', () => {
            const input = document.getElementById('mosaic-brush-size');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 1);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('mosaic-brush-increase').addEventListener('click', () => {
            const input = document.getElementById('mosaic-brush-size');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 1);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('blur-strength').addEventListener('input', (e) => {
            this.blurSettings.blurStrength = parseInt(e.target.value);
            document.getElementById('blur-strength-value').textContent = e.target.value;
        });

        document.getElementById('blur-brush-size').addEventListener('change', (e) => {
            this.blurSettings.brushSize = parseInt(e.target.value);
            document.getElementById('blur-brush-slider').value = e.target.value;
        });

        document.getElementById('blur-brush-slider').addEventListener('input', (e) => {
            this.blurSettings.brushSize = parseInt(e.target.value);
            document.getElementById('blur-brush-size').value = e.target.value;
        });

        document.getElementById('blur-brush-decrease').addEventListener('click', () => {
            const input = document.getElementById('blur-brush-size');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 1);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('blur-brush-increase').addEventListener('click', () => {
            const input = document.getElementById('blur-brush-size');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 1);
            input.dispatchEvent(new Event('change'));
        });
    }

    setupBorderListeners() {
        document.getElementById('add-border-btn').addEventListener('click', () => {
            this.addBorderLayer();
        });

        document.getElementById('border-width').addEventListener('change', (e) => {
            document.getElementById('border-width-slider').value = e.target.value;
        });

        document.getElementById('border-width-slider').addEventListener('input', (e) => {
            document.getElementById('border-width').value = e.target.value;
        });

        document.getElementById('border-width-decrease').addEventListener('click', () => {
            const input = document.getElementById('border-width');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 5);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('border-width-increase').addEventListener('click', () => {
            const input = document.getElementById('border-width');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 5);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('border-color').addEventListener('input', (e) => {
            document.getElementById('border-color-hex').value = e.target.value;
        });

        document.getElementById('border-color-hex').addEventListener('change', (e) => {
            if (this.isValidHexColor(e.target.value)) {
                document.getElementById('border-color').value = e.target.value;
            }
        });

        document.getElementById('border-radius').addEventListener('input', (e) => {
            document.getElementById('border-radius-value').textContent = e.target.value + 'px';
        });

        document.getElementById('border-prop-width').addEventListener('change', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'border') {
                this.selectedLayer.borderWidth = parseInt(e.target.value);
                this.render();
                this.saveState();
            }
        });

        document.getElementById('border-prop-width-decrease').addEventListener('click', () => {
            const input = document.getElementById('border-prop-width');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 5);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('border-prop-width-increase').addEventListener('click', () => {
            const input = document.getElementById('border-prop-width');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 5);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('border-prop-color').addEventListener('input', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'border') {
                this.selectedLayer.borderColor = e.target.value;
                document.getElementById('border-prop-color-hex').value = e.target.value;
                this.render();
            }
        });

        document.getElementById('border-prop-color-hex').addEventListener('change', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'border' && this.isValidHexColor(e.target.value)) {
                this.selectedLayer.borderColor = e.target.value;
                document.getElementById('border-prop-color').value = e.target.value;
                this.render();
            }
        });

        document.getElementById('border-prop-radius').addEventListener('input', (e) => {
            document.getElementById('border-prop-radius-value').textContent = e.target.value + 'px';
            if (this.selectedLayer && this.selectedLayer.type === 'border') {
                this.selectedLayer.cornerRadius = parseInt(e.target.value);
                this.render();
                this.saveState();
            }
        });

        document.getElementById('border-prop-opacity').addEventListener('input', (e) => {
            document.getElementById('border-prop-opacity-value').textContent = e.target.value + '%';
            if (this.selectedLayer && this.selectedLayer.type === 'border') {
                this.selectedLayer.opacity = parseInt(e.target.value) / 100;
                this.render();
                this.saveState();
            }
        });
    }

    setupTextPropertyListeners() {
        document.getElementById('text-content').addEventListener('input', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.text = e.target.value;
                this.render();
                this.updateLayersList();
            }
        });

        document.getElementById('font-size').addEventListener('change', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.fontSize = parseInt(e.target.value);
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
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.color = e.target.value;
                document.getElementById('font-color-hex').value = e.target.value;
                this.render();
            }
        });

        document.getElementById('font-color-hex').addEventListener('change', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text' && this.isValidHexColor(e.target.value)) {
                this.selectedLayer.color = e.target.value;
                document.getElementById('font-color').value = e.target.value;
                this.render();
            }
        });

        document.getElementById('stroke-color').addEventListener('input', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.strokeColor = e.target.value;
                document.getElementById('stroke-color-hex').value = e.target.value;
                this.render();
            }
        });

        document.getElementById('stroke-color-hex').addEventListener('change', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text' && this.isValidHexColor(e.target.value)) {
                this.selectedLayer.strokeColor = e.target.value;
                document.getElementById('stroke-color').value = e.target.value;
                this.render();
            }
        });

        document.getElementById('stroke-width').addEventListener('input', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.strokeWidth = parseInt(e.target.value);
                document.getElementById('stroke-width-value').textContent = e.target.value + 'px';
                this.render();
            }
        });

        document.getElementById('text-opacity').addEventListener('input', (e) => {
            if (this.selectedLayer) {
                this.selectedLayer.opacity = parseInt(e.target.value) / 100;
                document.getElementById('text-opacity-value').textContent = e.target.value + '%';
                this.render();
            }
        });

        document.getElementById('toggle-bold').addEventListener('click', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.bold = !this.selectedLayer.bold;
                e.target.classList.toggle('active', this.selectedLayer.bold);
                this.render();
                this.saveState();
            }
        });

        document.getElementById('toggle-italic').addEventListener('click', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.italic = !this.selectedLayer.italic;
                e.target.classList.toggle('active', this.selectedLayer.italic);
                this.render();
                this.saveState();
            }
        });

        document.getElementById('align-left').addEventListener('click', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.align = 'left';
                this.updateAlignButtons('left');
                this.render();
                this.saveState();
            }
        });

        document.getElementById('align-center').addEventListener('click', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.align = 'center';
                this.updateAlignButtons('center');
                this.render();
                this.saveState();
            }
        });

        document.getElementById('align-right').addEventListener('click', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.align = 'right';
                this.updateAlignButtons('right');
                this.render();
                this.saveState();
            }
        });

        document.getElementById('line-height').addEventListener('input', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'text') {
                this.selectedLayer.lineHeight = parseFloat(e.target.value);
                document.getElementById('line-height-value').textContent = e.target.value;
                this.render();
            }
        });
    }

    setupStickerPropertyListeners() {
        document.getElementById('sticker-opacity').addEventListener('input', (e) => {
            if (this.selectedLayer && this.selectedLayer.type === 'sticker') {
                this.selectedLayer.opacity = parseInt(e.target.value) / 100;
                document.getElementById('sticker-opacity-value').textContent = e.target.value + '%';
                this.render();
            }
        });

        document.getElementById('sticker-rotation').addEventListener('change', (e) => {
            if (this.selectedLayer) {
                this.selectedLayer.rotation = parseInt(e.target.value);
                this.render();
                this.saveState();
            }
        });

        document.getElementById('sticker-rotate-decrease').addEventListener('click', () => {
            const input = document.getElementById('sticker-rotation');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 15);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('sticker-rotate-increase').addEventListener('click', () => {
            const input = document.getElementById('sticker-rotation');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 15);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('sticker-scale').addEventListener('change', (e) => {
            if (this.selectedLayer) {
                this.selectedLayer.scale = parseInt(e.target.value) / 100;
                this.render();
                this.saveState();
            }
        });

        document.getElementById('sticker-scale-decrease').addEventListener('click', () => {
            const input = document.getElementById('sticker-scale');
            input.value = Math.max(parseInt(input.min), parseInt(input.value) - 10);
            input.dispatchEvent(new Event('change'));
        });

        document.getElementById('sticker-scale-increase').addEventListener('click', () => {
            const input = document.getElementById('sticker-scale');
            input.value = Math.min(parseInt(input.max), parseInt(input.value) + 10);
            input.dispatchEvent(new Event('change'));
        });
    }

    setupCategoryListeners() {
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentCategory = btn.dataset.category;
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.loadStickers();
            });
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

    loadStickers() {
        const grid = document.getElementById('stickers-grid');
        const stickers = STICKERS[this.currentCategory] || [];

        grid.innerHTML = stickers.slice(0, 40).map(emoji => `
            <div class="sticker-item" data-emoji="${emoji}" title="${emoji}">
                ${emoji}
            </div>
        `).join('');

        grid.querySelectorAll('.sticker-item').forEach(item => {
            item.addEventListener('click', () => {
                this.addStickerLayer(item.dataset.emoji, this.currentCategory);
            });
        });
    }

    loadBorderStyles() {
        const grid = document.getElementById('border-styles');
        if (!grid) return;

        grid.innerHTML = BORDER_STYLES.map((style, index) => `
            <div class="border-style-item ${index === 0 ? 'active' : ''}" data-style-id="${style.id}" data-color="${style.color}" data-style="${style.style}" title="${style.name}">
                <div class="border-preview" style="border: 3px ${style.style} ${style.color}; background: transparent;"></div>
                <span class="border-style-name">${style.name.replace('实线', '').replace('虚线', '').replace('点线', '').replace('双线', '')}</span>
            </div>
        `).join('');

        grid.querySelectorAll('.border-style-item').forEach(item => {
            item.addEventListener('click', () => {
                grid.querySelectorAll('.border-style-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                
                const styleId = item.dataset.styleId;
                const style = BORDER_STYLES.find(s => s.id === styleId);
                if (style) {
                    this.selectedBorderStyle = style;
                    document.getElementById('border-color').value = style.color;
                    document.getElementById('border-color-hex').value = style.color;
                }
            });
        });
    }

    addBorderLayer() {
        if (!this.currentImage) {
            alert('请先上传图片');
            return;
        }

        const borderWidth = parseInt(document.getElementById('border-width').value) || 20;
        const borderColor = document.getElementById('border-color').value;
        const cornerRadius = parseInt(document.getElementById('border-radius').value) || 0;

        const layer = new BorderLayer({
            borderWidth: borderWidth,
            borderColor: borderColor,
            borderStyle: this.selectedBorderStyle ? this.selectedBorderStyle.style : 'solid',
            cornerRadius: cornerRadius
        });

        this.layers.push(layer);
        this.selectedLayer = layer;
        this.setTool('select');
        this.render();
        this.saveState();
        this.updateUI();
    }

    setTool(tool) {
        this.currentTool = tool;
        this.selectedLayer = null;

        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === tool);
        });

        document.getElementById('draw-settings').style.display = tool === 'draw' ? 'block' : 'none';
        document.getElementById('eraser-settings').style.display = tool === 'eraser' ? 'block' : 'none';
        document.getElementById('mosaic-settings').style.display = tool === 'mosaic' ? 'block' : 'none';
        document.getElementById('blur-settings').style.display = tool === 'blur' ? 'block' : 'none';

        this.updateToolCursor();
        this.updateUI();
    }

    updateToolCursor() {
        if (!this.canvas) return;

        switch (this.currentTool) {
            case 'draw':
            case 'mosaic':
            case 'blur':
                this.canvas.style.cursor = 'crosshair';
                break;
            case 'eraser':
                this.canvas.style.cursor = 'crosshair';
                break;
            case 'select':
            default:
                this.canvas.style.cursor = 'default';
                break;
        }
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
                this.layers = [];
                this.selectedLayer = null;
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

        const layer = new TextLayer({
            text: text,
            x: this.canvas.width / 2,
            y: this.canvas.height / 2
        });

        this.layers.push(layer);
        this.selectedLayer = layer;
        this.setTool('select');
        this.render();
        this.saveState();
        this.updateUI();
    }

    addStickerLayer(emoji, category) {
        if (!this.currentImage) {
            alert('请先上传图片');
            return;
        }

        const layer = new StickerLayer({
            emoji: emoji,
            category: category,
            size: 48,
            x: this.canvas.width / 2,
            y: this.canvas.height / 2
        });

        this.layers.push(layer);
        this.selectedLayer = layer;
        this.setTool('select');
        this.render();
        this.saveState();
        this.updateUI();
    }

    deleteLayer(id) {
        const index = this.layers.findIndex(l => l.id === id);
        if (index !== -1) {
            this.layers.splice(index, 1);
            if (this.selectedLayer && this.selectedLayer.id === id) {
                this.selectedLayer = null;
            }
            this.render();
            this.saveState();
            this.updateUI();
        }
    }

    duplicateLayer(id) {
        const layer = this.layers.find(l => l.id === id);
        if (layer) {
            const newLayer = layer.clone();
            this.layers.push(newLayer);
            this.selectedLayer = newLayer;
            this.render();
            this.saveState();
            this.updateUI();
        }
    }

    moveLayerUp(id) {
        const index = this.layers.findIndex(l => l.id === id);
        if (index !== -1 && index < this.layers.length - 1) {
            [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
            this.render();
            this.saveState();
            this.updateUI();
        }
    }

    moveLayerDown(id) {
        const index = this.layers.findIndex(l => l.id === id);
        if (index > 0) {
            [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
            this.render();
            this.saveState();
            this.updateUI();
        }
    }

    toggleLayerVisibility(id) {
        const layer = this.layers.find(l => l.id === id);
        if (layer) {
            layer.visible = !layer.visible;
            this.render();
            this.saveState();
            this.updateUI();
        }
    }

    selectLayer(layer) {
        this.selectedLayer = layer;
        this.render();
        this.updateUI();
        this.updateLayersList();
    }

    getCanvasCoords(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    handleCanvasMouseDown(e) {
        if (!this.currentImage) return;

        const { x, y } = this.getCanvasCoords(e);

        if (this.isCropping) {
            this.handleCropMouseDown(x, y);
            return;
        }

        switch (this.currentTool) {
            case 'select':
                this.handleSelectMouseDown(x, y);
                break;
            case 'draw':
                this.handleDrawMouseDown(x, y);
                break;
            case 'eraser':
                this.handleEraserMouseDown(x, y);
                break;
            case 'mosaic':
                this.handleMosaicMouseDown(x, y);
                break;
            case 'blur':
                this.handleBlurMouseDown(x, y);
                break;
        }
    }

    handleCanvasMouseMove(e) {
        if (!this.currentImage) return;

        const { x, y } = this.getCanvasCoords(e);

        if (this.isCropping) {
            this.handleCropMouseMove(x, y);
            return;
        }

        switch (this.currentTool) {
            case 'select':
                this.handleSelectMouseMove(x, y);
                break;
            case 'draw':
                this.handleDrawMouseMove(x, y);
                break;
            case 'eraser':
                this.handleEraserMouseMove(x, y);
                break;
            case 'mosaic':
                this.handleMosaicMouseMove(x, y);
                break;
            case 'blur':
                this.handleBlurMouseMove(x, y);
                break;
        }
    }

    handleCanvasMouseUp(e) {
        if (this.isCropping) {
            this.handleCropMouseUp();
            return;
        }

        switch (this.currentTool) {
            case 'select':
                this.handleSelectMouseUp();
                break;
            case 'draw':
                this.handleDrawMouseUp();
                break;
            case 'eraser':
                this.handleEraserMouseUp();
                break;
            case 'mosaic':
                this.handleMosaicMouseUp();
                break;
            case 'blur':
                this.handleBlurMouseUp();
                break;
        }
    }

    handleSelectMouseDown(x, y) {
        if (this.selectedLayer) {
            const handle = this.getResizeHandle(x, y, this.selectedLayer);
            if (handle) {
                this.resizeHandle = handle;
                this.isDragging = true;
                this.dragStartX = x;
                this.dragStartY = y;
                const bounds = this.getLayerBounds(this.selectedLayer);
                this.originalWidth = bounds.width;
                this.originalHeight = bounds.height;
                this.originalX = this.selectedLayer.x;
                this.originalY = this.selectedLayer.y;
                this.originalRotation = this.selectedLayer.rotation;
                this.originalScale = this.selectedLayer.scale;
                return;
            }

            if (this.isRotationHandle(x, y, this.selectedLayer)) {
                this.isRotating = true;
                this.isDragging = true;
                this.dragStartX = x;
                this.dragStartY = y;
                this.originalRotation = this.selectedLayer.rotation;
                return;
            }
        }

        for (let i = this.layers.length - 1; i >= 0; i--) {
            const layer = this.layers[i];
            if (!layer.visible) continue;

            if (this.isPointInLayer(x, y, layer)) {
                this.selectLayer(layer);
                this.isDragging = true;
                this.dragStartX = x;
                this.dragStartY = y;
                return;
            }
        }

        this.selectedLayer = null;
        this.render();
        this.updateUI();
    }

    handleSelectMouseMove(x, y) {
        if (this.isDragging && this.selectedLayer) {
            if (this.resizeHandle) {
                this.resizeLayer(x, y);
            } else if (this.isRotating) {
                this.rotateLayer(x, y);
            } else {
                const dx = x - this.dragStartX;
                const dy = y - this.dragStartY;

                this.selectedLayer.x += dx;
                this.selectedLayer.y += dy;

                this.dragStartX = x;
                this.dragStartY = y;
            }

            this.render();
        }
    }

    handleSelectMouseUp() {
        if (this.isDragging && this.selectedLayer) {
            this.isDragging = false;
            this.resizeHandle = null;
            this.isRotating = false;
            this.saveState();
        }
    }

    getResizeHandle(x, y, layer) {
        if (layer.type === 'draw' || layer.type === 'eraser' || layer.type === 'mosaic' || layer.type === 'blur' || layer.type === 'border') {
            return null;
        }

        const bounds = this.getLayerBounds(layer);
        const handleSize = 12;
        const tolerance = 5;

        const handles = [
            { name: 'nw', x: bounds.x, y: bounds.y },
            { name: 'n', x: bounds.x + bounds.width / 2, y: bounds.y },
            { name: 'ne', x: bounds.x + bounds.width, y: bounds.y },
            { name: 'w', x: bounds.x, y: bounds.y + bounds.height / 2 },
            { name: 'e', x: bounds.x + bounds.width, y: bounds.y + bounds.height / 2 },
            { name: 'sw', x: bounds.x, y: bounds.y + bounds.height },
            { name: 's', x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height },
            { name: 'se', x: bounds.x + bounds.width, y: bounds.y + bounds.height }
        ];

        for (const handle of handles) {
            if (Math.abs(x - handle.x) < handleSize + tolerance &&
                Math.abs(y - handle.y) < handleSize + tolerance) {
                return handle.name;
            }
        }

        return null;
    }

    isRotationHandle(x, y, layer) {
        if (layer.type === 'draw' || layer.type === 'eraser' || layer.type === 'mosaic' || layer.type === 'blur' || layer.type === 'border') {
            return false;
        }

        const bounds = this.getLayerBounds(layer);
        const centerX = bounds.x + bounds.width / 2;
        const handleY = bounds.y - 30;
        const handleSize = 20;

        return Math.abs(x - centerX) < handleSize && Math.abs(y - handleY) < handleSize;
    }

    resizeLayer(x, y) {
        const layer = this.selectedLayer;
        const bounds = this.getLayerBounds(layer);
        
        const dx = x - this.dragStartX;
        const dy = y - this.dragStartY;

        if (layer.type === 'sticker') {
            const aspectRatio = 1;
            let scaleFactor = 1;

            switch (this.resizeHandle) {
                case 'se':
                    scaleFactor = (this.originalWidth + dx) / this.originalWidth;
                    break;
                case 'sw':
                    scaleFactor = (this.originalWidth - dx) / this.originalWidth;
                    break;
                case 'ne':
                    scaleFactor = (this.originalWidth + dx) / this.originalWidth;
                    break;
                case 'nw':
                    scaleFactor = (this.originalWidth - dx) / this.originalWidth;
                    break;
                case 'n':
                    scaleFactor = (this.originalHeight - dy) / this.originalHeight;
                    break;
                case 's':
                    scaleFactor = (this.originalHeight + dy) / this.originalHeight;
                    break;
                case 'w':
                    scaleFactor = (this.originalWidth - dx) / this.originalWidth;
                    break;
                case 'e':
                    scaleFactor = (this.originalWidth + dx) / this.originalWidth;
                    break;
            }

            const newScale = Math.max(0.1, this.originalScale * scaleFactor);
            layer.scale = newScale;

        } else if (layer.type === 'text') {
            const centerX = this.originalX;
            const centerY = this.originalY;

            let newFontSize = layer.fontSize;
            let newX = this.originalX;
            let newY = this.originalY;

            const originalFontSize = layer.fontSize / this.originalScale;

            switch (this.resizeHandle) {
                case 'se':
                    newFontSize = originalFontSize * (1 + dx / this.originalWidth);
                    break;
                case 'sw':
                    newFontSize = originalFontSize * (1 - dx / this.originalWidth);
                    break;
                case 'ne':
                    newFontSize = originalFontSize * (1 + dx / this.originalWidth);
                    break;
                case 'nw':
                    newFontSize = originalFontSize * (1 - dx / this.originalWidth);
                    break;
                case 'n':
                    newFontSize = originalFontSize * (1 - dy / this.originalHeight);
                    break;
                case 's':
                    newFontSize = originalFontSize * (1 + dy / this.originalHeight);
                    break;
                case 'w':
                    newFontSize = originalFontSize * (1 - dx / this.originalWidth);
                    break;
                case 'e':
                    newFontSize = originalFontSize * (1 + dx / this.originalWidth);
                    break;
            }

            layer.fontSize = Math.max(8, newFontSize);
            layer.scale = 1;
        }
    }

    rotateLayer(x, y) {
        const layer = this.selectedLayer;
        const bounds = this.getLayerBounds(layer);
        const centerX = bounds.x + bounds.width / 2;
        const centerY = bounds.y + bounds.height / 2;

        const angle1 = Math.atan2(this.dragStartY - centerY, this.dragStartX - centerX);
        const angle2 = Math.atan2(y - centerY, x - centerX);
        const deltaAngle = (angle2 - angle1) * (180 / Math.PI);

        layer.rotation = this.originalRotation + deltaAngle;
    }

    handleDrawMouseDown(x, y) {
        let drawLayer = this.layers.find(l => l.type === 'draw' && l.visible);
        if (!drawLayer) {
            drawLayer = new DrawLayer({
                x: 0,
                y: 0
            });
            this.layers.push(drawLayer);
        }

        drawLayer.startPath(
            x, y,
            this.brushSettings.color,
            this.brushSettings.size,
            this.brushSettings.opacity,
            this.brushSettings.hardness
        );
        this.isDrawing = true;
        this.selectedLayer = drawLayer;
    }

    handleDrawMouseMove(x, y) {
        if (this.isDrawing) {
            const drawLayer = this.selectedLayer;
            if (drawLayer && drawLayer.type === 'draw') {
                drawLayer.continuePath(x, y);
                this.render();
            }
        }
    }

    handleDrawMouseUp() {
        if (this.isDrawing && this.selectedLayer && this.selectedLayer.type === 'draw') {
            const hadPoints = this.selectedLayer.endPath();
            this.isDrawing = false;
            if (hadPoints) {
                this.saveState();
            }
        }
    }

    handleEraserMouseDown(x, y) {
        let eraserLayer = this.layers.find(l => l.type === 'eraser' && l.visible);
        if (!eraserLayer) {
            eraserLayer = new EraserLayer({
                x: 0,
                y: 0
            });
            this.layers.push(eraserLayer);
        }

        eraserLayer.startPath(
            x, y,
            this.eraserSettings.size,
            this.eraserSettings.hardness
        );
        this.isDrawing = true;
        this.selectedLayer = eraserLayer;
    }

    handleEraserMouseMove(x, y) {
        if (this.isDrawing) {
            const eraserLayer = this.selectedLayer;
            if (eraserLayer && eraserLayer.type === 'eraser') {
                eraserLayer.continuePath(x, y);
                this.render();
            }
        }
    }

    handleEraserMouseUp() {
        if (this.isDrawing && this.selectedLayer && this.selectedLayer.type === 'eraser') {
            const hadPoints = this.selectedLayer.endPath();
            this.isDrawing = false;
            if (hadPoints) {
                this.saveState();
            }
        }
    }

    handleMosaicMouseDown(x, y) {
        let mosaicLayer = this.layers.find(l => l.type === 'mosaic' && l.visible);
        if (!mosaicLayer) {
            mosaicLayer = new MosaicLayer({
                mosaicSize: this.mosaicSettings.mosaicSize,
                brushSize: this.mosaicSettings.brushSize,
                x: 0,
                y: 0
            });
            this.layers.push(mosaicLayer);
        }

        mosaicLayer.addArea(x, y);
        mosaicLayer.isDrawing = true;
        this.isDrawing = true;
        this.selectedLayer = mosaicLayer;
        this.render();
    }

    handleMosaicMouseMove(x, y) {
        if (this.isDrawing && this.selectedLayer && this.selectedLayer.type === 'mosaic') {
            this.selectedLayer.addArea(x, y);
            this.render();
        }
    }

    handleMosaicMouseUp() {
        if (this.isDrawing && this.selectedLayer && this.selectedLayer.type === 'mosaic') {
            this.selectedLayer.isDrawing = false;
            this.isDrawing = false;
            this.saveState();
        }
    }

    handleBlurMouseDown(x, y) {
        let blurLayer = this.layers.find(l => l.type === 'blur' && l.visible);
        if (!blurLayer) {
            blurLayer = new BlurLayer({
                blurStrength: this.blurSettings.blurStrength,
                brushSize: this.blurSettings.brushSize,
                x: 0,
                y: 0
            });
            this.layers.push(blurLayer);
        }

        blurLayer.addArea(x, y);
        blurLayer.isDrawing = true;
        this.isDrawing = true;
        this.selectedLayer = blurLayer;
        this.render();
    }

    handleBlurMouseMove(x, y) {
        if (this.isDrawing && this.selectedLayer && this.selectedLayer.type === 'blur') {
            this.selectedLayer.addArea(x, y);
            this.render();
        }
    }

    handleBlurMouseUp() {
        if (this.isDrawing && this.selectedLayer && this.selectedLayer.type === 'blur') {
            this.selectedLayer.isDrawing = false;
            this.isDrawing = false;
            this.saveState();
        }
    }

    handleCropMouseDown(x, y) {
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
    }

    handleCropMouseMove(x, y) {
        if (this.isDragging) {
            if (this.cropSelection) {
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
            } else {
                this.cropSelection.width = x - this.dragStartX;
                this.cropSelection.height = y - this.dragStartY;
            }

            this.dragStartX = x;
            this.dragStartY = y;
            this.render();
        }
    }

    handleCropMouseUp() {
        if (this.isDragging) {
            this.isDragging = false;
            this.resizeHandle = null;

            if (this.cropSelection) {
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

    isPointInLayer(x, y, layer) {
        const bounds = this.getLayerBounds(layer);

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

    getLayerBounds(layer) {
        switch (layer.type) {
            case 'text':
                return this.getTextBounds(layer);
            case 'sticker':
                return layer.getBounds();
            case 'border':
                return { x: 0, y: 0, width: this.canvas.width, height: this.canvas.height };
            case 'draw':
            case 'eraser':
            case 'mosaic':
            case 'blur':
                return { x: 0, y: 0, width: this.canvas.width, height: this.canvas.height };
            default:
                return { x: layer.x - 50, y: layer.y - 50, width: 100, height: 100 };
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
        fontParts.push(`${layer.fontSize * layer.scale}px`);
        fontParts.push('Arial, sans-serif');
        return fontParts.join(' ');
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

            this.layers.forEach(layer => {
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

        this.layers.forEach(layer => {
            if (layer.visible) {
                this.drawLayer(layer);
            }
        });

        if (this.selectedLayer && !this.isCropping && this.currentTool === 'select') {
            this.drawSelectionHandles(this.selectedLayer);
        }

        if (this.isCropping && this.cropSelection) {
            this.drawCropOverlay();
        }
    }

    drawLayer(layer) {
        this.ctx.save();
        this.ctx.globalAlpha = layer.opacity;

        switch (layer.type) {
            case 'text':
                this.drawTextLayer(layer);
                break;
            case 'sticker':
                this.drawStickerLayer(layer);
                break;
            case 'draw':
                this.drawDrawLayer(layer);
                break;
            case 'eraser':
                this.drawEraserLayer(layer);
                break;
            case 'mosaic':
                this.drawMosaicLayer(layer);
                break;
            case 'blur':
                this.drawBlurLayer(layer);
                break;
            case 'border':
                this.drawBorderLayer(layer);
                break;
        }

        this.ctx.restore();
    }

    drawBorderLayer(layer) {
        const width = this.canvas.width;
        const height = this.canvas.height;
        const borderWidth = layer.borderWidth;
        const color = layer.borderColor;
        const style = layer.borderStyle;
        const radius = layer.cornerRadius;

        this.ctx.save();
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = borderWidth;

        switch (style) {
            case 'dashed':
                this.ctx.setLineDash([10, 5]);
                break;
            case 'dotted':
                this.ctx.setLineDash([2, 2]);
                break;
            case 'double':
                this.ctx.lineWidth = borderWidth * 0.6;
                this.ctx.strokeRect(borderWidth * 0.2, borderWidth * 0.2, width - borderWidth * 0.4, height - borderWidth * 0.4);
                this.ctx.strokeRect(borderWidth * 0.8, borderWidth * 0.8, width - borderWidth * 1.6, height - borderWidth * 1.6);
                this.ctx.restore();
                return;
            default:
                this.ctx.setLineDash([]);
                break;
        }

        if (radius > 0) {
            this.ctx.beginPath();
            const r = Math.min(radius, Math.min(width, height) / 2);
            this.ctx.moveTo(r + borderWidth/2, borderWidth/2);
            this.ctx.lineTo(width - r - borderWidth/2, borderWidth/2);
            this.ctx.quadraticCurveTo(width - borderWidth/2, borderWidth/2, width - borderWidth/2, r + borderWidth/2);
            this.ctx.lineTo(width - borderWidth/2, height - r - borderWidth/2);
            this.ctx.quadraticCurveTo(width - borderWidth/2, height - borderWidth/2, width - r - borderWidth/2, height - borderWidth/2);
            this.ctx.lineTo(r + borderWidth/2, height - borderWidth/2);
            this.ctx.quadraticCurveTo(borderWidth/2, height - borderWidth/2, borderWidth/2, height - r - borderWidth/2);
            this.ctx.lineTo(borderWidth/2, r + borderWidth/2);
            this.ctx.quadraticCurveTo(borderWidth/2, borderWidth/2, r + borderWidth/2, borderWidth/2);
            this.ctx.closePath();
            this.ctx.stroke();
        } else {
            this.ctx.strokeRect(borderWidth/2, borderWidth/2, width - borderWidth, height - borderWidth);
        }

        this.ctx.restore();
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

    drawStickerLayer(layer) {
        this.ctx.save();
        this.ctx.translate(layer.x, layer.y);
        this.ctx.rotate((layer.rotation * Math.PI) / 180);

        const size = layer.size * layer.scale;
        this.ctx.font = `${size}px Arial, sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(layer.emoji, 0, 0);

        this.ctx.restore();
    }

    drawDrawLayer(layer) {
        layer.paths.forEach(path => {
            if (path.points.length < 2) return;

            this.ctx.save();
            this.ctx.strokeStyle = path.color;
            this.ctx.lineWidth = path.size;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            this.ctx.globalAlpha = path.opacity;

            this.ctx.beginPath();
            this.ctx.moveTo(path.points[0].x, path.points[0].y);

            for (let i = 1; i < path.points.length; i++) {
                this.ctx.lineTo(path.points[i].x, path.points[i].y);
            }

            this.ctx.stroke();
            this.ctx.restore();
        });

        if (layer.currentPath && layer.currentPath.points.length > 0) {
            const path = layer.currentPath;
            this.ctx.save();
            this.ctx.strokeStyle = path.color;
            this.ctx.lineWidth = path.size;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            this.ctx.globalAlpha = path.opacity;

            this.ctx.beginPath();
            this.ctx.moveTo(path.points[0].x, path.points[0].y);

            for (let i = 1; i < path.points.length; i++) {
                this.ctx.lineTo(path.points[i].x, path.points[i].y);
            }

            this.ctx.stroke();
            this.ctx.restore();
        }
    }

    drawEraserLayer(layer) {
        layer.paths.forEach(path => {
            if (path.points.length < 2) return;

            this.ctx.save();
            this.ctx.globalCompositeOperation = 'destination-out';
            this.ctx.strokeStyle = 'rgba(0, 0, 0, 1)';
            this.ctx.lineWidth = path.size;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';

            this.ctx.beginPath();
            this.ctx.moveTo(path.points[0].x, path.points[0].y);

            for (let i = 1; i < path.points.length; i++) {
                this.ctx.lineTo(path.points[i].x, path.points[i].y);
            }

            this.ctx.stroke();
            this.ctx.restore();
        });
    }

    drawMosaicLayer(layer) {
        layer.areas.forEach(area => {
            this.drawMosaicArea(area);
        });
    }

    drawMosaicArea(area) {
        const mosaicSize = area.mosaicSize || 15;
        const radius = area.radius;
        const centerX = area.x;
        const centerY = area.y;

        const startX = Math.max(0, Math.floor((centerX - radius) / mosaicSize) * mosaicSize);
        const endX = Math.min(this.canvas.width, Math.ceil((centerX + radius) / mosaicSize) * mosaicSize);
        const startY = Math.max(0, Math.floor((centerY - radius) / mosaicSize) * mosaicSize);
        const endY = Math.min(this.canvas.height, Math.ceil((centerY + radius) / mosaicSize) * mosaicSize);

        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const data = imageData.data;

        for (let x = startX; x < endX; x += mosaicSize) {
            for (let y = startY; y < endY; y += mosaicSize) {
                const dx = x + mosaicSize / 2 - centerX;
                const dy = y + mosaicSize / 2 - centerY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist <= radius) {
                    let r = 0, g = 0, b = 0, count = 0;

                    for (let px = x; px < x + mosaicSize && px < this.canvas.width; px++) {
                        for (let py = y; py < y + mosaicSize && py < this.canvas.height; py++) {
                            const idx = (py * this.canvas.width + px) * 4;
                            r += data[idx];
                            g += data[idx + 1];
                            b += data[idx + 2];
                            count++;
                        }
                    }

                    if (count > 0) {
                        r = Math.round(r / count);
                        g = Math.round(g / count);
                        b = Math.round(b / count);

                        this.ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                        this.ctx.fillRect(x, y, mosaicSize, mosaicSize);
                    }
                }
            }
        }
    }

    drawBlurLayer(layer) {
        layer.areas.forEach(area => {
            this.drawBlurArea(area);
        });
    }

    drawBlurArea(area) {
        const blurStrength = area.blurStrength || 5;
        const radius = area.radius;
        const centerX = area.x;
        const centerY = area.y;

        const boxSize = blurStrength * 2 + 1;
        const halfBox = blurStrength;

        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const data = imageData.data;
        const tempData = new Uint8ClampedArray(data);

        const startX = Math.max(0, Math.floor(centerX - radius - halfBox));
        const endX = Math.min(this.canvas.width, Math.ceil(centerX + radius + halfBox));
        const startY = Math.max(0, Math.floor(centerY - radius - halfBox));
        const endY = Math.min(this.canvas.height, Math.ceil(centerY + radius + halfBox));

        for (let x = startX; x < endX; x++) {
            for (let y = startY; y < endY; y++) {
                const dx = x - centerX;
                const dy = y - centerY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist <= radius) {
                    let r = 0, g = 0, b = 0, count = 0;

                    for (let bx = x - halfBox; bx <= x + halfBox; bx++) {
                        for (let by = y - halfBox; by <= y + halfBox; by++) {
                            if (bx >= 0 && bx < this.canvas.width && by >= 0 && by < this.canvas.height) {
                                const idx = (by * this.canvas.width + bx) * 4;
                                r += tempData[idx];
                                g += tempData[idx + 1];
                                b += tempData[idx + 2];
                                count++;
                            }
                        }
                    }

                    if (count > 0) {
                        const idx = (y * this.canvas.width + x) * 4;
                        data[idx] = Math.round(r / count);
                        data[idx + 1] = Math.round(g / count);
                        data[idx + 2] = Math.round(b / count);
                    }
                }
            }
        }

        this.ctx.putImageData(imageData, 0, 0);
    }

    drawSelectionHandles(layer) {
        if (layer.type === 'draw' || layer.type === 'eraser' || layer.type === 'mosaic' || layer.type === 'blur' || layer.type === 'border') {
            return;
        }

        const bounds = this.getLayerBounds(layer);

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
            { x: bounds.x + bounds.width / 2, y: bounds.y },
            { x: bounds.x + bounds.width, y: bounds.y },
            { x: bounds.x, y: bounds.y + bounds.height / 2 },
            { x: bounds.x + bounds.width, y: bounds.y + bounds.height / 2 },
            { x: bounds.x, y: bounds.y + bounds.height },
            { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height },
            { x: bounds.x + bounds.width, y: bounds.y + bounds.height }
        ];

        handles.forEach(h => {
            this.ctx.fillRect(h.x - handleSize/2, h.y - handleSize/2, handleSize, handleSize);
            this.ctx.strokeRect(h.x - handleSize/2, h.y - handleSize/2, handleSize, handleSize);
        });

        const centerX = bounds.x + bounds.width / 2;
        const topCenterY = bounds.y;
        const rotateHandleY = topCenterY - 30;
        const rotateHandleSize = 16;

        this.ctx.strokeStyle = '#6366f1';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(centerX, topCenterY);
        this.ctx.lineTo(centerX, rotateHandleY + rotateHandleSize/2);
        this.ctx.stroke();

        this.ctx.fillStyle = '#6366f1';
        this.ctx.beginPath();
        this.ctx.arc(centerX, rotateHandleY, rotateHandleSize/2, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.strokeStyle = 'white';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.fillStyle = 'white';
        this.ctx.font = '10px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('↻', centerX, rotateHandleY);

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
            layers: this.serializeLayers(),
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

    serializeLayers() {
        return this.layers.map(layer => {
            return {
                ...layer,
                __type: layer.type
            };
        });
    }

    deserializeLayers(layerData) {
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
                case 'eraser':
                    layer = new EraserLayer(data);
                    layer.paths = data.paths || [];
                    break;
                case 'mosaic':
                    layer = new MosaicLayer(data);
                    layer.areas = data.areas || [];
                    break;
                case 'blur':
                    layer = new BlurLayer(data);
                    layer.areas = data.areas || [];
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
        this.layers = this.deserializeLayers(state.layers);
        this.selectedLayer = null;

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
                this.updateLayersList();
            };
            currentImg.src = state.currentImageDataURL;
        } else {
            this.render();
            this.updateUI();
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
            this.layers = [];
            this.selectedLayer = null;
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

        this.layers.forEach(layer => {
            if (layer.visible) {
                tempCtx.save();
                tempCtx.globalAlpha = layer.opacity;

                switch (layer.type) {
                    case 'text':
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
                        break;

                    case 'sticker':
                        tempCtx.translate(layer.x, layer.y);
                        tempCtx.rotate((layer.rotation * Math.PI) / 180);
                        const size = layer.size * layer.scale;
                        tempCtx.font = `${size}px Arial, sans-serif`;
                        tempCtx.textAlign = 'center';
                        tempCtx.textBaseline = 'middle';
                        tempCtx.fillText(layer.emoji, 0, 0);
                        break;

                    case 'draw':
                        layer.paths.forEach(path => {
                            if (path.points.length < 2) return;

                            tempCtx.strokeStyle = path.color;
                            tempCtx.lineWidth = path.size;
                            tempCtx.lineCap = 'round';
                            tempCtx.lineJoin = 'round';
                            tempCtx.globalAlpha = path.opacity;

                            tempCtx.beginPath();
                            tempCtx.moveTo(path.points[0].x, path.points[0].y);

                            for (let i = 1; i < path.points.length; i++) {
                                tempCtx.lineTo(path.points[i].x, path.points[i].y);
                            }

                            tempCtx.stroke();
                        });
                        break;

                    case 'eraser':
                        tempCtx.globalCompositeOperation = 'destination-out';
                        layer.paths.forEach(path => {
                            if (path.points.length < 2) return;

                            tempCtx.strokeStyle = 'rgba(0, 0, 0, 1)';
                            tempCtx.lineWidth = path.size;
                            tempCtx.lineCap = 'round';
                            tempCtx.lineJoin = 'round';

                            tempCtx.beginPath();
                            tempCtx.moveTo(path.points[0].x, path.points[0].y);

                            for (let i = 1; i < path.points.length; i++) {
                                tempCtx.lineTo(path.points[i].x, path.points[i].y);
                            }

                            tempCtx.stroke();
                        });
                        break;
                }

                tempCtx.restore();
            }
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
        const hasSelection = this.selectedLayer !== null;
        const isSelectTool = this.currentTool === 'select';

        document.getElementById('delete-selected').disabled = !hasSelection || !isSelectTool;
        document.getElementById('copy-selected').disabled = !hasSelection || !isSelectTool;
        document.getElementById('start-crop').disabled = !hasImage;

        document.getElementById('brightness').disabled = !hasImage;
        document.getElementById('contrast').disabled = !hasImage;
        document.getElementById('rotate-left').disabled = !hasImage;
        document.getElementById('rotate-right').disabled = !hasImage;
        document.getElementById('flip-h').disabled = !hasImage;
        document.getElementById('flip-v').disabled = !hasImage;

        document.getElementById('add-text-btn').disabled = !hasImage;
        document.getElementById('new-text-input').disabled = !hasImage;

        document.getElementById('layer-up').disabled = !hasSelection || !isSelectTool;
        document.getElementById('layer-down').disabled = !hasSelection || !isSelectTool;
        document.getElementById('layer-toggle-visibility').disabled = !hasSelection || !isSelectTool;
        document.getElementById('layer-duplicate').disabled = !hasSelection || !isSelectTool;

        document.getElementById('export-btn').disabled = !hasImage;

        this.updatePropertiesPanel();
        this.updateLayersList();
        this.updateHistoryButtons();
    }

    updatePropertiesPanel() {
        document.getElementById('text-properties').style.display = 'none';
        document.getElementById('sticker-properties').style.display = 'none';
        document.getElementById('draw-properties').style.display = 'none';
        document.getElementById('border-properties').style.display = 'none';

        if (!this.selectedLayer || this.currentTool !== 'select') {
            return;
        }

        switch (this.selectedLayer.type) {
            case 'text':
                document.getElementById('text-properties').style.display = 'block';
                this.updateTextPropertiesPanel();
                break;
            case 'sticker':
                document.getElementById('sticker-properties').style.display = 'block';
                this.updateStickerPropertiesPanel();
                break;
            case 'draw':
            case 'eraser':
            case 'mosaic':
            case 'blur':
                document.getElementById('draw-properties').style.display = 'block';
                this.updateDrawPropertiesPanel();
                break;
            case 'border':
                document.getElementById('border-properties').style.display = 'block';
                this.updateBorderPropertiesPanel();
                break;
        }
    }

    updateBorderPropertiesPanel() {
        if (!this.selectedLayer || this.selectedLayer.type !== 'border') return;

        const layer = this.selectedLayer;
        document.getElementById('border-prop-width').value = layer.borderWidth;
        document.getElementById('border-prop-color').value = layer.borderColor;
        document.getElementById('border-prop-color-hex').value = layer.borderColor;
        document.getElementById('border-prop-radius').value = layer.cornerRadius;
        document.getElementById('border-prop-radius-value').textContent = layer.cornerRadius + 'px';
        document.getElementById('border-prop-opacity').value = Math.round(layer.opacity * 100);
        document.getElementById('border-prop-opacity-value').textContent = Math.round(layer.opacity * 100) + '%';
    }

    updateTextPropertiesPanel() {
        if (!this.selectedLayer || this.selectedLayer.type !== 'text') return;

        const layer = this.selectedLayer;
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
        document.getElementById('text-opacity').value = Math.round(layer.opacity * 100);
        document.getElementById('text-opacity-value').textContent = Math.round(layer.opacity * 100) + '%';

        document.getElementById('toggle-bold').classList.toggle('active', layer.bold);
        document.getElementById('toggle-italic').classList.toggle('active', layer.italic);
        this.updateAlignButtons(layer.align);
    }

    updateStickerPropertiesPanel() {
        if (!this.selectedLayer || this.selectedLayer.type !== 'sticker') return;

        const layer = this.selectedLayer;
        document.getElementById('sticker-opacity').value = Math.round(layer.opacity * 100);
        document.getElementById('sticker-opacity-value').textContent = Math.round(layer.opacity * 100) + '%';
        document.getElementById('sticker-rotation').value = layer.rotation;
        document.getElementById('sticker-scale').value = Math.round(layer.scale * 100);
    }

    updateDrawPropertiesPanel() {
        if (!this.selectedLayer) return;

        const layer = this.selectedLayer;
        document.getElementById('draw-opacity').value = Math.round(layer.opacity * 100);
        document.getElementById('draw-opacity-value').textContent = Math.round(layer.opacity * 100) + '%';
    }

    updateLayersList() {
        const layersList = document.getElementById('layers-list');

        if (this.layers.length === 0 && !this.currentImage) {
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

        for (let i = this.layers.length - 1; i >= 0; i--) {
            const layer = this.layers[i];
            const isSelected = this.selectedLayer && this.selectedLayer.id === layer.id;
            const isHidden = !layer.visible;

            let displayName = this.getLayerDisplayName(layer);

            html += `
                <div class="layer-item ${isSelected ? 'selected' : ''} ${isHidden ? 'hidden' : ''}" data-layer-id="${layer.id}">
                    <div class="layer-info">
                        <span class="layer-icon">${this.getLayerIcon(layer)}</span>
                        <span class="layer-name">${displayName}</span>
                    </div>
                    <div class="layer-actions">
                        <button class="layer-action-btn ${isHidden ? 'hidden-layer' : ''}" data-action="toggle-visibility" data-layer-id="${layer.id}" title="显示/隐藏">${isHidden ? '🙈' : '👁️'}</button>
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
                    const layer = this.layers.find(l => l.id === layerId);
                    if (layer) {
                        this.setTool('select');
                        this.selectLayer(layer);
                    }
                }
            });
        });

        layersList.querySelectorAll('.layer-action-btn[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const layerId = btn.dataset.layerId;
                this.deleteLayer(layerId);
            });
        });

        layersList.querySelectorAll('.layer-action-btn[data-action="toggle-visibility"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const layerId = btn.dataset.layerId;
                this.toggleLayerVisibility(layerId);
            });
        });
    }

    getLayerDisplayName(layer) {
        switch (layer.type) {
            case 'text':
                const textName = layer.text.substring(0, 20) + (layer.text.length > 20 ? '...' : '');
                return textName || '文字';
            case 'sticker':
                return layer.emoji;
            case 'draw':
                return '涂鸦';
            case 'eraser':
                return '橡皮擦';
            case 'mosaic':
                return '马赛克';
            case 'blur':
                return '模糊';
            case 'border':
                return '边框';
            default:
                return '图层';
        }
    }

    getLayerIcon(layer) {
        switch (layer.type) {
            case 'text':
                return '📝';
            case 'sticker':
                return '🎭';
            case 'draw':
                return '✏️';
            case 'eraser':
                return '🧹';
            case 'mosaic':
                return '🔲';
            case 'blur':
                return '💨';
            case 'border':
                return '📐';
            default:
                return '📄';
        }
    }

    isValidHexColor(hex) {
        return /^#([0-9A-Fa-f]{3}){1,2}$/.test(hex);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.memeApp = new MemeMakerApp();
});