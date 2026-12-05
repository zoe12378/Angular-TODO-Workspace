
import { Component, EventEmitter, Input, Output } from '@angular/core'; // 匯入元件及事件工具
import { TodoItem } from '../todo-item/todo-item'; // 匯入單筆任務元件
import { TODO } from '../@models/todo.model'; // 匯入 Todo 型別

@Component({ // 設定元件
  imports: [TodoItem], // 使用 TodoItem 子元件
  selector: 'app-todo-list', // 元件選擇器
  styleUrl: './todo-list.css', // 樣式檔案
  templateUrl: './todo-list.html', // HTML 模板
}) // 結束設定
export class TodoList { // 定義 TodoList 類別

  @Input({ required: true }) todoList!: TODO[]; // 接收任務清單
  @Input() allCompleted = false; // 接收是否全部完成
  @Input() busy = false; // 【新增】父元件 API 處理期間，禁止修改任務

  @Output() toggleTodo = new EventEmitter<string>(); // 【修改】改為字串 ID
  @Output() deleteTodo = new EventEmitter<string>(); // 【修改】改為字串 ID
  @Output() changeAllCheckbox = new EventEmitter<void>(); // 全選事件
  @Output() updateTodo = new EventEmitter<{ id: string; value: string }>(); // 【修改】編輯事件使用字串 ID
  @Output() cancelUpdateTodo = new EventEmitter<string>(); // 【修改】取消編輯使用字串 ID
  @Output() editTodo = new EventEmitter<string>(); // 【修改】編輯模式使用字串 ID

  onToggle(id: string): void { // 【修改】接收字串 ID
    this.toggleTodo.emit(id); // 傳送切換狀態事件
  } // 結束方法

  onDelete(id: string): void { // 【修改】接收字串 ID
    this.deleteTodo.emit(id); // 傳送刪除事件
  } // 結束方法

  onChangeAllCheckbox(): void { // 全選事件
    this.changeAllCheckbox.emit(); // 通知父元件
  } // 結束方法

  onUpdate(id: string, value: string): void { // 【修改】接收字串 ID 與新名稱
    this.updateTodo.emit({ id, value }); // 傳送編輯資料
  } // 結束方法

  onCancelUpdate(id: string): void { // 【修改】取消編輯
    this.cancelUpdateTodo.emit(id); // 傳送任務 ID
  } // 結束方法

  onEdit(id: string): void { // 【修改】啟動編輯
    this.editTodo.emit(id); // 傳送任務 ID
  } // 結束方法

} // 結束類別
