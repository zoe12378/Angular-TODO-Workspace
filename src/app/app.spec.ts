import { TestBed } from '@angular/core/testing'; // 匯入 Angular 測試工具
import { provideRouter, Router } from '@angular/router'; // 【新增】提供測試環境所需的 Router
import { App } from './app'; // 匯入要測試的 App 根元件
import { AuthService } from './@service/auth.service'; // 【新增】取得登入狀態服務
import { vi } from 'vitest'; // 【新增】使用 Vitest 模擬導覽方法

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


  it('登入後點擊登出，應清除登入狀態並返回登入頁', () => { // 【新增】驗證登出功能

    const fixture = TestBed.createComponent(App); // 【新增】建立 App 元件
    const authService = TestBed.inject(AuthService); // 【新增】取得模擬登入服務
    const router = TestBed.inject(Router); // 【新增】取得 Angular Router

    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true); // 【新增】模擬路由導覽，避免測試依賴真實頁面

    authService.login(); // 【新增】先模擬使用者登入
    fixture.detectChanges(); // 【新增】更新導覽列畫面

    const element = fixture.nativeElement as HTMLElement; // 【新增】取得元件 HTML
    const logoutButton = element.querySelector('button') as HTMLButtonElement; // 【新增】尋找登出按鈕

    expect(logoutButton).toBeTruthy(); // 【新增】確認登入後顯示登出按鈕
    expect(logoutButton.textContent?.trim()).toBe('登出'); // 【新增】確認按鈕文字

    logoutButton.click(); // 【新增】模擬使用者點擊登出
    fixture.detectChanges(); // 【新增】重新更新畫面

    expect(authService.isLoggedIn()).toBe(false); // 【新增】確認登入狀態已清除
    expect(navigateSpy).toHaveBeenCalledWith(['/login']); // 【新增】確認導向登入頁
    expect(element.querySelector('a[href="/login"]')).not.toBeNull(); // 【新增】確認登出後顯示登入連結

  }); // 【新增】結束登出測試


}); // 結束測試群組
