# 员工单量记账桌面系统 — 项目文档

## 项目概述

**员工单量记账桌面系统** 是一款 Windows 桌面应用，替代现有Excel按月记账工作流。记录每位员工每日接单量，自动汇总，并支持可视化报表和Excel导出。

- **创建日期**: 2026-07-27
- **目标平台**: Windows 10/11
- **技术方案**: Tauri 2.x + React 18 + TypeScript + Rust + SQLite

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 桌面框架 | Tauri 2.x | 轻量级桌面框架，使用系统WebView |
| 后端语言 | Rust | 性能高、安全 |
| 前端框架 | React 18 | 构建用户界面 |
| UI组件库 | Ant Design 5 | 企业级组件库，中文支持 |
| 图表库 | Recharts | React原生图表 |
| Excel导出 | rust_xlsxwriter | Rust原生.xlsx生成 |
| 状态管理 | Zustand | 轻量级模块化状态 |
| 路由 | React Router v6 | 模块级路由注册 |
| 数据库 | SQLite (rusqlite) | 本地数据存储 |
| 构建工具 | Vite 6 | 前端构建 |

## 架构扩展性规范（重要）

### 目录结构

```
src/
├── modules/              # 业务模块根目录
│   ├── accounting/       # 核心记账模块
│   │   ├── pages/
│   │   ├── components/
│   │   ├── store/
│   │   ├── types/
│   │   └── index.ts      # 模块入口：导出routes + navItem
│   ├── dashboard/        # 可视化仪表盘
│   ├── staff/            # 员工管理
│   ├── export/           # Excel导出
│   └── [未来新增模块]/
│
├── shared/               # 全局公共资源
│   ├── components/       # 通用基础组件
│   ├── hooks/
│   ├── utils/
│   ├── styles/
│   └── types/
│
├── database/             # Repository层（Tauri invoke封装）
├── store/                # 全局Zustand状态
├── router/               # 路由聚合配置
└── App.tsx
```

### 架构设计规则

1. **模块级路由注册**：每个模块维护自身路由，通过 `index.ts` 导出 `navItem` 和 `routes`
2. **导航菜单动态生成**：从各模块的 `navItem` 聚合生成侧边栏菜单
3. **状态管理按模块拆分**：每个模块有独立Zustand store，公共状态在 `src/store/index.ts`
4. **Repository模式**：业务代码通过 `src/database/*Repo.ts` 调用Tauri命令，不直接调用 `invoke()`
5. **低耦合**：新增功能只需在 `modules/` 下新建文件夹 + 在 `router/index.tsx` 添加一行导入
6. **公共UI组件统一封装**：使用Ant Design组件，禁止业务代码使用原生HTML元素

### 新增模块步骤

1. 在 `src/modules/` 下创建新模块文件夹
2. 编写 `pages/`、`components/`、`store/`、`types/`
3. 创建 `index.ts` 导出 `navItem` 和 `routes`
4. 在 `src/router/index.tsx` 中导入模块并添加路由

### Rust后端架构

```
src-tauri/src/
├── main.rs          # 入口
├── lib.rs           # Tauri插件 + 命令注册
├── db.rs            # 数据库初始化
├── models/          # 数据模型（Rust struct）
├── repository/      # 数据访问层（SQL查询）
├── commands/        # Tauri命令（前端调用入口）
└── export/          # Excel生成模块
```

## 开发约束

1. 使用 Tauri 2 + React + TypeScript
2. 严格遵循模块化目录结构
3. 所有数据本地存储，不接入后端接口
4. 关键业务逻辑添加代码注释
5. 不擅自删减需求、不随意变更业务规则
6. 后续新增独立业务模块，做到不侵入现有模块代码

## 数据库结构

### staff 员工表
- id, name(UNIQUE), created_at

### order_records 每日单量记录表
- id, year, month, day, staff_id(FK), daily_order, remark, created_at, updated_at
- UNIQUE(year, month, day, staff_id) — 同一员工同一天仅一条记录
