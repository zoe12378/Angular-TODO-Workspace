
import { Component, signal, computed, inject } from '@angular/core'; // 匯入 Angular 元件、Signals 與依賴注入
import { TodoHeader } from '../../todo-header/todo-header'; // 匯入標題元件
import { TodoList } from '../../todo-list/todo-list'; // 匯入任務清單元件
import { todoStatus } from '../../@models/todo.model'; // 匯入篩選狀態型別
import { TodoFooter } from '../../todo-footer/todo-footer'; // 匯入底部統計元件
import { TodoInput } from '../../todo-input/todo-input'; // 匯入新增任務元件
import { TodoService } from '../../@service/todo.service'; // 匯入任務 Service
import { Router, ActivatedRoute } from '@angular/router'; // 匯入路由工具
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; // 匯入取消訂閱工具

@Component({ // 定義 Todo 頁面
  imports: [TodoHeader, TodoList, TodoFooter, TodoInput], // 註冊子元件
  selector: 'app-todo-page', // 元件選擇器
  styleUrl: './todo-page.css', // 樣式檔案
  templateUrl: './todo-page.html', // HTML 模板
}) // 結束元件設定
export class TodoPage { // 定義 TodoPage 類別

  title = 'TODO'; // 頁面標題
  nowStatus = signal<todoStatus>(todoStatus.All); // 儲存目前篩選狀態
  todoStatus = todoStatus; // 提供篩選列舉給模板使用

  private readonly todoService = inject(TodoService); // 注入共用 TodoService
  private readonly todoList = this.todoService.todoList; // 取得唯讀任務清單
  private readonly router = inject(Router); // 注入 Router
  private readonly route = inject(ActivatedRoute); // 注入目前路由資訊

  readonly allCompleted = this.todoService.allCompleted; // 全選完成狀態
  readonly loading = this.todoService.loading; // 【新增】讀取狀態
  readonly saving = this.todoService.saving; // 【新增】儲存狀態

  readonly createdCount = this.todoService.createdCount; // 【新增】將成功新增次數提供給輸入元件

  readonly errorMessage = this.todoService.errorMessage; // 【新增】錯誤訊息

  constructor() { // 建立頁面時訂閱網址參數
    this.route.queryParamMap.pipe( // 讀取 Query Parameters
      takeUntilDestroyed() // 頁面銷毀時取消訂閱
    ).subscribe(params => { // 訂閱網址變化
      const status = params.get('status') as todoStatus; // 取得篩選條件
      if (status !== null && Object.values(todoStatus).includes(status)) { // 驗證參數是否有效
        this.nowStatus.set(status); // 設定指定篩選狀態
      } else { // 參數不存在或不正確
        this.nowStatus.set(todoStatus.All); // 使用全部任務模式
      } // 結束判斷
    }); // 結束訂閱
  } // 結束建構子

  readonly filterTodoList = computed(() => { // 計算篩選後的任務
    switch (this.nowStatus()) { // 根據篩選條件
      case todoStatus.All: // 全部任務
        return this.todoList(); // 回傳全部清單
      case todoStatus.Active: // 未完成任務
        return this.todoList().filter(item => !item.completed); // 篩選未完成
      case todoStatus.Completed: // 已完成任務
        return this.todoList().filter(item => item.completed); // 篩選已完成
      default: // 預設情況
        return this.todoList(); // 回傳全部任務
    } // 結束 switch
  }); // 結束 computed

  readonly activeCount = computed(() => // 計算未完成任務數
    this.todoList().filter(item => !item.completed).length // 統計未完成數量
  ); // 結束 computed

  readonly completedCount = computed(() => // 計算已完成任務數
    this.todoList().filter(item => item.completed).length // 統計已完成數量
  ); // 結束 computed

  reload(): void { // 【新增】手動重新讀取資料
    this.todoService.loadTodos(); // 呼叫 GET API
  } // 結束 reload

  resetTodos(): void { // 重設全部任務
    this.todoService.resetTodos(); // 呼叫 Service 批次刪除
  } // 結束方法

  changeAllCheckbox(): void { // 切換全選狀態
    this.todoService.changeAllCheckbox(); // 呼叫 Service
  } // 結束方法

  changeCheckbox(id: string): void { // 【修改】字串 ID
    this.todoService.changeCheckbox(id); // 呼叫 Service
  } // 結束方法

  changeStatus(status: todoStatus): void { // 改變篩選條件
    this.nowStatus.set(status); // 更新 Signal
    this.router.navigate(['/todos'], { queryParams: { status } }); // 同步網址
  } // 結束方法

  add(value: string): void { // 新增任務
    this.todoService.add(value); // 呼叫 POST API
  } // 結束方法

  update(id: string, newValue: string): void { // 【修改】編輯任務
    this.todoService.update(id, newValue); // 呼叫 PATCH API
  } // 結束方法

  cancelUpdate(id: string): void { // 【修改】取消編輯
    this.todoService.cancelUpdate(id); // 呼叫 Service
  } // 結束方法

  edit(id: string): void { // 【修改】開啟編輯模式
    this.todoService.edit(id); // 呼叫 Service
  } // 結束方法

  delete(id: string): void { // 【修改】刪除任務
    this.todoService.delete(id); // 呼叫 DELETE API
  } // 結束方法

  deleteCompleted(): void { // 刪除全部已完成任務
    this.todoService.deleteCompleted(); // 呼叫 Service
  } // 結束方法

} // 結束 TodoPage 類別
