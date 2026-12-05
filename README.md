
## 專案架構

本專案採用 Angular Standalone Components，透過 Router 管理不同頁面，並使用 TodoService 集中管理待辦事項資料與操作邏輯。

```text
src/app/
├── @models/
│   └── todo.model.ts
├── @service/
│   └── todo.service.ts
├── pages/
│   ├── home/
│   ├── todo-page/
│   ├── todo-detail/
│   ├── settings/
│   ├── form-practice/
│   └── not-found/
├── todo-header/
├── todo-input/
├── todo-list/
├── todo-item/
├── todo-footer/
├── app.ts
└── app.routes.ts
```

### 架構設計

| 模組 | 主要職責 |
|---|---|
| App | 應用程式入口與 RouterOutlet |
| TodoPage | 組合 Todo 元件、管理篩選狀態及事件處理 |
| TodoDetail | 根據路由 ID 查詢指定任務 |
| TodoService | 管理任務資料、新增、修改、刪除及 localStorage |
| TodoInput | 使用 Reactive Forms 驗證與新增任務 |
| TodoList | 顯示任務清單、轉發子元件操作事件 |
| TodoItem | 處理單筆任務的互動操作 |
| TodoFooter | 任務統計、狀態篩選、清除及重設操作 |
| TodoHeader | 顯示待辦事項區塊標題 |
| Todo Model | 定義任務資料型別及篩選狀態 |

### 狀態管理

使用 Angular Signals 管理共用任務資料。

- `signal()`：儲存任務資料及目前篩選條件。
- `computed()`：計算篩選結果、任務數量與全選狀態。
- `TodoService`：集中管理任務操作與資料存取。
- `localStorage`：讓任務資料在重新整理頁面後仍能保留。

### 資料流程

```mermaid
flowchart TD
    A["使用者操作"] --> B["Todo Components"]
    B --> C["TodoPage"]
    C --> D["TodoService"]
    D --> E["更新 Signals"]
    E --> F["儲存至 localStorage"]
    E --> G["Angular 更新畫面"]
```

子元件透過 `@Input` 接收資料，並透過 `@Output` 傳遞使用者操作事件，由 TodoPage 呼叫 TodoService 執行資料更新。

### 路由設計

| 路徑 | 功能 |
|---|---|
| `/` | 首頁 |
| `/todos` | 待辦事項管理 |
| `/todos/:id` | 指定任務詳情 |
| `/settings` | 設定頁面 |
| `/form-practice` | 表單練習頁面 |
| `**` | 404 頁面 |

任務篩選狀態透過 URL Query Parameters 管理，例如 `/todos?status=Active`。
