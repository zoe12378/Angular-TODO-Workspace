
import { Component, computed, inject } from '@angular/core'; // 【修改】加入 computed
import { ActivatedRoute, RouterLink } from '@angular/router'; // 匯入路由工具
import { TodoService } from '../../@service/todo.service'; // 匯入任務 Service

@Component({ // 設定任務詳情頁
  imports: [RouterLink], // 註冊 RouterLink
  selector: 'app-todo-detail', // 元件選擇器
  styleUrl: './todo-detail.css', // 樣式檔案
  templateUrl: './todo-detail.html', // HTML 模板
}) // 結束元件設定
export class TodoDetail { // 定義 TodoDetail 類別

  private readonly route = inject(ActivatedRoute); // 取得目前路由
  private readonly todoService = inject(TodoService); // 取得共用 Service

  readonly loading = this.todoService.loading; // 【新增】取得 API 載入狀態
  readonly errorMessage = this.todoService.errorMessage; // 【新增】取得 API 錯誤訊息

  readonly todo = computed(() => { // 【修改】使用 computed 自動追蹤任務變化
    const id = this.route.snapshot.paramMap.get('id'); // 取得網址中的任務 ID
    if (id === null) return undefined; // 沒有 ID 就回傳 undefined
    return this.todoService.todoList().find(item => item.id === id); // 用字串 ID 尋找任務
  }); // 結束 computed

} // 結束類別
