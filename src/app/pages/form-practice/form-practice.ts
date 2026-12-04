import { Component } from '@angular/core';
import { FormGroup,FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-form-practice',
  imports: [ ReactiveFormsModule, JsonPipe ],
  templateUrl: './form-practice.html',
  styleUrl: './form-practice.css',
})
export class FormPractice {

  constructor() {
    this.todoForm.valueChanges
    .pipe(takeUntilDestroyed())
    .subscribe(value => {
      console.log(value);
    });
  }
  todoForm = new FormGroup({
    // 任務名稱
    thing: new FormControl('',{ nonNullable: true }),

    // 完成狀態
    completed: new FormControl(false,{ nonNullable: true }),
  });
  setExample() {
    this.todoForm.setValue({
      thing: '學習 Reactive Forms',
      completed: true
    });
  }

  clearTask() {
    this.todoForm.reset();
  }

  updateTaskName() {
    this.todoForm.patchValue({
      thing: '完成 Angular 練習'
    });
  }
}
