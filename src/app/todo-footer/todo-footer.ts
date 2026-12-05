import { Component, EventEmitter, Input, Output } from '@angular/core';
import { todoStatus } from '../@models/todo.model';

@Component({
  selector: 'app-todo-footer',
  imports: [],
  templateUrl: './todo-footer.html',
  styleUrl: './todo-footer.css',
})
export class TodoFooter {
  todoStatus = todoStatus
  @Input({required:true}) nowStatus !: todoStatus;
  @Input({required:true}) completedCount !: number;
  @Input({required:true}) activeCount !: number;
  @Input() busy = false; // 【新增】接收 API 是否正在處理
  
  @Output() statusChange = new EventEmitter<todoStatus>();
  @Output() deleteCompleted = new EventEmitter<void>();
  @Output() resetTodos = new EventEmitter<void>();

  onStatusChange(status: todoStatus){
    this.statusChange.emit(status);
  }
  onDeleteCompleted(){
    this.deleteCompleted.emit();
  }
  onResetTodos(){
    const result = confirm('確定要重設所有任務嗎？');
    if(result){
      this.resetTodos.emit();
    }
  }

}
