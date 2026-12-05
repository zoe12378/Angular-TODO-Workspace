
import { signal } from '@angular/core'; // 【新增】建立測試用 Signal
import { TestBed } from '@angular/core/testing'; // 【新增】匯入 Angular 測試工具
import { ActivatedRoute, convertToParamMap, ParamMap, provideRouter } from '@angular/router'; // 【新增】匯入路由測試工具
import { BehaviorSubject } from 'rxjs'; // 【新增】模擬路由參數持續變化
import { TodoService } from '../../@service/todo.service'; // 【新增】匯入任務 Service 型別
import { TodoDetail } from './todo-detail'; // 【新增】匯入待測試的詳情元件

describe('TodoDetail', () => { // 【新增】建立任務詳情測試群組

  it('切換任務 ID 時應更新詳情內容', async () => { // 【新增】驗證路由參數變化

    const paramMap$ = new BehaviorSubject<ParamMap>( // 【新增】建立可變動的路由參數
      convertToParamMap({ id: '1' }) // 【新增】設定初始任務 ID 為 1
    ); // 【新增】完成路由參數設定

    const todoList = signal([ // 【新增】建立模擬任務資料
      { id: '1', thing: '第一筆任務', completed: false, editing: false }, // 【新增】第一筆資料
      { id: '2', thing: '第二筆任務', completed: true, editing: false } // 【新增】第二筆資料
    ]); // 【新增】結束任務清單

    await TestBed.configureTestingModule({ // 【新增】設定測試環境
      imports: [TodoDetail], // 【新增】匯入 Standalone 詳情元件
      providers: [ // 【新增】提供測試依賴
        provideRouter([]), // 【新增】提供 RouterLink 所需的 Router
        { // 【新增】模擬 ActivatedRoute
          provide: ActivatedRoute, // 【新增】指定替換的路由服務
          useValue: { paramMap: paramMap$.asObservable() } // 【新增】提供可變動的路由參數
        }, // 【新增】結束路由模擬
        { // 【新增】模擬 TodoService
          provide: TodoService, // 【新增】指定替換的 Service
          useValue: { // 【新增】提供元件需要的唯讀狀態
            todoList, // 【新增】模擬任務清單 Signal
            loading: signal(false), // 【新增】模擬載入完成
            errorMessage: signal('') // 【新增】模擬沒有 API 錯誤
          } // 【新增】結束模擬狀態
        } // 【新增】結束 Service 模擬
      ] // 【新增】結束 providers
    }).compileComponents(); // 【新增】編譯元件

    const fixture = TestBed.createComponent(TodoDetail); // 【新增】建立詳情元件
    fixture.detectChanges(); // 【新增】更新第一次畫面

    expect(fixture.nativeElement.textContent).toContain('第一筆任務'); // 【新增】確認初始顯示 ID 1

    paramMap$.next(convertToParamMap({ id: '2' })); // 【新增】模擬路由改為 ID 2
    fixture.detectChanges(); // 【新增】更新畫面

    expect(fixture.nativeElement.textContent).toContain('第二筆任務'); // 【新增】確認顯示 ID 2
    expect(fixture.nativeElement.textContent).not.toContain('第一筆任務'); // 【新增】確認舊任務已消失

    paramMap$.complete(); // 【新增】結束測試用的路由參數串流

  }); // 【新增】結束路由更新測試

}); // 【新增】結束測試群組
