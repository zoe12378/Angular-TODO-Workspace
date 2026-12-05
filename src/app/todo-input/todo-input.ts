
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core'; // 匯入 Angular 元件、事件、輸入屬性及生命週期工具
import { Validators, FormControl, ReactiveFormsModule } from '@angular/forms'; // 匯入 Reactive Forms 工具

@Component({ // 宣告 Angular 元件
  selector: 'app-todo-input', // 設定元件標籤
  imports: [ReactiveFormsModule], // 註冊 Reactive Forms 模組
  templateUrl: './todo-input.html', // 指定 HTML 模板
  styleUrl: './todo-input.css', // 指定 CSS 樣式
}) // 結束元件設定
export class TodoInput implements OnChanges { // 定義元件並實作輸入屬性變化監聽

  @Output() addTodo = new EventEmitter<string>(); // 向父元件發送新增任務事件
  @Input() saving = false; // 接收 API 是否正在儲存
  @Input() createdCount = 0; // 接收已成功新增任務的次數

  taskName = new FormControl('', { // 建立任務輸入欄位
    nonNullable: true, // 確保表單值不會是 null
    validators: [ // 設定表單驗證規則
      Validators.required, // 任務名稱必填
      Validators.minLength(3), // 最少三個字元
      Validators.maxLength(20) // 最多二十個字元
    ] // 結束驗證規則
  }); // 完成表單欄位建立

  ngOnChanges(changes: SimpleChanges): void { // 監聽父元件傳入的屬性變化

    if (changes['saving']) { // 【新增】當 API 儲存狀態發生變化時
      if (this.saving) { // 【新增】判斷目前是否正在儲存
        this.taskName.disable({ emitEvent: false }); // 【新增】儲存期間停用輸入框
      } else { // 【新增】當 API 已結束儲存
        this.taskName.enable({ emitEvent: false }); // 【新增】恢復輸入框操作
      } // 【新增】結束儲存狀態判斷
    } // 【新增】結束 saving 變化處理

    const change = changes['createdCount']; // 取得成功新增次數的變化

    if (change && !change.firstChange && change.currentValue > change.previousValue) { // 【修改】只有成功次數增加才清空欄位
      this.taskName.reset(); // API 新增成功後清空輸入內容
    } // 結束成功新增判斷

  } // 結束 ngOnChanges

  onAdd(): void { // 處理新增任務操作

    if (this.saving || this.taskName.disabled) return; // 【修改】API 儲存中或輸入框停用時禁止送出

    const value = this.taskName.value.trim(); // 去除任務名稱前後空白
    this.taskName.setValue(value); // 更新輸入框內容

    if (this.taskName.invalid) { // 檢查是否違反表單驗證規則
      this.taskName.markAsTouched(); // 標記使用者已操作表單
      return; // 無效資料不送出
    } // 結束表單驗證

    this.addTodo.emit(value); // 通知父元件發送新增 API 請求

  } // 結束 onAdd

} // 結束 TodoInput 元件
