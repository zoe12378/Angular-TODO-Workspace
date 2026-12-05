// 【新增】定義 API 回傳的待辦事項資料
export interface ApiTodo {
  id: string; // API 資料的唯一識別碼
  thing: string; // 任務名稱
  completed: boolean; // 任務是否完成
}

// 【新增】定義新增任務時需要傳送的資料
export type CreateTodoRequest = Omit<ApiTodo, 'id'>;

// 【新增】定義更新任務時可以修改的欄位
export type UpdateTodoRequest = Partial<CreateTodoRequest>;
