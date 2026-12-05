
# Angular Todo Workspace

使用 **Angular 22、TypeScript 與 Angular Signals** 獨立開發的待辦事項管理應用程式。

本專案從基本的 Todo 功能開始，逐步加入元件拆分、共用 Service、路由管理、表單驗證與 localStorage 資料儲存，練習建立具有清楚架構、可維護性的 Angular 前端應用程式。

## 專案展示

### Todo 管理頁面

![Todo App 電腦版](./public/angular-todo.png)


### 專案特色

- 使用 Angular Standalone Components 拆分介面。
- 使用 Signals 與 Computed 管理響應式資料。
- 使用 Service 集中管理任務邏輯。
- 使用 localStorage 保存任務資料。
- 使用 Angular Router 建立多頁面架構。
- 使用 Reactive Forms 進行輸入驗證。
- 支援響應式網頁設計（RWD）。

---

## 核心功能

### 1. 任務管理

- **新增任務**：使用 Enter 或按鈕新增任務。
- **編輯任務**：修改既有任務內容。
- **刪除任務**：移除指定任務。
- **完成狀態**：切換任務完成或未完成。
- **全選功能**：一次更新所有任務狀態。
- **清除已完成**：批次刪除已完成任務。
- **重設任務**：經過確認後清空全部任務。

### 2. 任務篩選與統計

提供三種篩選模式：

| 篩選 | 說明 |
|---|---|
| All | 顯示全部任務 |
| Active | 顯示尚未完成的任務 |
| Completed | 顯示已完成的任務 |

使用 Angular `computed()` 自動計算篩選結果、未完成數量及已完成數量。

篩選條件與 URL Query Parameters 同步，例如：

`/todos?status=Active`

### 3. 資料持久化

使用瀏覽器 localStorage 儲存任務清單。

- 新增、修改及刪除後自動儲存。
- 重新整理網頁後保留任務資料。
- 讀取資料時驗證資料結構與 ID。
- 避免異常資料造成任務清單錯誤。

### 4. 表單驗證

使用 Angular Reactive Forms 與 Validators 管理任務輸入。

- 必填驗證。
- 任務名稱長度限制為 3～20 個字元。
- 移除輸入內容前後的空白。
- 驗證未通過時不新增任務。

### 5. 路由與任務詳情

使用 Angular Router 管理頁面，並透過動態路由參數查詢指定任務。

任務詳情使用 `/todos/:id` 路徑，根據 ID 取得對應的任務資料。

---

## 使用技術

| 技術 | 應用方式 |
|---|---|
| Angular 22 | 前端框架與 Standalone Components |
| TypeScript | 型別定義、元件及應用程式邏輯 |
| HTML / CSS | 頁面結構、互動樣式與 RWD |
| Angular Signals | 響應式狀態管理 |
| Computed | 任務篩選與統計 |
| Angular Router | 多頁路由及 URL 參數管理 |
| Reactive Forms | 表單控制與輸入驗證 |
| Angular Service | 共用狀態與業務邏輯 |
| localStorage | 瀏覽器端資料儲存 |
| Git / GitHub | 版本控制及程式碼管理 |

---

## 專案架構

採用 Angular Standalone Components，將頁面、共用元件、資料模型及業務邏輯分開管理。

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
├── app.html
└── app.routes.ts
```

### 各模組職責

| 模組 | 主要職責 |
|---|---|
| App | 應用程式入口及 RouterOutlet |
| TodoPage | 組合元件、管理篩選條件與操作事件 |
| TodoDetail | 根據路由 ID 顯示任務詳情 |
| TodoService | 管理任務操作、Signals 及 localStorage |
| TodoInput | 新增任務及表單驗證 |
| TodoList | 呈現清單、轉發任務事件 |
| TodoItem | 單筆任務編輯、刪除與狀態切換 |
| TodoFooter | 任務統計、篩選及批次操作 |
| TodoHeader | 顯示待辦事項標題 |
| Todo Model | 定義任務資料型別及篩選狀態 |

### 狀態管理

由 `TodoService` 集中管理任務清單，透過 `signal()` 儲存資料，並提供唯讀 Signal 給其他元件使用。

`TodoPage` 負責目前的篩選狀態，透過 `computed()` 計算符合條件的任務。

子元件使用 `@Input` 接收資料，並以 `@Output` 傳遞使用者操作事件，降低元件之間的耦合。

### 資料流程

```mermaid
flowchart TD
    A["使用者操作"] --> B["Todo Components"]
    B --> C["TodoPage"]
    C --> D["TodoService"]
    D --> E["更新 Signals"]
    E --> F["儲存至 localStorage"]
    E --> G["Angular 響應式更新畫面"]
```

其中任務篩選屬於 TodoPage 的頁面狀態，不需要寫入 localStorage。

---

## 路由設計

| 路徑 | 說明 |
|---|---|
| `/` | 首頁（基礎頁面） |
| `/todos` | 待辦事項管理 |
| `/todos/:id` | 任務詳情 |
| `/settings` | 設定頁面（基礎頁面） |
| `/form-practice` | Reactive Forms 練習 |
| `**` | 404 頁面 |

---

## 開發過程與技術挑戰

### 1. 從單一元件調整為多元件架構

開發初期將任務操作集中在主要元件中。

隨著功能增加，逐步拆分為 TodoInput、TodoList、TodoItem、TodoFooter 等元件，使用 Input / Output 傳遞資料與事件，讓各元件負責明確的功能。

### 2. 將狀態管理移至 Service

為了讓不同頁面能共用任務資料，將新增、編輯、刪除及完成狀態等操作集中在 TodoService。

透過依賴注入取得共用 Service，讓元件主要負責使用者互動與畫面呈現。

### 3. 處理 localStorage 資料還原

localStorage 儲存的是字串，因此讀取資料時需要進行 JSON 解析與資料驗證。

實作時加入例外處理、資料型別驗證及 ID 唯一性檢查，避免不符合預期的資料直接進入應用程式狀態。

### 4. 同步篩選狀態與網址

使用 ActivatedRoute 讀取 Query Parameters，並透過 Router 將篩選條件反映到 URL。

讓使用者重新整理頁面或直接開啟指定篩選網址時，仍能取得對應的篩選狀態。

### 5. 加入表單驗證

透過 FormControl 與 Validators 管理輸入狀態，在新增任務前先驗證資料是否符合規則，避免無效內容進入任務清單。

---

## 安裝與執行

### 1. 複製專案

```bash
git clone https://github.com/zoe12378/Angular-TODO-Workspace.git
```

### 2. 進入專案資料夾

```bash
cd Angular-TODO-Workspace
```

### 3. 安裝套件

請先安裝與 Angular 22 相容的 Node.js 環境。

```bash
npm install
```

### 4. 啟動開發伺服器

```bash
npm start
```

開啟：

`http://localhost:4200/todos`

### 5. 建置專案

```bash
npm run build
```

---

## 專案說明

本專案為個人獨立實作的 Angular 前端作品，主要用於練習元件設計、狀態管理、路由、表單驗證與資料持久化。

目前 Todo 資料儲存在使用者瀏覽器的 localStorage，尚未串接正式後端資料庫。

部分路由頁面保留作為 Angular 功能練習與後續擴充使用。
