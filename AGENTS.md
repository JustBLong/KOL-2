# 达人营销系统

## 项目概述

这是一个达人营销管理平台，帮助品牌管理和追踪达人（KOL/KOC）营销活动。

## 功能模块

### 1. 仪表盘 (Dashboard)
- 核心指标展示（达人总数、覆盖粉丝、CPE、进行中活动）
- 活动效果趋势图表
- 平台分布统计
- 达人类型分布
- 近期动态

### 2. 选品管理 (ProductManagement)
- 商品列表展示
- 添加新商品
- 商品分类管理
- 智能匹配达人入口

### 3. 达人匹配 (ProductMatching)
- AI 智能匹配
- 潜力达人挖掘
- 匹配条件设置（分类、平台、预算）
- 匹配结果展示

### 4. 达人管理 (KOLManagement)
- 达人资源库
- 链接抓取添加达人
- 手动录入达人
- 达人详情查看
- 平台筛选

### 5. 投放合作管理 (CooperationManagement)
- 合作项目列表
- 创建新合作
- 项目状态跟踪
- 预算管理
- 进度展示

### 6. 数据分析 (Analytics)
- 互动趋势分析
- KOL ROI 分析
- 受众情感分析
- 详细数据指标

### 7. 系统设置 (Settings)
- 账户信息管理
- 通知设置
- 安全设置
- 系统偏好

## 技术栈

- **前端框架**: React 19 + TypeScript
- **路由**: React Router DOM v6
- **UI 组件**: shadcn/ui
- **样式**: Tailwind CSS
- **图表**: recharts
- **图标**: lucide-react
- **HTTP 客户端**: axios (通过 @lark-apaas/client-toolkit)

## 项目结构

```
client/src/
├── components/
│   ├── custom/
│   │   └── Sidebar.tsx       # 侧边栏导航
│   └── Layout.tsx            # 页面布局
├── lib/
│   └── utils.ts              # 工具函数
├── pages/
│   ├── Dashboard/
│   ├── KOLManagement/
│   ├── ProductManagement/
│   ├── ProductMatching/
│   ├── CooperationManagement/
│   ├── Analytics/
│   └── Settings/
└── app.tsx                   # 路由配置
```

## 路由配置

| 路径 | 页面 |
|------|------|
| `/` | 仪表盘 |
| `/products` | 选品管理 |
| `/products/:id/match` | 商品达人匹配 |
| `/kols` | 达人管理 |
| `/cooperations` | 投放合作管理 |
| `/analytics` | 数据分析 |
| `/settings` | 系统设置 |

## 数据来源

- 前端页面使用 Mock 数据或调用后端 API
- API 路径前缀为 `/api`
- 主要接口：
  - `GET /api/products` - 获取商品列表
  - `POST /api/products` - 创建商品
  - `GET /api/kols` - 获取达人列表
  - `POST /api/match` - 达人匹配
  - `GET /api/campaigns` - 获取合作项目
  - `POST /api/campaigns` - 创建合作项目
