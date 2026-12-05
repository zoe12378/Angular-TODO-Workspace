
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core'; // 【修改】增加 Input、OnChanges、SimpleChanges
import { Validators, FormControl, ReactiveFormsModule } from '@angular/forms'; // 匯入 Reactive Forms

@Component({ // 定義 TodoInput 元件
  selector: 'app-todo-input', // 元件選擇器
  imports: [ReactiveFormsModule], // 註冊 Reactive Forms
  templateUrl: './todo-input.html', // 使用既有 HTML
  styleUrl: './todo-input.css', // 使用既有 CSS
}) // 結束元件設定
export class TodoInput implements OnChanges { // 【修改】實作 OnChanges 生命週期

  @Output() addTodo = new EventEmitter<string>(); // 將新增任務事件傳給父元件

  @Input() saving = false; // 【新增】接收父元件的 API 儲存狀態
  @Input() createdCount = 0; // 【新增】接收成功新增任務的次數

  taskName = new FormControl('', { // 建立任務名稱表單
    nonNullable: true, // 表單值不允許 null
    validators: [ // 設定驗證規則
      Validators.required, // 必填
      Validators.minLength(3), // 至少 3 個字元
      Validators.maxLength(20) // 最多 20 個字元
    ] // 結束驗證規則
  }); // 結束 FormControl

  ngOnChanges(changes: SimpleChanges): void { // 【新增】監聽父元件傳入的值
    const change = changes['createdCount']; // 取得成功次數的變動資訊
    if (change && !change.firstChange) { // 只處理初始化之後的成功事件
      this.taskName.reset(); // 【新增】API 成功時才清空輸入框
    } // 結束判斷
  } // 結束 ngOnChanges

  onAdd(): void { // 使用者按下新增時執行
    if (this.saving) return; // 【新增】儲存中禁止重複提交

    const value = this.taskName.value.trim(); // 移除前後空白
    this.taskName.setValue(value); // 將整理後的內容顯示在輸入框

    if (this.taskName.invalid) { // 檢查表單驗證是否失敗
      this.taskName.markAsTouched(); // 【新增】標記為已操作
      return; // 驗證失敗就不發送事件
    } // 結束驗證

    this.addTodo.emit(value); // 將任務名稱傳給父元件
    // 【修改】此處不再 reset，等待 API 成功後再清空
  } // 結束 onAdd

} // 結束類別
