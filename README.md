# VMAX 服务器管理系统 - 前端项目

内网注册管理系统前端项目,基于 Vue 3 + Element Plus 开发。

## 📋 目录

- [项目结构](#-项目结构)
- [技术栈](#-技术栈)
- [核心功能](#-核心功能)
- [快速开始](#-快速开始)
- [开发说明](#-开发说明)
- [后端接口对接](#-后端接口对接)
- [构建部署](#-构建部署)

---

## 📁 项目结构

```
vmax-server-ui/
├── public/                 # 静态资源目录
├── src/
│   ├── api/               # API 接口
│   │   ├── user.js       # 用户相关接口
│   │   └── ip.js         # IP 段相关接口
│   ├── assets/           # 资源文件
│   │   └── logo.png      # Logo 图片
│   ├── router/           # 路由配置
│   │   └── index.js      # 路由配置文件
│   ├── store/            # Pinia 状态管理
│   │   └── index.js      # Store 入口
│   ├── utils/            # 工具函数
│   │   └── request.js    # Axios 请求封装
│   ├── views/            # 页面组件
│   │   ├── Layout.vue    # 主布局组件
│   │   ├── UserManagement.vue  # 用户管理页面
│   │   └── IpManagement.vue    # IP段管理页面
│   ├── App.vue           # 根组件
│   └── main.js           # 入口文件
├── .env.development      # 开发环境配置
├── .env.production       # 生产环境配置
├── vue.config.js         # Vue CLI 配置
├── package.json          # 项目依赖配置
├── DEPLOYMENT.md         # 部署文档
└── FRONTEND_API_DOC.md   # 前端 API 文档
```

## 🔧 技术栈

- **Vue 3.2** - 渐进式 JavaScript 框架
- **Vue Router 4** - 官方路由管理器
- **Pinia 3** - 官方状态管理库
- **Element Plus 2** - 基于 Vue 3 的组件库
- **Axios 1.13** - HTTP 客户端
- **Sass** - CSS 预处理器

## ✨ 核心功能

### 1. 用户管理
- ✅ 用户列表展示(分页)
- ✅ 用户搜索(用户唯一码、用户昵称)
- ✅ 用户新增
- ✅ 用户编辑
- ✅ 用户删除
- ✅ 用户许可配置(软件类型、模式类型)

### 2. IP 段管理
- ✅ IP 段列表展示(分页)
- ✅ IP 段搜索(软件类型、模式类型)
- ✅ IP 段新增(起始IP、结束IP、软件类型、模式类型)
- ✅ IP 段编辑
- ✅ IP 段删除

## 🚀 快速开始

### 环境要求

- Node.js >= 14.x (推荐 16.x 或 18.x)
- npm >= 6.x 或 yarn >= 1.22.x

### 安装依赖

```bash
npm install
# 或
yarn install
```

### 开发环境运行

```bash
npm run serve
# 或
yarn serve
```

开发服务器将运行在 `http://localhost:8080`

### 生产环境打包

```bash
npm run build
# 或
yarn build
```

### 代码检查和修复

```bash
npm run lint
# 或
yarn lint
```

## 📝 开发说明

### API 接口

所有接口都在 `src/api/` 目录下定义：

- `user.js` - 用户及用户许可相关接口
  - `getUserList()` - 获取用户列表
  - `addUser()` - 添加用户
  - `updateUser()` - 更新用户
  - `deleteUser()` - 删除用户
  - `getUserLicenceList()` - 获取用户许可列表
  - `addUserLicence()` - 添加用户许可
  - `updateUserLicence()` - 更新用户许可
  - `deleteUserLicence()` - 删除用户许可

- `ip.js` - IP 段许可相关接口
  - `getIpLicenceList()` - 获取 IP 段许可列表
  - `addIpLicence()` - 添加 IP 段许可
  - `updateIpLicence()` - 更新 IP 段许可
  - `deleteIpLicence()` - 删除 IP 段许可

### 请求配置

Axios 请求封装在 `src/utils/request.js`，包含：

- 请求拦截器（自动添加 Token）
- 响应拦截器（统一错误处理、401 跳转）
- 超时设置（15 秒）
- 基础 URL 配置（开发环境使用代理）

### 路由配置

路由配置在 `src/router/index.js`，采用懒加载方式：

```javascript
{
  path: '/ip-management',
  name: 'IpManagement',
  component: () => import('@/views/IpManagement.vue'),
  meta: { title: 'IP段管理' }
}
```

### 状态管理

使用 Pinia 进行状态管理，Store 入口在 `src/store/index.js`。

### 代理配置

开发环境代理配置在 `vue.config.js`：

```javascript
devServer: {
  port: 8080,
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:8090',
      changeOrigin: true
    }
  }
}
```

## 🔌 后端接口对接

### 基础配置

#### 开发环境 (`.env.development`)

```env
NODE_ENV = 'development'
VUE_APP_BASE_API = 'http://127.0.0.1:8090'
```

#### 生产环境 (`.env.production`)

```env
NODE_ENV = 'production'
VUE_APP_BASE_API = '/api'
```

### 接口返回格式

系统预期后端接口返回格式为：

```json
{
  "success": true,
  "code": 200,
  "message": "",
  "result": {
    "records": [],
    "total": 0,
    "size": 10,
    "current": 1,
    "pages": 1
  },
  "timestamp": 1763091324940
}
```

### 后端接口地址

默认后端服务地址: `http://127.0.0.1:8090`

详细接口文档请查看 `FRONTEND_API_DOC.md`

## 📦 构建部署

### 构建

```bash
npm run build
```

构建后的文件在 `dist/` 目录。

### 部署

详细的部署说明请查看 `DEPLOYMENT.md`，支持以下部署方式：

1. **Nginx 部署** - 传统方式，适合生产环境
2. **Docker 部署** - 容器化部署，易于管理

### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/vmax-server-ui/dist;
    index index.html;

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api/ {
        proxy_pass http://127.0.0.1:8090/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 📄 相关文档

- [部署手册](./DEPLOYMENT.md) - 详细的部署指南
- [前端 API 文档](./FRONTEND_API_DOC.md) - API 接口说明

## 📞 技术支持

如有问题，请联系开发团队。

## 📜 License

Copyright © 2025

---

**项目版本**: v0.1.0
