
import { Component, computed, effect, inject, signal, untracked } from '@angular/core'; // 【修改】加入 Signal、effect 與 untracked
import { toSignal } from '@angular/core/rxjs-interop'; // 匯入 Observable 轉 Signal 工具
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'; // 【新增】匯入 Reactive Forms
import { ActivatedRoute, RouterLink } from '@angular/router'; // 匯入路由功能
import { TodoService } from '../../@service/todo.service'; // 匯入 TodoService

@Component({ // 設定 Angular 元件
  selector: 'app-todo-detail', // 指定元件選擇器
  imports: [RouterLink, ReactiveFormsModule], // 【修改】加入 ReactiveFormsModule，修正 formGroup 錯誤
  styleUrl: './todo-detail.css', // 指定 CSS
  templateUrl: './todo-detail.html', // 指定 HTML
}) // 結束元件設定
export class TodoDetail { // 定義 Todo 詳情頁

  private readonly route = inject(ActivatedRoute); // 取得目前路由
  private readonly todoService = inject(TodoService); // 取得 Todo Service
  private readonly routeParams = toSignal(this.route.paramMap); // 監聽網址中的任務 ID

  readonly loading = this.todoService.loading; // 取得載入狀態
  readonly saving = this.todoService.saving; // 【新增】取得 API 儲存狀態
  readonly errorMessage = this.todoService.errorMessage; // 取得錯誤訊息

  readonly isEditing = signal(false); // 【新增】控制編輯模式

  private readonly pending = signal<{ id: string; notes: string; dueDate: string | null } | null>(null); // 【新增】記錄等待確認的儲存資料

  readonly todo = computed(() => { // 根據目前路由取得任務
    const id = this.routeParams()?.get('id'); // 取得網址 ID
    if (!id) return undefined; // 沒有 ID 時返回 undefined
    return this.todoService.todoList().find(item => item.id === id); // 找出對應任務
  }); // 結束 computed

  readonly detailForm = new FormGroup({ // 【新增】建立編輯表單
    notes: new FormControl('', { // 【新增】備註欄位
      nonNullable: true, // 【新增】不允許 null
      validators: [Validators.maxLength(500)] // 【新增】限制備註最多 500 字元
    }), // 【新增】結束備註欄位
    dueDate: new FormControl('', { // 【新增】截止日期欄位
      nonNullable: true, // 【新增】空值使用空字串
      validators: [Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)] // 【新增】驗證日期格式
    }) // 【新增】結束截止日期欄位
  }); // 【新增】結束表單設定

  constructor() { // 【新增】建立資料同步機制

    effect(() => { // 【新增】任務資料變化時同步表單
      const current = this.todo(); // 【新增】取得目前任務

      if (!current || untracked(this.isEditing)) return; // 【新增】沒有資料或正在編輯時不覆蓋表單

      this.detailForm.setValue({ // 【新增】將任務內容填入表單
        notes: current.notes ?? '', // 【新增】填入備註
        dueDate: current.dueDate ?? '' // 【新增】填入截止日期
      }, { emitEvent: false }); // 【新增】不觸發額外表單事件
    }); // 【新增】結束同步 effect

    effect(() => { // 【新增】監聽儲存成功狀態
      const expected = this.pending(); // 【新增】取得待儲存資料
      const current = this.todo(); // 【新增】取得最新任務
      const busy = this.saving(); // 【新增】取得儲存狀態
      const error = this.errorMessage(); // 【新增】取得 API 錯誤訊息

      if (!expected || busy || error) return; // 【新增】儲存中或發生錯誤時不結束編輯
      if (!current || current.id !== expected.id) return; // 【新增】確認仍是同一筆任務
      if ((current.notes ?? '') !== expected.notes) return; // 【新增】確認備註已更新
      if ((current.dueDate ?? null) !== expected.dueDate) return; // 【新增】確認日期已更新

      this.pending.set(null); // 【新增】清除等待中的資料
      this.isEditing.set(false); // 【新增】儲存成功後關閉編輯模式
    }); // 【新增】結束儲存監聽

  } // 【新增】結束建構子

  startEditing(): void { // 【新增】開始編輯詳情
    const current = this.todo(); // 【新增】取得目前任務

    if (!current || this.loading() || this.saving()) return; // 【新增】阻止無效操作

    this.pending.set(null); // 【新增】清除上一次儲存狀態

    this.detailForm.reset({ // 【新增】重設表單內容
      notes: current.notes ?? '', // 【新增】填入目前備註
      dueDate: current.dueDate ?? '' // 【新增】填入目前日期
    }); // 【新增】結束表單重設

    this.isEditing.set(true); // 【新增】進入編輯模式
  } // 【新增】結束 startEditing

  cancelEditing(): void { // 【新增】取消編輯
    if (this.saving()) return; // 【新增】儲存中禁止取消
    this.pending.set(null); // 【新增】清除待儲存內容
    this.isEditing.set(false); // 【新增】返回詳情顯示模式
  } // 【新增】結束 cancelEditing

  saveDetails(): void { // 【新增】儲存備註和截止日期
    const current = this.todo(); // 【新增】取得目前任務

    if (!current || !this.isEditing() || this.loading() || this.saving()) return; // 【新增】避免重複提交

    if (this.detailForm.invalid) { // 【新增】確認表單驗證結果
      this.detailForm.markAllAsTouched(); // 【新增】顯示欄位錯誤
      return; // 【新增】停止提交
    } // 【新增】結束驗證

    const notes = this.detailForm.controls.notes.value.trim(); // 【新增】取得並整理備註
    const rawDate = this.detailForm.controls.dueDate.value; // 【新增】取得日期
    const dueDate = rawDate === '' ? null : rawDate; // 【新增】未設定日期時使用 null

    this.pending.set({ id: current.id, notes, dueDate }); // 【新增】記錄預期儲存內容
    this.todoService.updateDetails(current.id, notes, dueDate); // 【新增】呼叫 TodoService 發送 PATCH
  } // 【新增】結束 saveDetails

} // 結束 TodoDetail 類別
