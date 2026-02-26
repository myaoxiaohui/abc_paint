// ============================================
// 简笔画学习应用 - 主逻辑文件
// ============================================

// 全局状态
const AppState = {
    isDrawing: false,
    isErasing: false,
    currentMode: 'idle', // 'idle', 'draw', 'erase'
    fingerCount: 0,
    lastFingerCount: 0,
    canvas: null,
    ctx: null,
    lastX: 0,
    lastY: 0,
    currentExample: 0,
    openCvReady: false,
    handDetected: false,
    gestureHistory: [], // 用于防抖
    brushSize: 8,
    eraserSize: 40
};

// 简笔画示例数据（使用 SVG 格式内嵌）
const Examples = [
    { name: 'A', label: 'A', svg: createLetterSVG('A') },
    { name: 'B', label: 'B', svg: createLetterSVG('B') },
    { name: 'C', label: 'C', svg: createLetterSVG('C') },
    { name: '1', label: '1', svg: createNumberSVG('1') },
    { name: '2', label: '2', svg: createNumberSVG('2') },
    { name: '3', label: '3', svg: createNumberSVG('3') },
    { name: 'Circle', label: '○', svg: createShapeSVG('circle') },
    { name: 'Square', label: '□', svg: createShapeSVG('square') },
    { name: 'Triangle', label: '△', svg: createShapeSVG('triangle') },
    { name: 'Star', label: '☆', svg: createShapeSVG('star') }
];

// 创建字母 SVG
function createLetterSVG(letter) {
    const svgs = {
        'A': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path d="M100 30 L160 170 M100 30 L40 170 M70 110 L130 110" 
                      stroke="#5a67d8" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>`,
        'B': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path d="M60 30 L60 170 M60 30 L120 30 Q150 30 150 60 Q150 90 120 90 L60 90 M60 90 L120 90 Q160 90 160 130 Q160 170 120 170 L60 170" 
                      stroke="#5a67d8" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>`,
        'C': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path d="M150 50 Q80 30 50 100 Q80 170 150 150" 
                      stroke="#5a67d8" stroke-width="8" fill="none" stroke-linecap="round"/>
              </svg>`
    };
    return svgs[letter] || svgs['A'];
}

// 创建数字 SVG
function createNumberSVG(num) {
    const svgs = {
        '1': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path d="M100 30 L100 170 M70 60 L100 30" 
                      stroke="#5a67d8" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>`,
        '2': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path d="M60 50 Q140 30 140 80 Q140 110 60 170 L150 170" 
                      stroke="#5a67d8" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>`,
        '3': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 50 Q120 30 120 60 Q120 85 70 95 M70 95 Q140 100 140 135 Q140 170 60 160" 
                      stroke="#5a67d8" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>`
    };
    return svgs[num] || svgs['1'];
}

// 创建形状 SVG
function createShapeSVG(shape) {
    const svgs = {
        'circle': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                     <circle cx="100" cy="100" r="70" stroke="#5a67d8" stroke-width="8" fill="none"/>
                   </svg>`,
        'square': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                     <rect x="40" y="40" width="120" height="120" stroke="#5a67d8" stroke-width="8" fill="none" rx="10"/>
                   </svg>`,
        'triangle': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                       <path d="M100 30 L170 160 L30 160 Z" stroke="#5a67d8" stroke-width="8" fill="none" stroke-linejoin="round"/>
                     </svg>`,
        'star': `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                   <path d="M100 25 L120 80 L180 80 L132 115 L150 170 L100 135 L50 170 L68 115 L20 80 L80 80 Z" 
                         stroke="#5a67d8" stroke-width="6" fill="none" stroke-linejoin="round"/>
                 </svg>`
    };
    return svgs[shape] || svgs['circle'];
}

// ============================================
// 初始化
// ============================================

window.onload = function() {
    initCanvas();
    initExamples();
    setupCamera();
};

// OpenCV.js 加载完成回调
function onOpenCvReady() {
    console.log('✅ OpenCV.js 已就绪');
    AppState.openCvReady = true;
    checkAllReady();
}

// 检查所有资源是否就绪
function checkAllReady() {
    const loading = document.getElementById('loading');
    if (AppState.openCvReady && AppState.cameraReady) {
        loading.classList.add('hidden');
        showGestureHint('伸出 2 只手指开始绘画 ✌️');
    }
}

// 初始化 Canvas
function initCanvas() {
    const container = document.getElementById('canvas-container');
    AppState.canvas = document.getElementById('drawing-canvas');
    AppState.ctx = AppState.canvas.getContext('2d');
    
    // 设置画布大小
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // 初始化画布为白色背景
    clearCanvas();
}

function resizeCanvas() {
    const container = document.getElementById('canvas-container');
    const rect = container.getBoundingClientRect();
    
    // 保存当前内容
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = AppState.canvas.width;
    tempCanvas.height = AppState.canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    if (AppState.canvas.width > 0) {
        tempCtx.drawImage(AppState.canvas, 0, 0);
    }
    
    // 调整大小
    AppState.canvas.width = rect.width;
    AppState.canvas.height = rect.height;
    
    // 恢复内容（如果有）
    if (tempCanvas.width > 0) {
        AppState.ctx.drawImage(tempCanvas, 0, 0, AppState.canvas.width, AppState.canvas.height);
    } else {
        clearCanvas();
    }
}

// 清空画布
function clearCanvas() {
    AppState.ctx.fillStyle = '#ffffff';
    AppState.ctx.fillRect(0, 0, AppState.canvas.width, AppState.canvas.height);
}

// 初始化示例图片
function initExamples() {
    const selector = document.getElementById('image-selector');
    
    Examples.forEach((example, index) => {
        const thumb = document.createElement('div');
        thumb.className = 'thumb-item' + (index === 0 ? ' active' : '');
        thumb.innerHTML = example.label;
        thumb.onclick = () => selectExample(index);
        selector.appendChild(thumb);
    });
    
    selectExample(0);
}

// 选择示例
function selectExample(index) {
    AppState.currentExample = index;
    const example = Examples[index];
    
    // 更新缩略图激活状态
    document.querySelectorAll('.thumb-item').forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
    });
    
    // 更新主显示
    const img = document.getElementById('example-image');
    const label = document.getElementById('example-label');
    
    // 将 SVG 转换为 Data URL
    const svgBlob = new Blob([example.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    img.src = url;
    label.textContent = example.label;
    
    img.classList.add('active');
    setTimeout(() => img.classList.remove('active'), 300);
    
    // 清空画布
    clearCanvas();
}

// ============================================
// MediaPipe Hands 集成
// ============================================

async function setupCamera() {
    const videoElement = document.getElementById('webcam-preview');
    
    try {
        const hands = new Hands({locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }});
        
        hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.6,
            minTrackingConfidence: 0.6
        });
        
        hands.onResults(onHandResults);
        
        const camera = new Camera(videoElement, {
            onFrame: async () => {
                await hands.send({image: videoElement});
            },
            width: 320,
            height: 240
        });
        
        await camera.start();
        
        AppState.cameraReady = true;
        updateStatus('camera', true, '摄像头已连接');
        checkAllReady();
        
    } catch (error) {
        console.error('摄像头初始化失败:', error);
        updateStatus('camera', false, '摄像头未连接');
        document.querySelector('#loading p').textContent = '摄像头初始化失败，请刷新页面重试';
    }
}

function onHandResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        if (!AppState.handDetected) {
            AppState.handDetected = true;
            updateStatus('hand', true, '检测到手势');
        }
        
        processGesture(landmarks);
    } else {
        if (AppState.handDetected) {
            AppState.handDetected = false;
            AppState.currentMode = 'idle';
            AppState.isDrawing = false;
            AppState.isErasing = false;
            updateStatus('hand', false, '未检测到手');
            updateStatus('mode', false, '等待手势');
            hideCursor();
        }
    }
}

// ============================================
// 手势识别与处理
// ============================================

function countExtendedFingers(landmarks) {
    let count = 0;
    
    // 手指关节索引
    // 指尖: 4(拇指), 8(食指), 12(中指), 16(无名指), 20(小指)
    // PIP关节: 2, 6, 10, 14, 18
    // MCP关节: 1, 5, 9, 13, 17
    
    const fingerTips = [4, 8, 12, 16, 20];
    const fingerPips = [2, 6, 10, 14, 18];
    const fingerMcps = [1, 5, 9, 13, 17];
    
    // 检查大拇指（比较x距离，考虑左右手）
    const thumbTip = landmarks[4];
    const thumbMcp = landmarks[1];
    const pinkyMcp = landmarks[17];
    
    // 判断手朝向
    const isRightHand = thumbMcp.x < pinkyMcp.x;
    
    // 大拇指伸直检测
    const thumbExtended = isRightHand 
        ? thumbTip.x < thumbMcp.x - 0.02
        : thumbTip.x > thumbMcp.x + 0.02;
    
    if (thumbExtended) count++;
    
    // 检查其他四指（比较指尖和PIP关节的y坐标）
    // y坐标越小越靠上，所以 tipY < pipY 表示手指伸直
    for (let i = 1; i < 5; i++) {
        const tipY = landmarks[fingerTips[i]].y;
        const pipY = landmarks[fingerPips[i]].y;
        const mcpY = landmarks[fingerMcps[i]].y;
        
        // 手指伸直：指尖在PIP关节上方
        if (tipY < pipY - 0.05) {
            count++;
        }
    }
    
    return count;
}

function processGesture(landmarks) {
    // 计算伸出的手指数量
    const fingerCount = countExtendedFingers(landmarks);
    AppState.fingerCount = fingerCount;
    
    // 防抖处理：记录历史
    AppState.gestureHistory.push(fingerCount);
    if (AppState.gestureHistory.length > 5) {
        AppState.gestureHistory.shift();
    }
    
    // 取众数作为稳定值
    const stableCount = getMode(AppState.gestureHistory);
    
    // 获取食指指尖位置（用于绘画）
    const indexTip = landmarks[8];
    const screenX = (1 - indexTip.x) * window.innerWidth; // 镜像
    const screenY = indexTip.y * window.innerHeight;
    
    // 更新光标位置
    updateCursor(screenX, screenY, stableCount);
    
    // 模式切换
    if (stableCount === 2) {
        // 绘画模式
        if (AppState.currentMode !== 'draw') {
            AppState.currentMode = 'draw';
            AppState.isDrawing = true;
            AppState.isErasing = false;
            updateStatus('mode', true, '绘画模式 ✌️');
            showGestureHint('绘画中... 移动手指来画画');
        }
        
        // 绘画
        if (AppState.isDrawing) {
            draw(screenX, screenY);
        }
        
    } else if (stableCount === 5) {
        // 橡皮擦模式
        if (AppState.currentMode !== 'erase') {
            AppState.currentMode = 'erase';
            AppState.isDrawing = false;
            AppState.isErasing = true;
            updateStatus('mode', true, '橡皮擦模式 🖐️');
            showGestureHint('橡皮擦模式！移动手来擦除');
        }
        
        // 擦除
        if (AppState.isErasing) {
            erase(screenX, screenY);
        }
        
    } else {
        // 其他情况 - 停止绘画
        if (AppState.currentMode !== 'idle') {
            AppState.currentMode = 'idle';
            AppState.isDrawing = false;
            AppState.isErasing = false;
            updateStatus('mode', false, '等待手势');
            showGestureHint('伸出 2 只手指开始绘画 ✌️');
        }
        AppState.lastX = 0;
        AppState.lastY = 0;
    }
    
    AppState.lastFingerCount = stableCount;
}

// 获取数组众数
function getMode(arr) {
    const counts = {};
    let maxCount = 0;
    let mode = arr[0];
    
    for (const num of arr) {
        counts[num] = (counts[num] || 0) + 1;
        if (counts[num] > maxCount) {
            maxCount = counts[num];
            mode = num;
        }
    }
    
    return mode;
}

// ============================================
// 绘画功能
// ============================================

function draw(screenX, screenY) {
    const rect = AppState.canvas.getBoundingClientRect();
    const x = screenX - rect.left;
    const y = screenY - rect.top;
    
    // 检查是否在画布内
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
        AppState.lastX = 0;
        AppState.lastY = 0;
        return;
    }
    
    AppState.ctx.lineWidth = AppState.brushSize;
    AppState.ctx.lineCap = 'round';
    AppState.ctx.lineJoin = 'round';
    AppState.ctx.strokeStyle = '#5a67d8';
    
    if (AppState.lastX === 0 && AppState.lastY === 0) {
        // 第一次落笔
        AppState.ctx.beginPath();
        AppState.ctx.moveTo(x, y);
        AppState.ctx.lineTo(x, y);
        AppState.ctx.stroke();
    } else {
        // 连续绘画，使用贝塞尔曲线平滑
        const midX = (AppState.lastX + x) / 2;
        const midY = (AppState.lastY + y) / 2;
        
        AppState.ctx.beginPath();
        AppState.ctx.moveTo(AppState.lastX, AppState.lastY);
        AppState.ctx.quadraticCurveTo(AppState.lastX, AppState.lastY, midX, midY);
        AppState.ctx.stroke();
        
        AppState.ctx.beginPath();
        AppState.ctx.moveTo(midX, midY);
        AppState.ctx.lineTo(x, y);
        AppState.ctx.stroke();
    }
    
    AppState.lastX = x;
    AppState.lastY = y;
    
    // 添加轨迹特效
    if (Math.random() > 0.7) {
        spawnTrail(screenX, screenY, '#5a67d8');
    }
}

function erase(screenX, screenY) {
    const rect = AppState.canvas.getBoundingClientRect();
    const x = screenX - rect.left;
    const y = screenY - rect.top;
    
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
        return;
    }
    
    // 橡皮擦效果：用白色圆形覆盖
    AppState.ctx.globalCompositeOperation = 'source-over';
    AppState.ctx.beginPath();
    AppState.ctx.arc(x, y, AppState.eraserSize / 2, 0, Math.PI * 2);
    AppState.ctx.fillStyle = '#ffffff';
    AppState.ctx.fill();
    
    // 添加擦除特效
    if (Math.random() > 0.8) {
        spawnTrail(screenX, screenY, '#e53e3e');
    }
}

// ============================================
// UI 更新
// ============================================

function updateCursor(x, y, fingerCount) {
    const cursor = document.getElementById('hand-cursor');
    cursor.style.display = 'block';
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
    
    // 根据模式更新光标样式
    cursor.classList.remove('drawing', 'erasing');
    
    if (fingerCount === 2) {
        cursor.classList.add('drawing');
    } else if (fingerCount === 5) {
        cursor.classList.add('erasing');
    }
}

function hideCursor() {
    const cursor = document.getElementById('hand-cursor');
    cursor.style.display = 'none';
}

function updateStatus(type, active, text) {
    const statusEl = document.getElementById(`status-${type}`);
    if (statusEl) {
        statusEl.classList.toggle('active', active);
        const textSpan = statusEl.querySelector('span:last-child');
        if (textSpan) {
            textSpan.textContent = text;
        }
    }
}

function showGestureHint(text) {
    const hint = document.getElementById('gesture-hint');
    hint.textContent = text;
    hint.classList.add('show');
    
    // 3秒后自动隐藏
    setTimeout(() => {
        hint.classList.remove('show');
    }, 3000);
}

function spawnTrail(x, y, color) {
    const trail = document.createElement('div');
    trail.className = 'cursor-trail';
    trail.style.left = x + 'px';
    trail.style.top = y + 'px';
    trail.style.background = color;
    document.body.appendChild(trail);
    
    setTimeout(() => trail.remove(), 400);
}

// ============================================
// OpenCV 图像比对
// ============================================

async function checkDrawing() {
    if (!AppState.openCvReady) {
        alert('OpenCV 仍在加载中，请稍后再试');
        return;
    }
    
    // 显示加载状态
    const btn = document.querySelector('.btn-success');
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ 分析中...';
    btn.disabled = true;
    
    try {
        const score = await compareImages();
        showResult(score);
    } catch (error) {
        console.error('比对失败:', error);
        alert('图像分析失败，请重试');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

async function compareImages() {
    // 创建临时画布处理示例图像
    const exampleCanvas = document.createElement('canvas');
    exampleCanvas.width = 200;
    exampleCanvas.height = 200;
    const exampleCtx = exampleCanvas.getContext('2d');
    
    // 绘制示例 SVG
    const example = Examples[AppState.currentExample];
    const img = new Image();
    const svgBlob = new Blob([example.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    
    await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
    });
    
    exampleCtx.drawImage(img, 0, 0, 200, 200);
    URL.revokeObjectURL(url);
    
    // 获取用户绘画
    const userCanvas = AppState.canvas;
    
    // 使用 OpenCV 处理
    return await performOpenCVComparison(exampleCanvas, userCanvas);
}

async function performOpenCVComparison(exampleCanvas, userCanvas) {
    return new Promise((resolve) => {
        setTimeout(() => {
            try {
                // 创建 OpenCV Mat
                const exampleMat = cv.imread(exampleCanvas);
                const userMat = cv.imread(userCanvas);
                
                // 调整用户图像大小以匹配示例
                const resizedUser = new cv.Mat();
                cv.resize(userMat, resizedUser, new cv.Size(200, 200));
                
                // 转换为灰度
                const exampleGray = new cv.Mat();
                const userGray = new cv.Mat();
                cv.cvtColor(exampleMat, exampleGray, cv.COLOR_RGBA2GRAY);
                cv.cvtColor(resizedUser, userGray, cv.COLOR_RGBA2GRAY);
                
                // 二值化
                const exampleBinary = new cv.Mat();
                const userBinary = new cv.Mat();
                cv.threshold(exampleGray, exampleBinary, 127, 255, cv.THRESH_BINARY_INV);
                cv.threshold(userGray, userBinary, 200, 255, cv.THRESH_BINARY_INV);
                
                // 形态学操作，去除噪点
                const kernel = cv.Mat.ones(3, 3, cv.CV_8U);
                const userClean = new cv.Mat();
                cv.morphologyEx(userBinary, userClean, cv.MORPH_OPEN, kernel);
                
                // 计算轮廓匹配度
                const exampleContours = new cv.MatVector();
                const userContours = new cv.MatVector();
                const exampleHierarchy = new cv.Mat();
                const userHierarchy = new cv.Mat();
                
                cv.findContours(exampleBinary, exampleContours, exampleHierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
                cv.findContours(userClean, userContours, userHierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
                
                let similarity = 0;
                
                if (exampleContours.size() > 0 && userContours.size() > 0) {
                    // 使用 Hu 矩比较形状
                    const exampleMoments = cv.moments(exampleContours.get(0));
                    const userMoments = cv.moments(userContours.get(0));
                    
                    const exampleHu = cv.Mat.zeros(1, 7, cv.CV_64F);
                    const userHu = cv.Mat.zeros(1, 7, cv.CV_64F);
                    
                    cv.HuMoments(exampleMoments, exampleHu);
                    cv.HuMoments(userMoments, userHu);
                    
                    // 计算 Hu 矩距离
                    let huDistance = 0;
                    for (let i = 0; i < 7; i++) {
                        const diff = exampleHu.doubleAt(0, i) - userHu.doubleAt(0, i);
                        huDistance += diff * diff;
                    }
                    huDistance = Math.sqrt(huDistance);
                    
                    // 转换为相似度分数 (0-100)
                    // Hu 矩距离越小越相似
                    similarity = Math.max(0, Math.min(100, 100 - huDistance * 1000));
                    
                    // 如果没有绘画，分数应该很低
                    const userArea = cv.contourArea(userContours.get(0));
                    if (userArea < 100) {
                        similarity = Math.min(similarity, 10);
                    }
                    
                    // 清理
                    exampleHu.delete();
                    userHu.delete();
                } else if (userContours.size() > 0) {
                    // 用户画了但示例没有（这种情况不应该发生）
                    similarity = 30;
                } else {
                    // 用户什么都没画
                    similarity = 0;
                }
                
                // 额外：计算像素级重叠度
                const intersection = new cv.Mat();
                cv.bitwise_and(exampleBinary, userClean, intersection);
                
                const exampleArea = cv.countNonZero(exampleBinary);
                const intersectionArea = cv.countNonZero(intersection);
                
                let overlapScore = 0;
                if (exampleArea > 0) {
                    overlapScore = (intersectionArea / exampleArea) * 100;
                }
                
                // 综合分数（Hu 矩形状匹配 + 像素重叠）
                const finalScore = similarity * 0.6 + overlapScore * 0.4;
                
                // 清理内存
                exampleMat.delete();
                userMat.delete();
                resizedUser.delete();
                exampleGray.delete();
                userGray.delete();
                exampleBinary.delete();
                userBinary.delete();
                userClean.delete();
                kernel.delete();
                exampleContours.delete();
                userContours.delete();
                exampleHierarchy.delete();
                userHierarchy.delete();
                intersection.delete();
                
                resolve(Math.round(finalScore));
                
            } catch (error) {
                console.error('OpenCV 处理错误:', error);
                // 降级到简单比对
                resolve(simplePixelComparison(exampleCanvas, userCanvas));
            }
        }, 100);
    });
}

// 简化的像素比对（作为 fallback）
function simplePixelComparison(exampleCanvas, userCanvas) {
    const exampleCtx = exampleCanvas.getContext('2d');
    const userCtx = userCanvas.getContext('2d');
    
    // 创建临时画布调整大小
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 100;
    tempCanvas.height = 100;
    const tempCtx = tempCanvas.getContext('2d');
    
    // 绘制用户图像并缩放
    tempCtx.drawImage(userCanvas, 0, 0, 100, 100);
    const userData = tempCtx.getImageData(0, 0, 100, 100).data;
    
    // 绘制示例图像
    tempCtx.clearRect(0, 0, 100, 100);
    tempCtx.drawImage(exampleCanvas, 0, 0, 100, 100);
    const exampleData = tempCtx.getImageData(0, 0, 100, 100).data;
    
    // 计算相似度
    let match = 0;
    let total = 0;
    
    for (let i = 0; i < exampleData.length; i += 4) {
        // 示例的蓝色通道（线条）
        const exampleLine = exampleData[i + 2] > 100 ? 1 : 0;
        // 用户的黑色像素（绘画）
        const userLine = userData[i] < 100 && userData[i + 1] < 100 && userData[i + 2] < 100 ? 1 : 0;
        
        if (exampleLine === 1) {
            total++;
            if (userLine === 1) match++;
        }
    }
    
    if (total === 0) return 0;
    return Math.round((match / total) * 100);
}

// ============================================
// 结果显示
// ============================================

function showResult(score) {
    const modal = document.getElementById('result-modal');
    const icon = document.getElementById('result-icon');
    const text = document.getElementById('result-text');
    const scoreEl = document.getElementById('result-score');
    
    if (score >= 70) {
        icon.textContent = '✅';
        text.textContent = score >= 90 ? '太棒了！完美匹配！' : '做得很好！';
        scoreEl.style.color = '#48bb78';
    } else if (score >= 40) {
        icon.textContent = '👍';
        text.textContent = '还不错，继续加油！';
        scoreEl.style.color = '#ed8936';
    } else {
        icon.textContent = '💪';
        text.textContent = '再试一次，你可以的！';
        scoreEl.style.color = '#e53e3e';
    }
    
    scoreEl.textContent = score + '%';
    modal.classList.add('show');
}

function closeResult() {
    const modal = document.getElementById('result-modal');
    modal.classList.remove('show');
}

// 键盘快捷键（用于测试）
window.addEventListener('keydown', (e) => {
    if (e.key === 'c' || e.key === 'C') {
        clearCanvas();
    }
    if (e.key === 'Enter') {
        checkDrawing();
    }
});
