import { TestBed } from '@angular/core/testing'; // 匯入 Angular 測試工具
import { provideRouter } from '@angular/router'; // 【新增】提供測試環境所需的 Router
import { App } from './app'; // 匯入要測試的 App 根元件

describe('App Root Component', () => { // 定義 App 測試群組

  beforeEach(async () => { // 每個測試執行前建立測試環境
    await TestBed.configureTestingModule({ // 建立 Angular 測試模組
      imports: [App], // 匯入 Standalone App 元件
      providers: [provideRouter([])] // 【新增】提供測試專用的空路由設定
    }).compileComponents(); // 編譯測試元件
  }); // 結束測試環境設定

  it('應能成功建立 App 元件', () => { // 【修改】測試根元件建立
    const fixture = TestBed.createComponent(App); // 建立 App 元件
    expect(fixture.componentInstance).toBeTruthy(); // 確認元件存在
  }); // 結束測試

  it('應顯示主要導覽列', () => { // 【新增】檢查導覽列
    const fixture = TestBed.createComponent(App); // 建立 App 元件
    fixture.detectChanges(); // 觸發 Angular 畫面更新

    const element = fixture.nativeElement as HTMLElement; // 取得 HTML 根元素
    const navigation = element.querySelector('.main-nav'); // 找到主要導覽列

    expect(navigation).not.toBeNull(); // 確認導覽列存在
  }); // 結束測試

  it('應包含任務頁導覽連結', () => { // 【新增】檢查 Todo 導覽
    const fixture = TestBed.createComponent(App); // 建立 App 元件
    fixture.detectChanges(); // 更新畫面

    const element = fixture.nativeElement as HTMLElement; // 取得 DOM
    const todoLink = element.querySelector('a[href="/todos"]'); // 找到任務頁連結

    expect(todoLink).not.toBeNull(); // 確認連結存在
    expect(todoLink?.textContent?.trim()).toBe('任務頁'); // 確認顯示文字正確
  }); // 結束測試

  it('應包含 RouterOutlet', () => { // 【新增】檢查路由顯示區
    const fixture = TestBed.createComponent(App); // 建立 App 元件
    fixture.detectChanges(); // 觸發畫面更新

    const element = fixture.nativeElement as HTMLElement; // 取得 DOM
    const outlet = element.querySelector('router-outlet'); // 找到 RouterOutlet

    expect(outlet).not.toBeNull(); // 確認路由顯示區存在
  }); // 結束測試

}); // 結束測試群組
