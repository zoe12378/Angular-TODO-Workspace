
import { ComponentFixture, TestBed } from '@angular/core/testing'; // 【新增】匯入 Angular 元件測試工具
import { TodoInput } from './todo-input'; // 【新增】匯入要測試的 TodoInput 元件

describe('TodoInput Component', () => { // 【新增】建立 TodoInput 測試群組

  let fixture: ComponentFixture<TodoInput>; // 【新增】保存元件測試容器
  let component: TodoInput; // 【新增】保存待測試的元件

  beforeEach(async () => { // 【新增】每個測試前建立新元件

    await TestBed.configureTestingModule({ // 【新增】建立 Angular 測試模組
      imports: [TodoInput] // 【新增】匯入 Standalone TodoInput 元件
    }).compileComponents(); // 【新增】編譯元件與 HTML 模板

    fixture = TestBed.createComponent(TodoInput); // 【新增】建立 TodoInput 元件
    component = fixture.componentInstance; // 【新增】取得元件實例

    fixture.componentRef.setInput('saving', false); // 【新增】設定初始狀態為未儲存
    fixture.componentRef.setInput('createdCount', 0); // 【新增】設定初始成功新增次數
    fixture.detectChanges(); // 【新增】執行第一次變更偵測

  }); // 結束 beforeEach

  it('任務名稱不足三個字元時不能新增', () => { // 【新增】驗證表單長度限制

    const emitted: string[] = []; // 【新增】保存新增事件內容
    component.addTodo.subscribe(value => emitted.push(value)); // 【新增】監聽新增事件

    component.taskName.setValue('Hi'); // 【新增】輸入不足三個字元的名稱
    component.onAdd(); // 【新增】嘗試送出任務

    expect(component.taskName.invalid).toBe(true); // 【新增】確認表單驗證失敗
    expect(emitted.length).toBe(0); // 【新增】確認沒有發出新增事件

  }); // 結束第一個測試

  it('有效任務名稱應移除前後空白後送出', () => { // 【新增】測試正常新增資料

    const emitted: string[] = []; // 【新增】保存新增事件
    component.addTodo.subscribe(value => emitted.push(value)); // 【新增】監聽任務新增

    component.taskName.setValue('  完成 Angular 作業  '); // 【新增】輸入含空白的任務名稱
    component.onAdd(); // 【新增】執行新增

    expect(emitted).toEqual(['完成 Angular 作業']); // 【新增】確認送出內容已去除空白
    expect(component.taskName.value).toBe('完成 Angular 作業'); // 【新增】確認輸入框內容已整理

  }); // 結束第二個測試

  it('API 儲存期間應停用輸入框與新增按鈕', () => { // 【新增】測試防重複提交

    fixture.componentRef.setInput('saving', true); // 【新增】模擬 API 開始儲存
    fixture.detectChanges(); // 【新增】更新元件與 DOM

    const element = fixture.nativeElement as HTMLElement; // 【新增】取得元件 HTML
    const input = element.querySelector('input') as HTMLInputElement; // 【新增】取得輸入框
    const button = element.querySelector('button.add-btn') as HTMLButtonElement; // 【新增】取得新增按鈕

    expect(component.taskName.disabled).toBe(true); // 【新增】確認 FormControl 已停用
    expect(input.disabled).toBe(true); // 【新增】確認實際 HTML 輸入框已停用
    expect(button.disabled).toBe(true); // 【新增】確認新增按鈕已停用

    const emitted: string[] = []; // 【新增】保存新增事件
    component.addTodo.subscribe(value => emitted.push(value)); // 【新增】監聽新增事件

    component.onAdd(); // 【新增】模擬儲存期間再次提交

    expect(emitted.length).toBe(0); // 【新增】確認沒有重複送出任務

  }); // 結束第三個測試

  it('API 儲存失敗後應恢復輸入框並保留內容', () => { // 【新增】測試失敗後的操作狀態

    component.taskName.setValue('準備面試作品'); // 【新增】輸入任務名稱

    fixture.componentRef.setInput('saving', true); // 【新增】模擬 API 請求開始
    fixture.detectChanges(); // 【新增】更新儲存中狀態

    fixture.componentRef.setInput('saving', false); // 【新增】模擬 API 請求結束
    fixture.detectChanges(); // 【新增】更新畫面狀態

    expect(component.taskName.enabled).toBe(true); // 【新增】確認輸入框恢復可編輯
    expect(component.taskName.value).toBe('準備面試作品'); // 【新增】確認原本輸入沒有被清空

  }); // 結束第四個測試

  it('只有 API 新增成功後才清空輸入內容', () => { // 【新增】測試成功事件處理

    component.taskName.setValue('完成 API 串接'); // 【新增】輸入任務名稱

    fixture.componentRef.setInput('saving', true); // 【新增】模擬 API 儲存開始
    fixture.detectChanges(); // 【新增】更新元件狀態

    expect(component.taskName.value).toBe('完成 API 串接'); // 【新增】儲存中不得清空內容

    fixture.componentRef.setInput('saving', false); // 【新增】模擬儲存結束
    fixture.detectChanges(); // 【新增】更新元件狀態

    expect(component.taskName.value).toBe('完成 API 串接'); // 【新增】僅結束儲存不得清空內容

    fixture.componentRef.setInput('createdCount', 1); // 【新增】模擬父元件確認 POST 成功
    fixture.detectChanges(); // 【新增】觸發 ngOnChanges

    expect(component.taskName.value).toBe(''); // 【新增】確認成功後才清空輸入框

  }); // 結束第五個測試

}); // 結束 TodoInput 測試群組
