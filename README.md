
# Angular Todo Workspace

使用 Angular 22、TypeScript 與 Angular Signals 開發的待辦事項管理應用程式，重點聚焦於前端工程實務、REST API 串接、非同步狀態處理、自動化測試及 Git 協作流程。

## 專案預覽

![Angular Todo 桌面版](./public/angular-todo.png)

> 本專案使用本機 JSON Server 作為 Mock REST API，目前尚未部署公開後端。

## 技術架構

| 類別 | 技術 |
|---|---|
| 前端框架 | Angular 22、TypeScript |
| 元件架構 | Standalone Components |
| 狀態管理 | Angular Signals、Computed |
| 表單驗證 | Reactive Forms |
| API 串接 | HttpClient、RxJS、REST API |
| 錯誤處理 | HTTP Interceptor |
| 模擬驗證 | Mock Authentication、Auth Guard |
| 模擬後端 | JSON Server |
| 自動化測試 | Vitest、Angular TestBed、HttpTestingController |
| CI | GitHub Actions |
| 版本控制 | Git、GitHub、Pull Request |

## 核心功能

### 任務管理

- 新增、編輯、刪除任務
- 切換任務完成狀態
- 全選、清除已完成任務及批次操作
- All / Active / Completed 任務篩選
- 任務詳情與動態路由
- 表單必填、字數限制與空白處理

### REST API 串接

使用 Angular HttpClient 呼叫 JSON Server 提供的 REST API。

| HTTP Method | API | 功能 |
|---|---|---|
| GET | `/todos` | 取得所有任務 |
| POST | `/todos` | 新增任務 |
| PATCH | `/todos/:id` | 更新指定任務 |
| DELETE | `/todos/:id` | 刪除指定任務 |

透過 RxJS 處理非同步回應，並在 API 操作成功後更新 Signals。

另外實作：

- Loading 與 Saving 狀態
- 儲存期間停用操作，避免重複提交
- API 新增成功後才清空輸入框
- API 失敗後保留使用者輸入
- 批次操作部分失敗時重新讀取資料
- HTTP Interceptor 集中辨識常見錯誤狀態

### Mock Authentication

使用 AuthService 與 Auth Guard 模擬前端登入流程。

- 預設為未登入狀態
- 未登入進入 `/todos` 時導向 `/login`
- 登入後返回原本想進入的頁面
- 使用 Angular Signals 管理登入狀態

**注意：這是前端模擬驗證功能，並非正式登入系統。**

目前沒有真正的帳號密碼驗證、JWT、後端權限控管或使用者資料隔離。重新整理頁面後，登入狀態會重設。

## 系統資料流程

```mermaid
flowchart TD
    A["Todo Components"] --> B["TodoService"]
    B --> C["TodoApiService"]
    C --> D["Angular HttpClient"]
    D --> E["HTTP Interceptor"]
    E --> F["JSON Server REST API"]
    F --> E
    E --> D
    D --> C
    C --> B
    B --> G["Angular Signals"]
    G --> A
```

## 專案目錄

```text
src/
├── app/
│   ├── @models/             # Todo 與 API 資料模型
│   ├── @service/            # TodoService、TodoApiService、AuthService
│   ├── guards/              # Auth Guard
│   ├── interceptors/        # HTTP Error Interceptor
│   ├── pages/               # Todo、Login、Home 等頁面
│   ├── todo-input/          # 任務輸入元件與測試
│   ├── todo-list/           # 任務清單
│   ├── todo-item/           # 單筆任務
│   ├── todo-footer/         # 任務統計與操作
│   └── app.routes.ts        # 路由設定
└── environments/
    └── environment.ts       # API 網址設定
```

## 本機安裝與執行

### 1. 複製專案

```bash
git clone https://github.com/zoe12378/Angular-TODO-Workspace.git
cd Angular-TODO-Workspace
```

### 2. 安裝依賴

請先安裝與本專案相容的 Node.js 及 npm 版本。

```bash
npm ci
```

### 3. 初始化 Mock API 資料

Windows PowerShell：

```powershell
Copy-Item db.example.json db.json
```

`db.example.json` 提供空的任務清單：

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

API 網址：

`http://localhost:3000/todos`

### 5. 啟動 Angular

第二個終端機：

```bash
npm start
```

網站網址：

`http://localhost:4200`

進入 `/todos` 時，未登入的使用者會被導向 Mock 登入頁。

## 自動化測試

執行全部單元測試：

```bash
npm test -- --watch=false
```

執行正式建置：

```bash
npm run build
```

目前共包含 31 個測試，涵蓋：

- TodoService API CRUD 與非同步狀態
- HTTP Interceptor 錯誤處理
- TodoInput 表單驗證及防重複提交
- AuthService 登入狀態
- Auth Guard 路由保護
- Mock 登入與返回原頁面的整合流程
- App 根元件與基本導覽

GitHub Actions 會在 Push 或 Pull Request 時自動執行測試與 Build。

## 開發流程

本專案使用 Feature Branch 與 Pull Request 進行版本管理。

- `main`：主要分支
- `feature/api-integration`：REST API 與工程化功能開發分支
- Draft Pull Request：功能整合、測試與 Code Review

## 已知限制

1. JSON Server 僅用於本機模擬 API，並非正式後端。
2. Mock Authentication 不具備真正的身分驗證或資料存取權限控制。
3. 登入狀態不會在重新整理後保留。
4. API 網址目前設定為 `http://localhost:3000`，尚未完成正式環境部署設定。
5. 批次 API 操作不是資料庫交易，不保證所有請求同時成功或失敗。

## 後續改善方向

- 串接具備正式驗證機制的 REST API
- 加入 JWT / Session 相關前端流程
- 改善錯誤訊息呈現及資料重新同步體驗
- 增加端對端測試
- 完成正式環境設定與公開展示部署

---

本專案以 Angular 前端工程能力為主要展示目標，重點包含 REST API 整合、響應式狀態管理、非同步錯誤處理、自動化測試與團隊協作流程。
