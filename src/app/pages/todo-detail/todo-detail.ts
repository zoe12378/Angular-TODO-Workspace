// 取得 Angular 依賴的工具
import { Component, inject } from '@angular/core';

// 取得目前的路由資訊
import { ActivatedRoute, RouterLink } from '@angular/router';

// 匯入我們第三週建立的 TodoService
import { TodoService } from '../../@service/todo.service';

// 匯入 TODO 型別
import { TODO } from '../../@models/todo.model';

@Component({
  imports: [RouterLink],
  selector: 'app-todo-detail',
  styleUrl: './todo-detail.css',
  templateUrl: './todo-detail.html',
})
export class TodoDetail {

  constructor() {
    this.loadTodo();
  }

  // 取得目前路由的資訊
  private route = inject(ActivatedRoute);

  // 取得共用的 Todo 資料
  private todoService = inject(TodoService);

  todo: TODO | undefined;

  loadTodo(){
    // 取得目前的 Todo ID
    const todoId = this.route.snapshot.paramMap.get('id');
    if(todoId === null) {
      this.todo = undefined;
      return;
    }
    const NumberTodoId = Number(todoId);
    const isValidId = Number.isSafeInteger(NumberTodoId)
      && NumberTodoId > 0;
    if(!isValidId) {
      this.todo = undefined;
    }else{
      this.todo = this.todoService.todoList().find(item => 
        item.id === NumberTodoId);
    }
  }
}
