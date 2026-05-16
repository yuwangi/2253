# 3D照片墙

一个现代化的3D照片墙应用，基于uni-app（Vite）开发，支持照片展示、编辑等功能，完全容器化部署。

## 🛠 技术栈

- **Frontend**: uni-app 3.x + Vue 3 + Vite 5
- **3D渲染**: CSS3 `transform-style: preserve-3d` + `rotateY` / `translateZ`（纯 CSS3 实现，无需 Three.js）
- **图片裁剪**: 自定义手势裁剪交互（可拖拽裁剪框 + 四角控制点缩放）
- **图片滤镜**: CSS `filter` 属性（grayscale / sepia / saturate / hue-rotate 等）
- **状态管理**: Pinia
- **UI组件**: 自定义组件库（Toast、Modal、Confirm、Loading）
- **容器化**: Docker + Nginx

## ✨ 功能特性

### 3D照片墙
- ✅ 3D立体展示照片（CSS3 preserve-3d）
- ✅ 触摸拖拽旋转视角
- ✅ 自动旋转模式
- ✅ 多档速度调节
- ✅ 视角重置功能

### 照片管理
- ✅ 照片上传（相册/相机）
- ✅ 照片预览（大图浏览）
- ✅ 照片删除（带确认提示）
- ✅ 照片名称编辑（点击名称即可修改）
- ✅ 网格布局展示
- ✅ 下拉刷新

### 照片编辑
- ✅ 图片裁剪（自由 / 1:1 / 4:3 / 16:9 / 3:4）
- ✅ 手势拖拽裁剪框 + 四角控制点缩放
- ✅ 图片旋转（-90° / +90°，整图旋转无白边）
- ✅ 实时 CSS 滤镜效果（黑白/怀旧/鲜艳/冷色/暖色/褪色/锐化）
- ✅ 实时预览
- ✅ 编辑保存

### UI/UX特性
- ✅ 现代化渐变色设计
- ✅ 流畅动画过渡
- ✅ 自定义UI组件（禁用原生alert/confirm）
- ✅ 全中文文案
- ✅ 响应式布局
- ✅ 移动端优化

## 🚀 启动指南

### 前置要求
- Docker Desktop（已启动）
- 端口 3253 可用

### 一键启动

```bash
# 启动Docker容器
docker compose up --build

# 等待构建完成（首次约2-3分钟）
```

### 访问应用

启动成功后，在浏览器访问：
- **应用地址**: http://localhost:3253

> 💡 建议使用Chrome浏览器并开启移动设备模拟模式（F12 > 设备模拟）获得最佳体验

## 🔧 开发模式

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev:h5

# 构建生产版本
npm run build:h5
```

## 📱 移动端调试

### H5版本（推荐）
1. 启动Docker容器
2. 在手机浏览器访问：`http://[你的电脑IP]:3253`

### 微信小程序版本
1. 在`src/manifest.json`中配置小程序appid
2. 运行 `npm run dev:mp-weixin`
3. 使用微信开发者工具打开`dist/dev/mp-weixin`目录

## 📁 项目结构

```
frontend/
├── src/
│   ├── pages/              # 页面
│   │   ├── index/         # 3D照片墙主页
│   │   ├── gallery/       # 图库
│   │   └── edit/          # 照片编辑
│   ├── components/        # 自定义组件
│   │   ├── Toast.vue      # 提示组件
│   │   ├── Modal.vue      # 模态框
│   │   ├── Confirm.vue    # 确认对话框
│   │   └── Loading.vue    # 加载组件
│   ├── store/             # 状态管理
│   │   ├── index.js       # Pinia入口
│   │   └── photo.js       # 照片store
│   ├── styles/            # 全局样式
│   │   └── global.css     # 主题色、通用类
│   ├── static/            # 静态资源
│   │   └── tabbar/        # 标签栏图标（PNG）
│   ├── App.vue            # 根组件
│   ├── main.js            # 入口文件
│   ├── pages.json         # 页面配置
│   └── manifest.json      # 应用配置
├── Dockerfile             # Docker配置
├── nginx.conf            # Nginx配置
├── package.json          # 依赖配置
└── vite.config.js        # Vite配置
```

## 🎨 设计规范

### 主题色
- **主色调**: #6366f1 (Indigo)
- **渐变色**: #6366f1 → #8b5cf6
- **成功色**: #10b981
- **警告色**: #f59e0b
- **危险色**: #ef4444

### 组件规范
- 所有提示使用自定义Toast组件
- 所有确认使用自定义Confirm组件
- 所有加载使用自定义Loading组件
- 禁用原生alert/confirm/prompt

### 动画规范
- 按钮点击：scale(0.95)
- 页面切换：fadeIn/slideUp
- 加载动画：旋转环

## 🐳 Docker配置说明

### 镜像源配置
- **npm**: 淘宝镜像（registry.npmmirror.com）
- **Docker基础镜像**: 官方镜像

### 多阶段构建
1. **构建阶段**: node:20-alpine
2. **生产阶段**: nginx:alpine

### 端口映射
- **容器端口**: 80
- **宿主机端口**: 3253

## 📝 注意事项

1. **首次启动**: 需要下载镜像和安装依赖，耗时约2-3分钟
2. **端口冲突**: 如3253端口被占用，请修改`docker-compose.yml`中的端口映射
3. **移动端体验**: 建议使用Chrome的移动设备模拟模式或真机访问
4. **浏览器兼容**: 建议使用Chrome/Safari/Edge最新版本

## 🔄 更新日志

### v1.1.0 (2026-03-06)
- ✅ 修复旋转白边问题（使用 CSS transform 对整图旋转）
- ✅ 升级裁剪功能（可拖拽裁剪框 + 四角控制点）
- ✅ 升级滤镜功能（CSS filter 实时效果 + 缩略图预览）
- ✅ 新增照片名称编辑功能
- ✅ 修复图库底部按钮与 TabBar 重叠问题
- ✅ TabBar 增加图标显示
- ✅ 修正 README 技术栈描述（移除不实的 Three.js / Cropper.js 声明）
- ✅ 清理冗余依赖（移除 three、cropperjs）

### v1.0.0 (2024-02-09)
- ✅ 实现3D照片墙核心功能
- ✅ 完成照片上传、编辑、删除功能
- ✅ 实现自定义UI组件库
- ✅ 完成Docker容器化配置
- ✅ 所有文案中文化
- ✅ 现代化UI设计

## 📄 许可证

MIT License

## 👨‍💻 开发者

基于uni-app框架开发的现代化3D照片墙应用
