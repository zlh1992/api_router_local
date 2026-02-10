# LLM API 路由系统

一个本地 LLM API 路由系统，用于统一管理和路由多个 LLM Provider 的 API。系统通过 WebUI 配置各 Provider 的 API Key 和权重，对外提供统一的 API Key，支持 OpenAI 和 Anthropic 两种请求格式。

## 功能特性

- **多 Provider 支持**: 支持 Google (Gemini)、智谱 (GLM)、MiniMax、火山云 Seed、Claude (Anthropic)、阿里百炼 (Qwen)、OpenAI Compatible 等多种 LLM Provider
- **权重分配**: 根据配置的权重随机分配请求到各个 Provider，实现流量分摊
- **统一 API**: 提供统一的 API Key，兼容 OpenAI 和 Anthropic API 格式
- **WebUI 管理界面**: 直观的 Web 界面管理 Provider 配置、API Key 和查看统计信息
- **用量统计**: 记录每次请求的 Token 使用情况、延迟和成功率
- **流式响应**: 支持 Server-Sent Events (SSE) 流式响应
- **健康检查**: 内置健康检查端点

## 技术栈

### 后端
- Node.js 18+ (LTS)
- Fastify 4.x
- TypeScript 5.x
- SQLite (better-sqlite3)
- Zod (验证)
- Pino (日志)

### 前端
- Vue 3 + Vite
- Element Plus
- Pinia
- ECharts
- Axios

## 快速开始

### 使用 Docker Compose (推荐)

```bash
# 克隆仓库
git clone <repository-url>
cd api_router_local

# 启动服务
docker-compose up -d

# 访问 WebUI
open http://localhost:3000
```

### 本地开发

#### 后端开发

```bash
cd backend

# 安装依赖
npm install

# 复制环境配置
cp .env.example .env

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

#### 前端开发

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

### 使用 PM2 部署

```bash
# 安装依赖
npm install

# 构建
cd backend && npm run build && cd ../frontend && npm run build && cd ..

# 使用 PM2 启动
pm2 start ecosystem.config.cjs

# 查看日志
pm2 logs api-router

# 停止服务
pm2 stop api-router
```

## 使用说明

### 1. 添加 Provider

1. 访问 http://localhost:3000
2. 进入 "Providers" 页面
3. 点击 "添加 Provider"
4. 填写 Provider 信息：
   - 名称：自定义名称
   - 类型：选择 Provider 类型
   - API Key：对应的 API Key
   - API URL：API 端点地址（可选，有默认值）
   - 权重：流量分配权重（1-100）
5. 保存并启用 Provider

### 2. 生成 API Key

1. 进入 "API Keys" 页面
2. 点击 "生成 API Key"
3. 输入名称并生成
4. **重要**: 复制并保存生成的 API Key（仅显示一次）

### 3. 调用 API

#### OpenAI 兼容格式

```bash
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Authorization: Bearer <YOUR_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [
      {"role": "user", "content": "Hello, world!"}
    ]
  }'
```

#### Anthropic 兼容格式

```bash
curl -X POST http://localhost:3000/v1/messages \
  -H "x-api-key: <YOUR_API_KEY>" \
  -H "anthropic-version: 2023-06-01" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-3-sonnet-20240229",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": "Hello, world!"}
    ]
  }'
```

#### 流式响应

```bash
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Authorization: Bearer <YOUR_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [
      {"role": "user", "content": "Tell me a story"}
    ],
    "stream": true
  }'
```

## API 文档

### LLM API 端点

| 端点 | 方法 | 描述 |
|------|------|------|
| `/v1/chat/completions` | POST | OpenAI 兼容聊天完成 |
| `/v1/messages` | POST | Anthropic 兼容消息 |
| `/health` | GET | 健康检查 |

### 管理 API 端点

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/providers` | GET | 获取所有 Provider |
| `/api/providers` | POST | 创建 Provider |
| `/api/providers/:id` | GET | 获取单个 Provider |
| `/api/providers/:id` | PUT | 更新 Provider |
| `/api/providers/:id` | DELETE | 删除 Provider |
| `/api/providers/:id/toggle` | PATCH | 启用/禁用 Provider |
| `/api/providers/:id/test` | POST | 测试 Provider |
| `/api/keys` | GET | 获取所有 API Key |
| `/api/keys` | POST | 生成 API Key |
| `/api/keys/:id` | DELETE | 删除 API Key |
| `/api/keys/:id/revoke` | PATCH | 撤销 API Key |
| `/api/stats/overview` | GET | 获取概览统计 |
| `/api/stats/usage` | GET | 获取用量统计 |
| `/api/stats/by-provider` | GET | 按 Provider 统计 |
| `/api/stats/requests` | GET | 获取请求日志 |

## 配置说明

### 环境变量

| 变量 | 默认值 | 描述 |
|------|--------|------|
| `PORT` | 3000 | 服务端口 |
| `HOST` | 0.0.0.0 | 监听地址 |
| `DATABASE_PATH` | ./database/router.db | 数据库文件路径 |
| `LOG_LEVEL` | info | 日志级别 |
| `API_KEY_SALT` | - | API Key 加密盐（必填） |
| `DEFAULT_WEIGHT` | 10 | 默认权重 |

### Provider 配置

| 类型 | 默认 API URL | 支持模型 |
|------|-------------|---------|
| google | https://generativelanguage.googleapis.com/v1beta | gemini-pro, gemini-pro-vision |
| zhipu | https://open.bigmodel.cn/api/paas/v4 | glm-4, glm-3-turbo, glm-4v |
| minimax | https://api.minimax.chat/v1 | abab5.5-chat, abab5.5s-chat |
| volcengine | https://ark.cn-beijing.volces.com/api/v3 | doubao-pro-32k, doubao-lite-32k |
| anthropic | https://api.anthropic.com/v1 | claude-3-opus-20240229, claude-3-sonnet-20240229, claude-3-haiku-20240307 |
| qwen | https://dashscope.aliyuncs.com/compatible-mode/v1 | qwen-turbo, qwen-plus, qwen-max |
| openai-compatible | https://api.openai.com/v1 | gpt-3.5-turbo, gpt-4, gpt-4-turbo-preview |

## 项目结构

```
api_router_local/
├── backend/               # 后端服务
│   ├── src/
│   │   ├── config/       # 配置
│   │   ├── models/       # 数据模型
│   │   ├── services/     # 业务逻辑
│   │   ├── providers/    # Provider 适配器
│   │   ├── controllers/  # 控制器
│   │   ├── middleware/   # 中间件
│   │   ├── routes/       # 路由
│   │   ├── utils/        # 工具函数
│   │   ├── types/        # 类型定义
│   │   └── validators/   # 验证器
│   ├── database/         # 数据库文件
│   └── package.json
├── frontend/             # 前端应用
│   ├── src/
│   │   ├── components/   # Vue 组件
│   │   ├── views/        # 页面视图
│   │   ├── stores/       # Pinia 状态管理
│   │   ├── api/          # API 客户端
│   │   └── router/       # Vue Router
│   └── package.json
├── Dockerfile
├── docker-compose.yml
├── ecosystem.config.cjs  # PM2 配置
└── README.md
```

## 安全建议

1. **生产环境必须修改** `API_KEY_SALT` 环境变量
2. 使用 HTTPS 部署（使用 Nginx 或其他反向代理）
3. 定期轮换 API Key
4. 限制 WebUI 访问（添加身份验证）
5. 使用防火墙限制端口访问
6. 定期备份数据库

## 故障排查

### 服务无法启动

1. 检查端口 3000 是否被占用
2. 检查数据库目录权限
3. 查看日志文件

### API 请求失败

1. 检查 Provider API Key 是否有效
2. 检查 Provider 是否启用
3. 查看 WebUI 中的请求日志

### 权重分配不均

权重是概率性的，需要大量请求才能体现分布趋势。可以在统计页面查看实际分布情况。

## 许可证

MIT
