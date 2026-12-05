
import { Component, computed, inject } from '@angular/core'; // 匯入 Angular 元件、computed 及依賴注入工具
import { toSignal } from '@angular/core/rxjs-interop'; // 【新增】將路由 Observable 轉換成 Signal
import { ActivatedRoute, RouterLink } from '@angular/router'; // 匯入路由資訊及 RouterLink
import { TodoService } from '../../@service/todo.service'; // 匯入任務管理 Service

@Component({ // 定義任務詳情元件
  selector: 'app-todo-detail', // 指定元件標籤
  imports: [RouterLink], // 註冊路由連結
  styleUrl: './todo-detail.css', // 指定 CSS 樣式
  templateUrl: './todo-detail.html', // 指定 HTML 模板
}) // 結束元件設定
export class TodoDetail { // 定義任務詳情頁

  private readonly route = inject(ActivatedRoute); // 取得目前的路由資訊
  private readonly todoService = inject(TodoService); // 取得共用任務 Service

  private readonly routeParams = toSignal(this.route.paramMap); // 【新增】持續監聽網址參數並轉換為 Signal

  readonly loading = this.todoService.loading; // 取得 API 載入狀態
  readonly errorMessage = this.todoService.errorMessage; // 取得 API 錯誤訊息

  readonly todo = computed(() => { // 【修改】同時追蹤路由參數與任務清單

    const id = this.routeParams()?.get('id'); // 【修改】從路由 Signal 取得最新任務 ID

    if (!id) return undefined; // 找不到有效 ID 時不顯示任務

    return this.todoService.todoList().find(item => item.id === id); // 根據最新 ID 尋找任務

  }); // 結束 computed

} // 結束 TodoDetail
