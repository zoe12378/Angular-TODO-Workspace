
export interface ApiTodo { // 定義 API 回傳的任務資料
  id: string; // 任務唯一識別碼
  thing: string; // 任務名稱
  completed: boolean; // 任務完成狀態
  notes?: string; // 【新增】任務備註
  dueDate?: string | null; // 【新增】截止日期，未設定時允許 null
} // 結束 API 任務模型

export type CreateTodoRequest = Omit<ApiTodo, 'id'>; // 【修改】新增任務時可包含備註和截止日期

export type UpdateTodoRequest = Partial<CreateTodoRequest>; // 【修改】允許 PATCH 更新部分欄位
