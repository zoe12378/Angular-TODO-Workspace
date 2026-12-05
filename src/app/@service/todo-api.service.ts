
import { Injectable, inject } from '@angular/core'; // 匯入 Angular 依賴注入工具
import { HttpClient } from '@angular/common/http'; // 匯入 HTTP 客戶端
import { Observable } from 'rxjs'; // 匯入 RxJS Observable 型別
import { environment } from '../../environments/environment'; // 【新增】匯入 API 環境設定

import { // 匯入 API 資料模型
  ApiTodo, // 定義 API 回傳的 Todo 資料
  CreateTodoRequest, // 定義新增任務請求
  UpdateTodoRequest // 定義更新任務請求
} from '../@models/todo-api.model'; // 指定模型路徑

@Injectable({ // 宣告 Angular Service
  providedIn: 'root' // 在整個應用程式共用
}) // 結束裝飾器
export class TodoApiService { // 定義 TodoApiService 類別

  private readonly http = inject(HttpClient); // 注入 HTTP 客戶端

  private readonly apiUrl = `${environment.apiBaseUrl}/todos`; // 【修改】從環境設定取得 API 網址

  getTodos(): Observable<ApiTodo[]> { // GET：取得全部任務
    return this.http.get<ApiTodo[]>(this.apiUrl); // 發送 GET HTTP 請求
  } // 結束 getTodos

  createTodo(data: CreateTodoRequest): Observable<ApiTodo> { // POST：新增任務
    return this.http.post<ApiTodo>(this.apiUrl, data); // 發送 POST HTTP 請求
  } // 結束 createTodo

  updateTodo(id: string, data: UpdateTodoRequest): Observable<ApiTodo> { // PATCH：更新任務
    return this.http.patch<ApiTodo>( // 發送 PATCH HTTP 請求
      `${this.apiUrl}/${encodeURIComponent(id)}`, // 指定要更新的任務 ID
      data // 傳送修改資料
    ); // 結束 HTTP 呼叫
  } // 結束 updateTodo

  deleteTodo(id: string): Observable<void> { // DELETE：刪除任務
    return this.http.delete<void>( // 發送 DELETE HTTP 請求
      `${this.apiUrl}/${encodeURIComponent(id)}` // 指定要刪除的任務 ID
    ); // 結束 HTTP 呼叫
  } // 結束 deleteTodo

} // 結束 TodoApiService
