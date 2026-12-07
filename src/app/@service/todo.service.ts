
import { Injectable, computed, inject, signal } from '@angular/core'; // 匯入 Angular Service 與 Signals
import { finalize, forkJoin } from 'rxjs'; // 【新增】匯入非同步請求處理工具
import { TODO } from '../@models/todo.model'; // 匯入前端 Todo 型別
import { ApiTodo } from '../@models/todo-api.model'; // 【新增】匯入 API 型別
import { TodoApiService } from './todo-api.service'; // 【新增】匯入 API Service

@Injectable({ // 宣告 Angular Service
  providedIn: 'root' // 讓整個應用程式共用同一個實例
}) // 結束裝飾器
export class TodoService { // 定義 TodoService

  private readonly api = inject(TodoApiService); // 【新增】取得 HTTP API Service

  private readonly _todoList = signal<TODO[]>([]); // 儲存前端任務清單
  readonly todoList = this._todoList.asReadonly(); // 對外提供唯讀任務清單

  readonly loading = signal(false); // 【新增】記錄是否正在讀取資料
  readonly saving = signal(false); // 【新增】記錄是否正在寫入資料

  readonly createdCount = signal(0); // 【新增】記錄成功新增任務的次數，供輸入元件判斷何時清空

  readonly errorMessage = signal(''); // 【新增】儲存錯誤訊息

  readonly allCompleted = computed(() => // 計算是否全部完成
    this._todoList().length > 0 && // 至少存在一筆任務
    this._todoList().every(todo => todo.completed) // 每筆任務都已完成
  ); // 結束 computed

  constructor() { // Service 建立時執行
    this.loadTodos(); // 【修改】改為從 REST API 載入資料
  } // 結束建構子

  
  private toTodo(data: ApiTodo): TODO { // 【修改】將 API 任務資料轉換為前端模型
    return { // 建立前端任務物件
      id: data.id, // 保留任務 ID
      thing: data.thing, // 保留任務名稱
      completed: data.completed, // 保留完成狀態
      editing: false, // 編輯狀態由前端管理
      notes: data.notes ?? '', // 【新增】讀取備註，舊資料沒有備註時使用空字串
      dueDate: data.dueDate ?? null // 【新增】讀取截止日期，舊資料沒有日期時使用 null
    }; // 結束回傳
  } // 結束 toTodo


  loadTodos(preserveError = false): void { // 【修改】允許重新同步資料時保留錯誤提示
    if (this.loading() || this.saving()) return; // 避免同時發出衝突請求

    this.loading.set(true); // 啟用讀取狀態
    if (!preserveError) { // 【修改】一般讀取才清除舊錯誤
      this.errorMessage.set(''); // 清除前一次錯誤
    } // 結束判斷

    this.api.getTodos().pipe( // 發送 GET /todos
      finalize(() => this.loading.set(false)) // 結束時關閉讀取狀態
    ).subscribe({ // 訂閱 API 回應
      next: data => { // 取得資料後執行
        this._todoList.set(data.map(todo => this.toTodo(todo))); // 轉換並更新 Signals
      }, // 結束成功處理
      error: () => { // 處理讀取失敗
        this.errorMessage.set('讀取任務失敗，請確認 API 伺服器。'); // 顯示錯誤
      } // 結束錯誤處理
    }); // 結束訂閱
  } // 結束 loadTodos

  add(value: string): void { // 【修改】新增任務
    const thing = value.trim(); // 移除前後空白
    if (thing.length < 3 || thing.length > 20) { // 驗證任務長度
      this.errorMessage.set('任務名稱必須為 3～20 個字元。'); // 顯示驗證訊息
      return; // 停止新增
    } // 結束驗證
    if (this.loading() || this.saving()) return; // 避免操作衝突

    this.saving.set(true); // 啟用儲存狀態
    this.errorMessage.set(''); // 清除錯誤

    this.api.createTodo({ thing, completed: false }).pipe( // 發送 POST /todos
      finalize(() => this.saving.set(false)) // 請求結束後恢復操作
    ).subscribe({ // 訂閱 API 回應
      next: created => { // API 成功新增任務後執行
        this._todoList.update(list => [...list, this.toTodo(created)]); // 保留：更新任務 Signal
        this.createdCount.update(count => count + 1); // 【新增】通知輸入元件本次新增成功
      }, // 結束成功處理
      error: () => { // 新增失敗
        this.errorMessage.set('新增失敗，請稍後再試。'); // 顯示錯誤
      } // 結束錯誤處理
    }); // 結束訂閱
  } // 結束 add

  update(id: string, newValue: string): void { // 【修改】編輯任務名稱
    const thing = newValue.trim(); // 清除前後空白
    if (thing.length < 3 || thing.length > 20) { // 驗證輸入
      this.errorMessage.set('任務名稱必須為 3～20 個字元。'); // 顯示驗證訊息
      return; // 停止修改
    } // 結束驗證
    if (this.loading() || this.saving()) return; // 避免操作衝突

    this.saving.set(true); // 開始儲存
    this.errorMessage.set(''); // 清除錯誤

    this.api.updateTodo(id, { thing }).pipe( // 發送 PATCH /todos/:id
      finalize(() => this.saving.set(false)) // 請求結束後恢復操作
    ).subscribe({ // 訂閱 API 回應
      next: updated => { // 修改成功
        this._todoList.update(list => // 更新 Signal
          list.map(todo => // 遍歷任務
            todo.id === id ? this.toTodo(updated) : todo // 只替換指定任務
          ) // 結束 map
        ); // 結束 Signal 更新
      }, // 結束成功處理
      error: () => { // 修改失敗
        this.errorMessage.set('修改任務失敗。'); // 顯示錯誤
      } // 結束錯誤處理
    }); // 結束訂閱
  } // 結束 update



  updateDetails(id: string, notes: string, dueDate: string | null): void { // 【新增】更新任務備註與截止日期

    if (this.loading() || this.saving()) return; // 【新增】載入或儲存期間禁止重複操作

    const target = this._todoList().find(todo => todo.id === id); // 【新增】尋找要修改的任務

    if (!target) { // 【新增】確認任務是否存在
      this.errorMessage.set('找不到指定任務。'); // 【新增】設定錯誤訊息
      return; // 【新增】停止操作
    } // 【新增】結束檢查

    const trimmedNotes = notes.trim(); // 【新增】移除備註前後空白

    if (trimmedNotes.length > 500) { // 【新增】限制備註最多 500 字元
      this.errorMessage.set('任務備註不可超過 500 個字元。'); // 【新增】顯示驗證錯誤
      return; // 【新增】停止操作
    } // 【新增】結束備註驗證

    if (dueDate !== null) { // 【新增】只有設定截止日期時才進行驗證
      const validFormat = /^\d{4}-\d{2}-\d{2}$/.test(dueDate); // 【新增】確認日期格式是 YYYY-MM-DD
      const date = new Date(`${dueDate}T00:00:00`); // 【新增】建立本地日期供驗證
      const validDate = validFormat && !Number.isNaN(date.getTime()) && // 【新增】確認日期可以解析
        date.getFullYear() === Number(dueDate.slice(0, 4)) && // 【新增】驗證年份一致
        date.getMonth() + 1 === Number(dueDate.slice(5, 7)) && // 【新增】驗證月份一致
        date.getDate() === Number(dueDate.slice(8, 10)); // 【新增】驗證日期一致

      if (!validDate) { // 【新增】日期無效時拒絕儲存
        this.errorMessage.set('請輸入有效的截止日期。'); // 【新增】顯示日期錯誤
        return; // 【新增】停止操作
      } // 【新增】結束日期驗證
    } // 【新增】結束日期檢查

    this.saving.set(true); // 【新增】開始儲存
    this.errorMessage.set(''); // 【新增】清除舊錯誤

    this.api.updateTodo(id, { // 【新增】使用既有 REST API 發送 PATCH
      notes: trimmedNotes, // 【新增】更新備註欄位
      dueDate // 【新增】更新截止日期欄位
    }).pipe( // 【新增】串接 RxJS 操作
      finalize(() => this.saving.set(false)) // 【新增】請求結束後恢復操作
    ).subscribe({ // 【新增】訂閱 API 回應
      next: updated => { // 【新增】API 成功時更新前端資料
        this._todoList.update(list => // 【新增】更新 Signal 清單
          list.map(todo => // 【新增】逐筆檢查
            todo.id === id ? this.toTodo(updated) : todo // 【新增】只替換更新成功的任務
          ) // 【新增】結束 map
        ); // 【新增】結束 Signal 更新
      }, // 【新增】結束成功處理
      error: () => { // 【新增】API 失敗時
        this.errorMessage.set('儲存任務詳情失敗，請稍後再試。'); // 【新增】顯示錯誤訊息
      } // 【新增】結束錯誤處理
    }); // 【新增】結束訂閱

  } // 【新增】結束 updateDetails



  changeCheckbox(id: string): void { // 【修改】切換完成狀態
    if (this.loading() || this.saving()) return; // 避免操作衝突

    const target = this._todoList().find(todo => todo.id === id); // 找出指定任務
    if (!target) return; // 找不到任務就停止

    this.saving.set(true); // 開始儲存
    this.errorMessage.set(''); // 清除錯誤

    this.api.updateTodo(id, { completed: !target.completed }).pipe( // 發送 PATCH
      finalize(() => this.saving.set(false)) // 請求結束後恢復操作
    ).subscribe({ // 訂閱 API 回應
      next: updated => { // API 修改成功
        this._todoList.update(list => // 更新 Signal
          list.map(todo => // 遍歷任務
            todo.id === id ? { ...todo, completed: updated.completed } : todo // 更新完成狀態
          ) // 結束 map
        ); // 結束 Signal 更新
      }, // 結束成功處理
      error: () => { // API 更新失敗
        this.errorMessage.set('更新完成狀態失敗。'); // 顯示錯誤
      } // 結束錯誤處理
    }); // 結束訂閱
  } // 結束 changeCheckbox

  delete(id: string): void { // 【修改】刪除指定任務
    if (this.loading() || this.saving()) return; // 避免操作衝突

    this.saving.set(true); // 開始刪除
    this.errorMessage.set(''); // 清除錯誤

    this.api.deleteTodo(id).pipe( // 發送 DELETE /todos/:id
      finalize(() => this.saving.set(false)) // 請求結束後恢復操作
    ).subscribe({ // 訂閱 API 回應
      next: () => { // 後端刪除成功
        this._todoList.update(list => list.filter(todo => todo.id !== id)); // 移除前端資料
      }, // 結束成功處理
      error: () => { // 後端刪除失敗
        this.errorMessage.set('刪除任務失敗。'); // 顯示錯誤
      } // 結束錯誤處理
    }); // 結束訂閱
  } // 結束 delete

  edit(id: string): void { // 切換為編輯模式
    if (this.loading() || this.saving()) return; // 操作中不開啟編輯

    this._todoList.update(list => // 更新前端 Signal
      list.map(todo => // 遍歷任務
        todo.id === id ? { ...todo, editing: true } : todo // 開啟指定任務編輯模式
      ) // 結束 map
    ); // 結束更新
  } // 結束 edit

  cancelUpdate(id: string): void { // 取消編輯模式
    this._todoList.update(list => // 更新前端資料
      list.map(todo => // 遍歷任務
        todo.id === id ? { ...todo, editing: false } : todo // 關閉指定任務編輯模式
      ) // 結束 map
    ); // 結束更新
  } // 結束 cancelUpdate

 
  private updateMany(ids: string[], completed: boolean): void { // 【修改】批次更新完成狀態
    if (this.loading() || this.saving() || ids.length === 0) return; // 避免空操作與重複操作

    this.saving.set(true); // 標記正在儲存資料
    this.errorMessage.set(''); // 清除前一次錯誤

    let shouldReload = false; // 【新增】記錄是否需要重新取得資料

    forkJoin( // 同時執行所有 PATCH 請求
      ids.map(id => this.api.updateTodo(id, { completed })) // 對每個 ID 發送 PATCH
    ).pipe( // 串接 RxJS 操作
      finalize(() => { // 【修改】所有請求結束或發生錯誤時執行
        this.saving.set(false); // 恢復操作狀態
        if (shouldReload) this.loadTodos(true); // 【修改】重新同步資料時保留批次操作失敗提示
      }) // 結束 finalize
    ).subscribe({ // 訂閱批次操作結果
      next: updatedList => { // 所有請求成功時
        const updatedIds = new Set(updatedList.map(todo => todo.id)); // 建立成功更新的 ID 集合
        this._todoList.update(list => // 更新 Signal
          list.map(todo => // 遍歷目前所有任務
            updatedIds.has(todo.id) // 如果這筆任務被更新
              ? { ...todo, completed } // 更新完成狀態
              : todo // 否則保留原狀
          ) // 結束 map
        ); // 結束 Signal 更新
      }, // 結束成功處理
      error: () => { // 任一 PATCH 失敗時
        shouldReload = true; // 【新增】要求重新取得後端最新資料
        this.errorMessage.set('批次更新部分失敗，正在重新同步資料。'); // 顯示錯誤
      } // 結束錯誤處理
    }); // 結束訂閱
  } // 結束 updateMany


  changeAllCheckbox(): void { // 【修改】全選或取消全選
    const completed = !this.allCompleted(); // 計算目標完成狀態
    const ids = this._todoList().filter(todo => todo.completed !== completed).map(todo => todo.id); // 只取得需要改變的任務
    this.updateMany(ids, completed); // 發送批次 PATCH 請求
  } // 結束 changeAllCheckbox

  
  private deleteMany(ids: string[]): void { // 【修改】批次刪除任務
    if (this.loading() || this.saving() || ids.length === 0) return; // 避免空操作或重複操作

    this.saving.set(true); // 開啟儲存狀態
    this.errorMessage.set(''); // 清除舊錯誤

    let shouldReload = false; // 【新增】記錄是否需要重新取得資料

    forkJoin( // 同時執行多筆刪除
      ids.map(id => this.api.deleteTodo(id)) // 對每個 ID 發送 DELETE
    ).pipe( // 串接 RxJS
      finalize(() => { // 【修改】批次請求結束後執行
        this.saving.set(false); // 關閉儲存狀態
        if (shouldReload) this.loadTodos(true); // 【修改】重新同步資料時保留批次操作失敗提示
      }) // 結束 finalize
    ).subscribe({ // 訂閱批次結果
      next: () => { // 全部刪除成功
        const deletedIds = new Set(ids); // 建立被刪除的 ID 集合
        this._todoList.update(list => // 更新目前任務清單
          list.filter(todo => !deletedIds.has(todo.id)) // 移除已刪除任務
        ); // 結束更新
      }, // 結束成功處理
      error: () => { // 任一 DELETE 失敗
        shouldReload = true; // 【新增】要求重新同步
        this.errorMessage.set('批次刪除部分失敗，正在重新同步資料。'); // 顯示錯誤
      } // 結束錯誤處理
    }); // 結束訂閱
  } // 結束 deleteMany


  deleteCompleted(): void { // 【修改】刪除全部已完成任務
    const ids = this._todoList().filter(todo => todo.completed).map(todo => todo.id); // 收集已完成的任務 ID
    this.deleteMany(ids); // 執行批次 DELETE
  } // 結束 deleteCompleted

  resetTodos(): void { // 【修改】重設全部任務
    const ids = this._todoList().map(todo => todo.id); // 取得所有任務 ID
    this.deleteMany(ids); // 執行批次刪除
  } // 結束 resetTodos

} // 結束 TodoService
