
import { Injectable } from '@angular/core'; // 匯入 Angular Service
import { defer, Observable, of } from 'rxjs'; // 匯入 RxJS Observable
import { ApiTodo, CreateTodoRequest, UpdateTodoRequest } from '../@models/todo-api.model'; // 匯入現有 API 型別

@Injectable({ // 宣告服務
  providedIn: 'root' // 讓 Angular 可以注入此 Service
}) // 結束裝飾器
export class LocalTodoService { // 定義展示用資料服務

  private readonly storageKey = 'angular-todo-demo-v1'; // localStorage 儲存鍵

  private readTodos(): ApiTodo[] { // 從瀏覽器讀取任務
    const raw = localStorage.getItem(this.storageKey); // 讀取儲存資料

    if (raw === null) return []; // 沒有資料時回傳空陣列

    const parsed: unknown = JSON.parse(raw); // 解析 JSON

    if (!Array.isArray(parsed)) { // 確認是否為陣列
      throw new Error('Todo 儲存資料格式錯誤'); // 資料格式錯誤
    } // 結束檢查

    const valid = parsed.every((item: unknown) => { // 逐筆驗證資料
      if (typeof item !== 'object' || item === null) return false; // 排除無效物件

      const todo = item as Record<string, unknown>; // 轉換為可檢查的資料

      return typeof todo['id'] === 'string' && // 確認 ID 型別
        typeof todo['thing'] === 'string' && // 確認名稱型別
        typeof todo['completed'] === 'boolean' && // 確認完成狀態型別
        (todo['notes'] === undefined || typeof todo['notes'] === 'string') && // 【新增】驗證可選備註
        (todo['dueDate'] === undefined || todo['dueDate'] === null || typeof todo['dueDate'] === 'string'); // 【新增】驗證可選日期
    }); // 結束逐筆驗證

    if (!valid) { // 檢查整體結果
      throw new Error('Todo 任務資料格式錯誤'); // 拒絕不合法資料
    } // 結束檢查

    return parsed as ApiTodo[]; // 回傳任務清單
  } // 結束讀取方法

  private writeTodos(todos: ApiTodo[]): void { // 儲存任務清單
    localStorage.setItem(this.storageKey, JSON.stringify(todos)); // 寫入瀏覽器儲存空間
  } // 結束儲存方法

  getTodos(): Observable<ApiTodo[]> { // 取得所有任務
    return defer(() => of(this.readTodos())); // 訂閱時才讀取資料
  } // 結束取得任務

  createTodo(data: CreateTodoRequest): Observable<ApiTodo> { // 新增任務
    return defer(() => { // 訂閱時執行新增

      const todos = this.readTodos(); // 讀取目前資料

      const created: ApiTodo = { // 建立新任務
        id: crypto.randomUUID(), // 產生唯一識別碼
        thing: data.thing, // 儲存任務名稱
        completed: data.completed, // 儲存完成狀態
        notes: data.notes ?? '', // 【新增】保留任務備註
        dueDate: data.dueDate ?? null // 【新增】保留截止日期
      }; // 結束新任務

      this.writeTodos([...todos, created]); // 儲存更新後的清單

      return of(created); // 回傳新增結果
    }); // 結束 Observable
  } // 結束新增方法

  updateTodo(id: string, data: UpdateTodoRequest): Observable<ApiTodo> { // 修改任務
    return defer(() => { // 訂閱時執行修改

      const todos = this.readTodos(); // 讀取任務清單

      const index = todos.findIndex(todo => todo.id === id); // 尋找指定任務

      if (index === -1) { // 找不到任務
        throw new Error('找不到指定任務'); // 回傳錯誤
      } // 結束檢查

      const updated: ApiTodo = { // 建立更新後資料
        ...todos[index], // 保留原有欄位
        ...data, // 【修改】支援備註、日期、名稱和完成狀態
        id // 確保 ID 不會改變
      }; // 結束更新物件

      todos[index] = updated; // 更新陣列內容

      this.writeTodos(todos); // 儲存到 localStorage

      return of(updated); // 回傳更新結果
    }); // 結束 Observable
  } // 結束修改方法

  deleteTodo(id: string): Observable<void> { // 刪除任務
    return defer(() => { // 訂閱時執行刪除

      const todos = this.readTodos(); // 取得任務資料

      const exists = todos.some(todo => todo.id === id); // 確認任務存在

      if (!exists) { // 不存在時
        throw new Error('找不到指定任務'); // 回傳錯誤
      } // 結束檢查

      this.writeTodos(todos.filter(todo => todo.id !== id)); // 移除並儲存

      return of(void 0); // 回傳成功結果
    }); // 結束 Observable
  } // 結束刪除方法

} // 結束 LocalTodoService
