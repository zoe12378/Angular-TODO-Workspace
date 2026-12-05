
import { Injectable, inject } from '@angular/core'; // 匯入依賴注入工具
import { HttpClient } from '@angular/common/http'; // 【新增】匯入 HTTP 客戶端
import { Observable } from 'rxjs'; // 【新增】匯入 Observable 型別

// 【新增】匯入 API 資料模型
import {
  ApiTodo,
  CreateTodoRequest,
  UpdateTodoRequest
} from '../@models/todo-api.model';

// 【新增】將 API Service 註冊到根層級
@Injectable({
  providedIn: 'root'
})
export class TodoApiService {

  // 【新增】注入 HttpClient
  private readonly http = inject(HttpClient);

  // 【新增】集中管理 API 網址
  private readonly apiUrl = 'http://localhost:3000/todos';

  // 【新增】GET：讀取全部任務
  getTodos(): Observable<ApiTodo[]> {
    return this.http.get<ApiTodo[]>(this.apiUrl);
  }

  // 【新增】POST：新增任務
  createTodo(data: CreateTodoRequest): Observable<ApiTodo> {
    return this.http.post<ApiTodo>(this.apiUrl, data);
  }

  // 【新增】PATCH：部分更新任務
  updateTodo(
    id: string,
    data: UpdateTodoRequest
  ): Observable<ApiTodo> {
    return this.http.patch<ApiTodo>(
      `${this.apiUrl}/${encodeURIComponent(id)}`,
      data
    );
  }

  // 【新增】DELETE：刪除指定任務
  deleteTodo(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${encodeURIComponent(id)}`
    );
  }
}
