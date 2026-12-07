# TODO. — Angular Todo Workspace

以 **Angular 22、TypeScript 與 Angular Signals** 開發的待辦事項應用程式，採用簡約、響應式的介面設計，並結合 REST API 串接、非同步狀態管理、表單驗證、自動化測試與 Firebase Hosting 部署。

本專案以實際前端開發流程為核心，除了提供可直接操作的線上展示版本，也保留完整的 REST API 開發模式。

**[Live Demo｜線上體驗](https://angular-todo-zoe.web.app/)** ｜ **[GitHub Repository](https://github.com/zoe12378/Angular-TODO-Workspace)**

---

## 專案預覽

![Angular Todo 桌面版](./public/angular-todo.png)

> 線上展示版本使用 localStorage 保存任務資料，不需要啟動後端服務即可操作。

## 核心功能

### 任務管理
- 新增、編輯、刪除待辦事項
- 切換任務完成狀態
- 全選、清除已完成任務及批次操作
- All / Active / Completed 狀態篩選
- 顯示未完成及已完成任務數量

### 任務詳情
- 透過動態路由 `/todos/:id` 查看指定任務
- 編輯任務備註及截止日期
- 使用 Reactive Forms 進行表單驗證
- API 更新成功後同步畫面狀態
- 支援取消編輯、錯誤提示與資料持久化

### 使用者介面
- 簡約、響應式網頁設計
- 首頁、登入頁、任務列表及詳情頁
- Loading / Saving 狀態提示
- 儲存期間防止重複提交
- 自訂 404 頁面
- Mock Authentication 與路由守衛

## 技術架構

| 類別 | 使用技術 |
|---|---|
| 前端框架 | Angular 22、TypeScript |
| 元件設計 | Standalone Components |
| 狀態管理 | Angular Signals、Computed |
| 表單處理 | Reactive Forms |
| API 串接 | HttpClient、RxJS、REST API |
| 錯誤處理 | HTTP Interceptor |
| 路由管理 | Angular Router、Auth Guard |
| 模擬後端 | JSON Server |
| 線上資料儲存 | localStorage |
| 單元測試 | Vitest、Angular TestBed、HttpTestingController |
| CI | GitHub Actions |
| 部署 | Firebase Hosting |
| 版本控制 | Git、GitHub、Pull Request |

## 雙模式資料架構

本專案透過 Angular Dependency Injection 與環境設定切換資料來源，保留 API 串接能力，同時提供不依賴後端的線上展示版本。

### Development — REST API 模式

```text
Angular Components
       ↓
   TodoService
       ↓
  TodoApiService
       ↓
 Angular HttpClient
       ↓
   JSON Server
       ↓
     db.json
```

本機開發使用 JSON Server 提供 Mock REST API，並透過 HttpClient、RxJS 與 Signals 管理任務資料。

### Production — localStorage 模式

```text
Angular Components
       ↓
   TodoService
       ↓
  LocalTodoService
       ↓
   localStorage
```

Production 模式透過 Angular DI 將原本的 API Service 替換為 LocalTodoService。

兩種資料來源提供一致的 CRUD 操作介面，讓主要業務邏輯不需要因部署環境而重新設計。

**線上展示：** https://angular-todo-zoe.web.app/

## REST API 整合

Development 模式使用以下 REST API：

| HTTP Method | Endpoint | 功能 |
|---|---|---|
| GET | `/todos` | 取得任務清單 |
| POST | `/todos` | 新增任務 |
| PATCH | `/todos/:id` | 更新任務名稱、狀態、備註及截止日期 |
| DELETE | `/todos/:id` | 刪除指定任務 |

### 非同步處理與可靠性

- 使用 RxJS 管理 HTTP 非同步回應
- 請求成功後才更新 Angular Signals
- 區分 Loading 與 Saving 狀態
- 防止儲存期間重複送出操作
- 新增失敗時保留輸入內容
- 批次 API 操作部分失敗時重新同步資料
- 使用 HTTP Interceptor 集中處理常見 HTTP 錯誤

## Mock Authentication

使用 AuthService、Angular Signals 與 Auth Guard 模擬前端登入流程。

- 未登入時進入受保護頁面，會導向 `/login`
- 登入後返回原本要求的頁面
- 支援任務列表與任務詳情路由保護
- 提供登出操作

> 此功能僅展示前端驗證流程，並非正式身分驗證系統，不具備真正的帳號密碼驗證、JWT 或後端權限控管。

## 自動化測試與 CI

本專案使用 **Vitest、Angular TestBed 與 HttpTestingController** 進行單元測試。

**目前測試成果：44 / 44 Passed（9 個測試檔案）**

測試範圍包含：

- TodoService REST API 操作及非同步狀態
- API 更新失敗與批次同步處理
- LocalTodoService CRUD 與資料持久化
- 任務備註與截止日期更新
- HTTP Interceptor 錯誤處理
- TodoInput 表單驗證與防重複提交
- AuthService 與 Auth Guard
- 登入後返回原頁面的路由整合
- TodoDetail 路由及編輯表單
- App 元件與導覽功能

GitHub Actions 在 Push 或 Pull Request 時執行自動化測試及正式建置。

### 執行測試

```bash
npm test -- --watch=false
```

### 正式建置

```bash
npm run build
```

## 本機安裝與執行

### 1. 複製專案

```bash
git clone https://github.com/zoe12378/Angular-TODO-Workspace.git
cd Angular-TODO-Workspace
```

### 2. 安裝依賴

請先安裝與專案相容的 Node.js 及 npm 版本。

```bash
npm ci
```

### 3. 建立 Mock API 資料

Windows PowerShell：

```powershell
Copy-Item db.example.json db.json
```

初始資料格式：

```json
{
  "todos": []
}
```

### 4. 啟動 JSON Server

第一個終端機：

```bash
npx json-server db.json --port 3000
```

API 網址：`http://localhost:3000/todos`

### 5. 啟動 Angular

第二個終端機：

```bash
npm start
```

網站網址：`http://localhost:4200`

本機 Development 模式預設使用 JSON Server。

### 6. 使用 Production Demo 模式

如果只想測試不需要後端的展示版本：

```bash
npx ng serve --configuration production
```

此模式改用 localStorage 保存資料，不需要啟動 JSON Server。

## 專案目錄

```text
src/
├── app/
│   ├── @models/             # Todo 與 API 資料模型
│   ├── @service/            # API、localStorage、任務及登入服務
│   ├── guards/              # Auth Guard
│   ├── interceptors/        # HTTP Error Interceptor
│   ├── pages/               # Home、Login、Todo、Detail、404
│   ├── todo-input/          # 任務輸入與表單驗證
│   ├── todo-list/           # 任務清單
│   ├── todo-item/           # 單筆任務
│   ├── todo-footer/         # 任務統計、篩選及批次操作
│   ├── app.config.ts        # 應用程式與 DI 設定
│   └── app.routes.ts        # 路由設定
└── environments/
    ├── environment.ts
    └── environment.production.ts
```

## 部署

本專案使用 Firebase Hosting 部署 Angular Production Build，並設定 Single Page Application Rewrite，支援 Angular Router 的前端路由。

正式展示網址：

**https://angular-todo-zoe.web.app/**

部署指令：

```bash
npm run build
firebase deploy --only hosting
```

## 已知限制

1. Mock Authentication 為前端模擬功能，不提供真正的身分驗證與權限隔離。
2. 線上版 localStorage 資料僅保存在各自瀏覽器，不會跨裝置或跨使用者同步。
3. 重新整理頁面後，Mock 登入狀態會重設。
4. JSON Server 僅用於本機 REST API 開發，不是正式後端。
5. 批次 REST API 操作不具備資料庫交易的原子性。

## 開發與版本管理

採用 Feature Branch、Commit 與 Pull Request 管理功能開發，並透過自動化測試確認程式修改沒有破壞既有功能。

開發內容涵蓋 REST API 整合、非同步錯誤處理、UI/UX 優化、資料來源抽換、單元測試與 Firebase Hosting 部署。

---

本專案以 **Angular 前端工程實作能力** 為主要展示目標，從元件設計、資料流與 REST API 整合，到測試驗證與線上部署，建立完整的前端開發流程。