
import { signal } from '@angular/core'; // 匯入 Signal 工具
import { TestBed } from '@angular/core/testing'; // 匯入 Angular 測試工具
import { ActivatedRoute, convertToParamMap, ParamMap, provideRouter } from '@angular/router'; // 匯入路由測試工具
import { BehaviorSubject } from 'rxjs'; // 匯入可控制的路由參數串流
import { vi } from 'vitest'; // 【新增】匯入 Vitest 模擬工具
import { TodoService } from '../../@service/todo.service'; // 匯入任務 Service
import { TodoDetail } from './todo-detail'; // 匯入詳情元件

describe('TodoDetail', () => { // 定義詳情頁測試群組

  it('切換任務 ID 時應更新詳情內容', async () => { // 保留原本的路由測試

    const paramMap$ = new BehaviorSubject<ParamMap>(convertToParamMap({ id: '1' })); // 建立初始任務 ID

    const todoList = signal([ // 建立模擬任務清單
      { id: '1', thing: '第一筆任務', completed: false, editing: false, notes: '', dueDate: null }, // 【修改】補齊新增欄位
      { id: '2', thing: '第二筆任務', completed: true, editing: false, notes: '', dueDate: null } // 【修改】補齊新增欄位
    ]); // 結束模擬資料

    await TestBed.configureTestingModule({ // 建立測試環境
      imports: [TodoDetail], // 匯入詳情元件
      providers: [ // 設定測試依賴
        provideRouter([]), // 提供 Router
        { // 建立路由模擬
          provide: ActivatedRoute, // 指定路由服務
          useValue: { paramMap: paramMap$.asObservable() } // 使用可變動的路由參數
        }, // 結束路由模擬
        { // 建立 Service 模擬
          provide: TodoService, // 指定任務 Service
          useValue: { // 提供模擬資料與方法
            todoList, // 模擬任務清單
            loading: signal(false), // 模擬載入完成
            saving: signal(false), // 【新增】模擬儲存狀態
            errorMessage: signal(''), // 模擬無錯誤
            updateDetails: vi.fn() // 【新增】模擬詳情儲存方法
          } // 結束模擬內容
        } // 結束 Service 模擬
      ] // 結束 providers
    }).compileComponents(); // 編譯測試元件

    const fixture = TestBed.createComponent(TodoDetail); // 建立詳情元件
    fixture.detectChanges(); // 更新第一次畫面

    expect(fixture.nativeElement.textContent).toContain('第一筆任務'); // 確認顯示第一筆任務

    paramMap$.next(convertToParamMap({ id: '2' })); // 模擬切換至第二筆任務
    fixture.detectChanges(); // 更新畫面

    expect(fixture.nativeElement.textContent).toContain('第二筆任務'); // 確認顯示第二筆任務
    expect(fixture.nativeElement.textContent).not.toContain('第一筆任務'); // 確認原任務已消失

    paramMap$.complete(); // 結束路由串流

  }); // 結束路由測試

  it('編輯備註與日期時應呼叫 updateDetails', async () => { // 【新增】測試詳情表單送出

    const paramMap$ = new BehaviorSubject<ParamMap>(convertToParamMap({ id: '1' })); // 【新增】建立任務 ID

    const todoList = signal([ // 【新增】建立一筆任務
      { id: '1', thing: '測試任務', completed: false, editing: false, notes: '', dueDate: null } // 【新增】初始資料
    ]); // 【新增】結束任務清單

    const updateDetails = vi.fn(); // 【新增】建立 PATCH 操作模擬

    await TestBed.configureTestingModule({ // 【新增】設定測試環境
      imports: [TodoDetail], // 【新增】匯入待測試元件
      providers: [ // 【新增】設定依賴
        provideRouter([]), // 【新增】註冊 Router
        { provide: ActivatedRoute, useValue: { paramMap: paramMap$.asObservable() } }, // 【新增】模擬路由參數
        { // 【新增】模擬 TodoService
          provide: TodoService, // 【新增】指定服務
          useValue: { // 【新增】建立模擬實例
            todoList, // 【新增】模擬任務 Signal
            loading: signal(false), // 【新增】模擬載入完成
            saving: signal(false), // 【新增】模擬儲存狀態
            errorMessage: signal(''), // 【新增】模擬沒有錯誤
            updateDetails // 【新增】追蹤更新方法呼叫
          } // 【新增】結束模擬內容
        } // 【新增】結束 Service 模擬
      ] // 【新增】結束 providers
    }).compileComponents(); // 【新增】編譯元件

    const fixture = TestBed.createComponent(TodoDetail); // 【新增】建立元件
    fixture.detectChanges(); // 【新增】初次更新畫面

    fixture.componentInstance.startEditing(); // 【新增】進入編輯模式

    fixture.componentInstance.detailForm.setValue({ // 【新增】輸入測試內容
      notes: '記得準備運動鞋', // 【新增】設定備註
      dueDate: '2027-02-27' // 【新增】設定截止日期
    }); // 【新增】結束表單填值

    fixture.componentInstance.saveDetails(); // 【新增】模擬使用者儲存

    expect(updateDetails).toHaveBeenCalledWith('1', '記得準備運動鞋', '2027-02-27'); // 【新增】確認傳送正確資料

    paramMap$.complete(); // 【新增】結束路由串流

  }); // 【新增】結束表單測試

}); // 結束測試群組
