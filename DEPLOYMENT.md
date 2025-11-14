# VMAX 服务器管理系统 - 前端部署手册

## 目录
- [项目介绍](#项目介绍)
- [环境要求](#环境要求)
- [本地开发部署](#本地开发部署)
- [生产环境部署](#生产环境部署)
  - [方式一: Nginx 部署](#方式一-nginx-部署)
  - [方式二: Docker 部署](#方式二-docker-部署)
- [配置说明](#配置说明)
- [常见问题](#常见问题)

---

## 项目介绍

**VMAX 服务器管理系统** 是一个基于 Vue 3 + Element Plus 的内网注册管理系统前端项目。

主要功能:
- 用户管理(用户信息及许可配置)
- IP 段管理(IP 段许可配置)

技术栈:
- Vue 3.2
- Vue Router 4
- Pinia 3
- Element Plus 2
- Axios 1.13
- Sass

---

## 环境要求

### 开发环境
- Node.js >= 14.x (推荐 16.x 或 18.x)
- npm >= 6.x 或 yarn >= 1.22.x

### 生产环境
- Nginx >= 1.18 (推荐使用 Nginx 作为 Web 服务器)
- 或 Docker + Docker Compose (容器化部署)

---

## 本地开发部署

### 1. 克隆项目
```bash
git clone <repository-url>
cd vmax-server-ui
```

### 2. 安装依赖
```bash
npm install
# 或
yarn install
```

### 3. 配置开发环境变量
编辑 `.env.development` 文件:
```env
# 开发环境配置
NODE_ENV = 'development'

# API 接口地址 - 后端服务地址
VUE_APP_BASE_API = 'http://127.0.0.1:8090'
```

### 4. 启动开发服务器
```bash
npm run serve
# 或
yarn serve
```

开发服务器将运行在 `http://localhost:8080`

**注意**: 开发环境已配置代理,会将 `/api` 请求代理到后端服务器 `http://127.0.0.1:8090`

---

## 生产环境部署

### 方式一: Nginx 部署

#### 步骤 1: 构建生产版本

```bash
# 安装依赖(如果还没有)
npm install

# 构建生产版本
npm run build
```

构建完成后,会在项目根目录生成 `dist` 目录。

#### 步骤 2: 配置 Nginx

创建 Nginx 配置文件 `/etc/nginx/conf.d/vmax-server-ui.conf`:

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名或IP

    # 前端静态资源目录
    root /var/www/vmax-server-ui/dist;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript
               application/x-javascript application/xml+rss
               application/javascript application/json;

    # 前端路由支持(SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理到后端服务
    location /api/ {
        proxy_pass http://127.0.0.1:8090/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 静态资源缓存
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    # 禁止访问隐藏文件
    location ~ /\. {
        deny all;
    }
}
```

#### 步骤 3: 部署文件

```bash
# 创建部署目录
sudo mkdir -p /var/www/vmax-server-ui

# 复制构建产物到部署目录
sudo cp -r dist/* /var/www/vmax-server-ui/

# 设置权限
sudo chown -R nginx:nginx /var/www/vmax-server-ui
sudo chmod -R 755 /var/www/vmax-server-ui
```

#### 步骤 4: 启动 Nginx

```bash
# 测试 Nginx 配置
sudo nginx -t

# 重新加载 Nginx 配置
sudo nginx -s reload

# 或重启 Nginx
sudo systemctl restart nginx

# 设置开机自启
sudo systemctl enable nginx
```

#### 步骤 5: 验证部署

访问 `http://your-domain.com` 或 `http://your-server-ip`

---

### 方式二: Docker 部署

#### 步骤 1: 创建 Dockerfile

在项目根目录创建 `Dockerfile`:

```dockerfile
# 构建阶段
FROM node:16-alpine AS builder

WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装依赖
RUN npm install --registry=https://registry.npmmirror.com

# 复制源码
COPY . .

# 构建应用
RUN npm run build

# 生产阶段
FROM nginx:1.21-alpine

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
```

#### 步骤 2: 创建 Nginx 配置

创建 `nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript
               application/x-javascript application/xml+rss
               application/javascript application/json;

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理(根据实际后端地址修改)
    location /api/ {
        proxy_pass http://host.docker.internal:8090/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态资源缓存
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 步骤 3: 创建 docker-compose.yml

```yaml
version: '3.8'

services:
  vmax-server-ui:
    build: .
    container_name: vmax-server-ui
    ports:
      - "80:80"
    restart: always
    networks:
      - vmax-network

networks:
  vmax-network:
    driver: bridge
```

#### 步骤 4: 构建并运行

```bash
# 构建镜像
docker-compose build

# 启动容器
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止容器
docker-compose down
```

#### 步骤 5: 验证部署

访问 `http://localhost` 或 `http://your-server-ip`

---

## 配置说明

### 环境变量配置

项目支持两个环境配置文件:

#### `.env.development` (开发环境)
```env
NODE_ENV = 'development'
VUE_APP_BASE_API = 'http://127.0.0.1:8090'
```

#### `.env.production` (生产环境)
```env
NODE_ENV = 'production'
VUE_APP_BASE_API = '/api'
```

### 代理配置

开发环境代理配置在 `vue.config.js`:

```javascript
module.exports = {
  devServer: {
    port: 8080,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8090',  // 后端服务地址
        changeOrigin: true,
        pathRewrite: {
          '^/api': '/api'
        }
      }
    }
  }
}
```

---

## 常见问题

### 1. 构建失败: 内存不足

**问题**: `FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory`

**解决方案**:
```bash
# 临时增加 Node.js 内存限制
NODE_OPTIONS=--max_old_space_size=4096 npm run build
```

或在 `package.json` 中修改构建脚本:
```json
{
  "scripts": {
    "build": "NODE_OPTIONS=--max_old_space_size=4096 vue-cli-service build"
  }
}
```

### 2. API 请求 404

**问题**: 前端请求后端接口返回 404

**检查项**:
1. 确认后端服务已启动并运行在正确端口(默认 8090)
2. 检查 Nginx 代理配置是否正确
3. 检查 `.env.production` 中的 API 地址配置
4. 检查浏览器控制台的实际请求 URL

### 3. 页面刷新 404

**问题**: Vue Router 路由刷新后返回 404

**解决方案**:
确保 Nginx 配置了 `try_files`:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 4. 跨域问题(CORS)

**问题**: 浏览器提示跨域错误

**解决方案**:
- **开发环境**: 使用 `vue.config.js` 中的代理配置
- **生产环境**: 使用 Nginx 反向代理,避免跨域

### 5. 静态资源加载失败

**问题**: CSS/JS 文件 404

**检查项**:
1. 确认 `publicPath` 配置正确(vue.config.js)
2. 确认 Nginx root 目录路径正确
3. 确认文件权限正确

---

## 性能优化建议

### 1. 启用 Gzip 压缩
在 Nginx 配置中启用 Gzip(已包含在上述配置中)

### 2. 启用浏览器缓存
为静态资源设置合适的缓存策略(已包含在上述配置中)

### 3. CDN 加速
将静态资源上传到 CDN,修改 `vue.config.js`:
```javascript
module.exports = {
  publicPath: process.env.NODE_ENV === 'production'
    ? 'https://cdn.example.com/'
    : '/'
}
```

### 4. 构建优化
- 移除 console.log
- 代码压缩
- 图片压缩

---

## 维护与更新

### 更新部署

```bash
# 1. 拉取最新代码
git pull

# 2. 安装新依赖(如果有)
npm install

# 3. 构建新版本
npm run build

# 4. 备份旧版本
sudo mv /var/www/vmax-server-ui /var/www/vmax-server-ui.backup.$(date +%Y%m%d%H%M%S)

# 5. 部署新版本
sudo cp -r dist/* /var/www/vmax-server-ui/

# 6. 重新加载 Nginx
sudo nginx -s reload
```

### 回滚

```bash
# 恢复备份
sudo rm -rf /var/www/vmax-server-ui
sudo mv /var/www/vmax-server-ui.backup.20250114120000 /var/www/vmax-server-ui

# 重新加载 Nginx
sudo nginx -s reload
```

---

## 监控与日志

### Nginx 访问日志
```bash
tail -f /var/log/nginx/access.log
```

### Nginx 错误日志
```bash
tail -f /var/log/nginx/error.log
```

### Docker 容器日志
```bash
docker-compose logs -f vmax-server-ui
```

---

## 安全建议

1. **使用 HTTPS**: 配置 SSL 证书,启用 HTTPS
2. **设置防火墙**: 限制不必要的端口访问
3. **定期更新**: 保持依赖包和系统更新
4. **访问控制**: 如有需要,添加 IP 白名单或认证
5. **备份**: 定期备份配置文件和数据

---

## 联系与支持

如有问题,请联系开发团队或查看项目文档。

**项目版本**: v0.1.0
**最后更新**: 2025-11-14
