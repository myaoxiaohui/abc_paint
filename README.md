# 🎨 简笔画学习 | AI 绘画助手

一个基于 AI 手势识别的简笔画学习应用，通过摄像头捕捉手部动作，让你在空中绘画，并提供智能评分反馈。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## ✨ 功能特性

- 🤚 **AI 手势控制** - 通过摄像头识别手部动作，2指绘画，5指橡皮擦
- 📚 **丰富的示例库** - 包含字母(A-C)、数字(1-3)、形状(圆/方/三角/星)等 10 种图案
- 🎯 **智能评分系统** - 基于 OpenCV 的形状匹配算法，实时评估绘画准确度
- 🖌️ **流畅绘画体验** - 贝塞尔曲线平滑处理，轨迹粒子特效
- 📱 **响应式设计** - 适配不同屏幕尺寸

## 🚀 快速开始

### 在线体验

直接访问 GitHub Pages 链接（如有）或在本地打开 `index.html` 文件。

### 本地运行

1. 克隆仓库
```bash
git clone https://github.com/myaoxiaohui/abc_paint.git
cd abc_paint
```

2. 打开项目
```bash
# 方式一：直接打开文件
open index.html

# 方式二：使用本地服务器（推荐）
python3 -m http.server 8080
# 然后访问 http://localhost:8080
```

> ⚠️ **注意**：由于使用了摄像头和 WebAssembly，建议使用本地服务器运行，直接打开文件可能会受到浏览器安全限制。

## 🎮 使用指南

### 手势控制

| 手势 | 手指数量 | 功能 |
|------|---------|------|
| ✌️ | 2 指 | 绘画模式 - 移动手指即可绘画 |
| 🖐️ | 5 指 | 橡皮擦模式 - 擦除画板内容 |
| ✋ | 其他 | 空闲模式 - 暂停绘画 |

### 操作步骤

1. **允许摄像头权限** - 首次使用需要授权摄像头访问
2. **等待 AI 模型加载** - 初始化 MediaPipe 和 OpenCV（约几秒钟）
3. **选择示例图案** - 点击左下角缩略图选择要学习的图案
4. **开始绘画** - 伸出 2 根手指，移动手部进行绘画
5. **检查作品** - 点击"检查作品"按钮获取评分

### 快捷键

- `C` - 清空画布
- `Enter` - 检查作品

## 🛠️ 技术架构

### 核心技术

- **[MediaPipe Hands](https://mediapipe-studio.webapps.google.com/demo/hands)** - Google 开源的手部追踪解决方案
- **[OpenCV.js](https://docs.opencv.org/4.x/d5/d10/tutorial_js_root.html)** - 计算机视觉库 JavaScript 版本
- **Canvas API** - 2D 绘图和图像处理

### 图像比对算法

项目使用 OpenCV 的 Hu 矩（Hu Moments）进行形状匹配：

1. **预处理** - 灰度转换、二值化、形态学去噪
2. **轮廓检测** - 提取示例和用户绘画的轮廓
3. **Hu 矩计算** - 计算 7 个不变矩描述形状特征
4. **相似度评分** - 综合 Hu 矩距离和像素重叠度得出最终分数

## 📁 项目结构

```
abc_paint/
├── index.html      # 主页面结构
├── app.js          # 核心逻辑（手势识别、绘画、评分）
└── README.md       # 项目说明
```

## 🔧 浏览器兼容性

| 浏览器 | 支持状态 |
|--------|---------|
| Chrome | ✅ 完整支持 |
| Edge | ✅ 完整支持 |
| Safari | ⚠️ 需要 HTTPS |
| Firefox | ⚠️ 部分支持 |

> 需要使用支持 WebAssembly 和 getUserMedia API 的现代浏览器。

## 📝 更新日志

### 2024-02
- ✨ 初始版本发布
- 🤚 MediaPipe 手势识别集成
- 🎯 OpenCV 智能评分系统
- 🎨 10 种简笔画示例

## 📄 开源协议

MIT License © 2024

## 🙏 致谢

- [MediaPipe](https://mediapipe.dev/) - 手部追踪
- [OpenCV](https://opencv.org/) - 计算机视觉
- [Google Fonts](https://fonts.google.com/) - 字体资源

---

Made with ❤️ for kids to learn drawing
