
import { Component, EventEmitter, Input, Output } from '@angular/core'; // 匯入元件及事件工具
import { TODO } from '../@models/todo.model'; // 匯入 Todo 型別
import { RouterLink } from '@angular/router'; // 匯入 RouterLink

@Component({ // 設定單筆任務元件
  imports: [RouterLink], // 啟用路由連結
  selector: 'app-todo-item', // 元件選擇器
  styleUrl: './todo-item.css', // 樣式檔案
  templateUrl: './todo-item.html', // HTML 模板
}) // 結束設定
export class TodoItem { // 定義 TodoItem 類別

  @Input({ required: true }) todo!: TODO; // 接收單筆 Todo
  @Input() busy = false; // 【新增】接收目前是否正在執行 API 操作
  
  @Output() toggleTodo = new EventEmitter<string>(); // 【修改】切換狀態事件
  @Output() deleteTodo = new EventEmitter<string>(); // 【修改】刪除事件
  @Output() updateTodo = new EventEmitter<{ id: string; value: string }>(); // 【修改】更新事件
  @Output() cancelUpdateTodo = new EventEmitter<string>(); // 【修改】取消編輯事件
  @Output() editTodo = new EventEmitter<string>(); // 【修改】編輯事件

  onToggle(): void { // 使用者切換 Checkbox
    this.toggleTodo.emit(this.todo.id); // 傳送任務 ID
  } // 結束方法

  onDelete(): void { // 使用者按下刪除
    this.deleteTodo.emit(this.todo.id); // 傳送任務 ID
  } // 結束方法

  onUpdate(id: string, value: string): void { // 【修改】接收字串 ID
    this.updateTodo.emit({ id, value }); // 傳送更新內容
  } // 結束方法

  onCancelUpdate(): void { // 使用者取消編輯
    this.cancelUpdateTodo.emit(this.todo.id); // 傳送任務 ID
  } // 結束方法

  onEdit(): void { // 使用者開始編輯
    this.editTodo.emit(this.todo.id); // 傳送任務 ID
  } // 結束方法

} // 結束類別
