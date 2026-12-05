
import { Component, DestroyRef, inject, signal } from '@angular/core'; // 匯入 Angular 元件、生命週期和 Signals
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; // 匯入自動取消訂閱工具
import { catchError, finalize, of } from 'rxjs'; // 匯入 RxJS 操作工具
import { TodoApiService } from '../../@service/todo-api.service'; // 匯入 API Service
import { ApiTodo } from '../../@models/todo-api.model'; // 匯入 API 資料模型

@Component({ // 設定 Angular 元件
  selector: 'app-api-todos', // 定義元件選擇器
  standalone: true, // 使用 Standalone Component
  template: `
    <main>
      <h1>Todo API 測試</h1>

      <!-- 新增任務 -->
      <input
        #todoInput
        type="text"
        maxlength="20"
        placeholder="請輸入新任務"
        [disabled]="saving()"
        (keyup.enter)="addTodo(todoInput)"
      />

      <button
        type="button"
        [disabled]="saving() || loading()"
        (click)="addTodo(todoInput)"
      >
        {{ saving() ? '處理中...' : '新增任務' }}
      </button>

      <!-- 重新讀取任務 -->
      <button
        type="button"
        [disabled]="loading() || saving()"
        (click)="loadTodos()"
      >
        重新讀取
      </button>

      <!-- 【修改】錯誤訊息獨立顯示 -->
      @if (errorMessage()) {
        <p role="alert" style="color: red;">
          {{ errorMessage() }}
        </p>
      }

      <!-- 讀取狀態 -->
      @if (loading()) {
        <p>資料載入中...</p>
      } @else if (todos().length === 0) {
        <p>目前沒有任何任務</p>
      } @else {
        <ul>
          @for (todo of todos(); track todo.id) {
            <li>
              <!-- 任務名稱 -->
              <span>
                {{ todo.thing }}
              </span>

              <!-- 【新增】顯示完成狀態 -->
              <span>
                {{ todo.completed ? '✅ 已完成' : '⬜ 未完成' }}
              </span>

              <!-- 【新增】切換完成狀態 -->
              <button
                type="button"
                [disabled]="saving() || loading()"
                (click)="toggleCompleted(todo)"
              >
                {{ todo.completed ? '取消完成' : '完成' }}
              </button>

              <!-- 【新增】編輯任務 -->
              <button
                type="button"
                [disabled]="saving() || loading()"
                (click)="editTodo(todo)"
              >
                編輯
              </button>

              <!-- 【新增】刪除任務 -->
              <button
                type="button"
                [disabled]="saving() || loading()"
                (click)="deleteTodo(todo)"
              >
                刪除
              </button>
            </li>
          }
        </ul>
      }
    </main>
  ` // 結束 HTML 模板
}) // 結束元件設定
export class ApiTodos { // 建立 API Todo 元件

  private readonly api = inject(TodoApiService); // 注入 Todo API Service
  private readonly destroyRef = inject(DestroyRef); // 注入生命週期參考

  readonly todos = signal<ApiTodo[]>([]); // 儲存任務清單
  readonly loading = signal(false); // 控制讀取狀態
  readonly saving = signal(false); // 控制新增、修改和刪除狀態
  readonly errorMessage = signal(''); // 儲存操作錯誤訊息

  constructor() { // 元件建立時執行
    this.loadTodos(); // 初次載入任務清單
  } // 結束 constructor

  // ==============================
  // GET：讀取全部任務
  // ==============================

  loadTodos(): void { // 建立讀取任務方法

    if (this.loading() || this.saving()) return; // 避免重複或衝突的請求

    this.loading.set(true); // 開始載入
    this.errorMessage.set(''); // 清除舊錯誤

    this.api.getTodos().pipe( // 呼叫 GET /todos
      catchError(() => { // 捕捉 API 錯誤
        this.errorMessage.set('讀取失敗，請檢查 API 伺服器。'); // 顯示錯誤
        return of(null); // 使用 null 區分讀取失敗和空陣列
      }), // 結束 catchError
      finalize(() => this.loading.set(false)), // 請求結束後取消 Loading
      takeUntilDestroyed(this.destroyRef) // 元件銷毀時取消訂閱
    ).subscribe(data => { // 訂閱回傳資料
      if (data !== null) { // 確認請求成功
        this.todos.set(data); // 更新 Signal
      } // 結束判斷
    }); // 結束訂閱

  } // 結束 loadTodos

  // ==============================
  // POST：新增任務
  // ==============================

  addTodo(input: HTMLInputElement): void { // 建立新增任務方法

    const thing = input.value.trim(); // 清除任務名稱前後空白

    if (thing.length < 3 || thing.length > 20) { // 驗證字元長度
      this.errorMessage.set('任務名稱必須為 3～20 個字元。'); // 顯示錯誤
      return; // 停止執行
    } // 結束驗證

    if (this.saving() || this.loading()) return; // 避免重複送出

    this.saving.set(true); // 開始儲存
    this.errorMessage.set(''); // 清除舊錯誤

    this.api.createTodo({ // 發送 POST /todos
      thing: thing, // 傳送任務名稱
      completed: false // 新任務預設未完成
    }).pipe( // 串接 RxJS
      finalize(() => this.saving.set(false)), // 完成後恢復操作
      takeUntilDestroyed(this.destroyRef) // 元件銷毀時取消訂閱
    ).subscribe({ // 訂閱 API 結果

      next: createdTodo => { // 接收到新增成功的資料
        this.todos.update(list => [...list, createdTodo]); // 更新任務清單
        input.value = ''; // 清空輸入欄位
      }, // 結束成功處理

      error: () => { // API 新增失敗
        this.errorMessage.set('新增失敗，請稍後再試。'); // 顯示錯誤
      } // 結束錯誤處理

    }); // 結束訂閱

  } // 結束 addTodo

  // ==============================
  // 【新增】PATCH：切換完成狀態
  // ==============================

  toggleCompleted(todo: ApiTodo): void { // 接收要修改的任務

    if (this.saving() || this.loading()) return; // 避免操作衝突

    this.saving.set(true); // 開始處理
    this.errorMessage.set(''); // 清除舊錯誤

    this.api.updateTodo(todo.id, { // 發送 PATCH /todos/:id
      completed: !todo.completed // 將目前完成狀態反轉
    }).pipe( // 串接 RxJS
      finalize(() => this.saving.set(false)), // 請求結束後恢復按鈕
      takeUntilDestroyed(this.destroyRef) // 元件銷毀時取消訂閱
    ).subscribe({ // 訂閱 API 結果

      next: updatedTodo => { // API 修改成功
        this.todos.update(list => // 更新目前任務清單
          list.map(item => // 遍歷所有任務
            item.id === updatedTodo.id // 比較任務 ID
              ? updatedTodo // 相同 ID：使用 API 回傳的資料
              : item // 不同 ID：保留原本資料
          ) // 結束 map
        ); // 結束 Signal 更新
      }, // 結束成功處理

      error: () => { // API 修改失敗
        this.errorMessage.set('更新狀態失敗，請稍後再試。'); // 顯示錯誤
      } // 結束錯誤處理

    }); // 結束訂閱

  } // 結束 toggleCompleted

  // ==============================
  // 【新增】PATCH：編輯任務名稱
  // ==============================

  editTodo(todo: ApiTodo): void { // 接收要編輯的任務

    if (this.saving() || this.loading()) return; // 避免操作衝突

    const input = prompt('請輸入新的任務名稱：', todo.thing); // 暫時使用輸入對話框

    if (input === null) return; // 按下取消就停止執行

    const newThing = input.trim(); // 移除前後空白

    if (newThing.length < 3 || newThing.length > 20) { // 驗證長度
      this.errorMessage.set('任務名稱必須為 3～20 個字元。'); // 顯示錯誤
      return; // 停止執行
    } // 結束驗證

    if (newThing === todo.thing) return; // 沒有修改就不發送 API

    this.saving.set(true); // 開始處理
    this.errorMessage.set(''); // 清除舊錯誤

    this.api.updateTodo(todo.id, { // 發送 PATCH /todos/:id
      thing: newThing // 傳送新的任務名稱
    }).pipe( // 串接 RxJS
      finalize(() => this.saving.set(false)), // 請求結束後恢復操作
      takeUntilDestroyed(this.destroyRef) // 元件銷毀時取消訂閱
    ).subscribe({ // 訂閱 API 結果

      next: updatedTodo => { // API 修改成功
        this.todos.update(list => // 更新目前任務清單
          list.map(item => // 遍歷所有任務
            item.id === updatedTodo.id // 找到相同 ID
              ? updatedTodo // 使用 API 回傳的更新資料
              : item // 其他任務不變
          ) // 結束 map
        ); // 結束 Signal 更新
      }, // 結束成功處理

      error: () => { // API 修改失敗
        this.errorMessage.set('編輯任務失敗，請稍後再試。'); // 顯示錯誤
      } // 結束錯誤處理

    }); // 結束訂閱

  } // 結束 editTodo

  // ==============================
  // 【新增】DELETE：刪除任務
  // ==============================

  deleteTodo(todo: ApiTodo): void { // 接收要刪除的任務

    if (this.saving() || this.loading()) return; // 避免操作衝突

    const confirmed = confirm(`確定要刪除「${todo.thing}」嗎？`); // 詢問使用者

    if (!confirmed) return; // 使用者取消就停止

    this.saving.set(true); // 開始刪除
    this.errorMessage.set(''); // 清除舊錯誤

    this.api.deleteTodo(todo.id).pipe( // 發送 DELETE /todos/:id
      finalize(() => this.saving.set(false)), // 請求結束後恢復操作
      takeUntilDestroyed(this.destroyRef) // 元件銷毀時取消訂閱
    ).subscribe({ // 訂閱 API 結果

      next: () => { // API 刪除成功
        this.todos.update(list => // 更新目前清單
          list.filter(item => item.id !== todo.id) // 移除指定 ID
        ); // 結束 Signal 更新
      }, // 結束成功處理

      error: () => { // API 刪除失敗
        this.errorMessage.set('刪除任務失敗，請稍後再試。'); // 顯示錯誤
      } // 結束錯誤處理

    }); // 結束訂閱

  } // 結束 deleteTodo

} // 結束 ApiTodos 類別
