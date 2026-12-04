import { Component, signal, computed, inject } from '@angular/core';
import { TodoHeader } from '../../todo-header/todo-header';
import { TodoList } from '../../todo-list/todo-list';
import { todoStatus } from '../../@models/todo.model'
import { TodoFooter } from '../../todo-footer/todo-footer';
import { TodoInput } from '../../todo-input/todo-input';
import { TodoService } from '../../@service/todo.service';
import { Router,ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  imports: [TodoHeader,TodoList,TodoFooter,TodoInput],
  selector: 'app-todo-page',
  styleUrl: './todo-page.css',
  templateUrl: './todo-page.html',
})


export class TodoPage {
  title = 'TODO';
  nowStatus = signal<todoStatus>(todoStatus.All);
  todoStatus = todoStatus;
  private todoService = inject(TodoService);
  private todoList = this.todoService.todoList;
  allCompleted = this.todoService.allCompleted;
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
  constructor() {

    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const status = params.get('status') as todoStatus;
      if (status !== null && Object.values(todoStatus).includes(status)) {
        this.nowStatus.set(status);
      } else {
        this.nowStatus.set(todoStatus.All);
      }
    });
  } 
  
  filterTodoList = computed(()=> {
    switch(this.nowStatus()){
      case todoStatus.All:
        return this.todoList();
      case todoStatus.Active:
        return this.todoList().filter(item => !item.completed);
      case todoStatus.Completed:
        return this.todoList().filter(item => item.completed);
      default:
        return this.todoList();
    }
  });

  activeCount = computed(() =>
    this.todoList().filter(item => !item.completed).length
  );

  completedCount = computed(() =>
    this.todoList().filter(item => item.completed).length
  );
  
  resetTodos(){
    this.todoService.resetTodos();
  }


  changeAllCheckbox(){
    this.todoService.changeAllCheckbox();
  }

  changeCheckbox(id: number){
    this.todoService.changeCheckbox(id);
  }

  changeStatus(status: todoStatus){
    this.nowStatus.set(status);
    //切換網址
    this.router.navigate(['/todos'], { queryParams: { status } });
  }

  add(value: string){
    this.todoService.add(value);
  }

  update(id: number, newValue: string) {
    this.todoService.update(id,newValue);
  }

  cancelUpdate(id: number){
    this.todoService.cancelUpdate(id);
  }

  edit(id: number){
    this.todoService.edit(id);
  }

  delete(id: number){
    this.todoService.delete(id);
  }

  deleteCompleted(){
    this.todoService.deleteCompleted();
  }


}




