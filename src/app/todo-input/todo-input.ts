import { Component, EventEmitter, Output } from '@angular/core';
import { Validators, FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-todo-input',
  imports: [ ReactiveFormsModule ],
  templateUrl: './todo-input.html',
  styleUrl: './todo-input.css',
})
export class TodoInput {
  @Output() addTodo = new EventEmitter<string>();
  taskName = new FormControl('',{ 
    nonNullable: true,
    validators:[
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(20)
    ] 
  });
  onAdd(){
    const value = this.taskName.value.trim();
    this.taskName.setValue(value);
    if(this.taskName.invalid){
      console.log("任務不可為空");
      return;
    }
    this.addTodo.emit(value);
    this.taskName.reset();
  }
}
