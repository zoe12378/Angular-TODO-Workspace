
import { Component } from '@angular/core'; // 【新增】匯入 Angular 元件工具
import { TestBed } from '@angular/core/testing'; // 【新增】匯入 Angular 測試環境
import { Router, provideRouter } from '@angular/router'; // 【新增】匯入 Router 與路由設定工具
import { RouterTestingHarness } from '@angular/router/testing'; // 【新增】匯入路由整合測試工具
import { Login } from './login'; // 【新增】匯入實際登入頁面
import { authGuard } from '../../guards/auth.guard'; // 【新增】匯入實際路由守衛
import { AuthService } from '../../@service/auth.service'; // 【新增】匯入登入狀態服務

@Component({ // 【新增】建立測試用受保護元件
  template: '<p>受保護的任務頁面</p>' // 【新增】使用簡單內容取代實際 Todo 頁面，避免依賴 API
}) // 【新增】結束元件設定
class ProtectedPage {} // 【新增】宣告測試專用元件

describe('Login Routing Integration', () => { // 【新增】建立登入路由整合測試群組

  let router: Router; // 【新增】保存 Angular Router
  let authService: AuthService; // 【新增】保存登入狀態服務

  beforeEach(() => { // 【新增】每個測試開始前重建測試環境

    TestBed.configureTestingModule({ // 【新增】建立測試模組
      providers: [ // 【新增】註冊測試路由
        provideRouter([ // 【新增】建立接近實際應用的路由
          { path: 'login', component: Login }, // 【新增】登入頁面
          { path: 'todos', component: ProtectedPage, canActivate: [authGuard] }, // 【新增】保護 Todo 頁面
          { path: 'todos/:id', component: ProtectedPage, canActivate: [authGuard] } // 【新增】保護 Todo 詳情頁
        ]) // 【新增】結束路由設定
      ] // 【新增】結束 providers
    }); // 【新增】結束測試模組設定

    router = TestBed.inject(Router); // 【新增】取得 Router
    authService = TestBed.inject(AuthService); // 【新增】取得登入狀態服務

  }); // 【新增】結束初始化

  it('未登入時進入任務頁，應導向登入頁並保留 returnUrl', async () => { // 【新增】測試 Guard 與登入路由整合

    const harness = await RouterTestingHarness.create(); // 【新增】建立路由測試環境

    await harness.navigateByUrl('/todos'); // 【新增】模擬未登入使用者進入任務頁

    expect(router.url.startsWith('/login?')).toBe(true); // 【新增】確認已重新導向登入頁

    const redirect = router.parseUrl(router.url); // 【新增】解析重新導向網址

    expect(redirect.queryParams['returnUrl']).toBe('/todos'); // 【新增】確認保留原始任務頁網址
    expect(harness.routeNativeElement?.querySelector('#login-title')?.textContent).toContain('WELCOME BACK'); // 【修改】確認新版登入頁的主標題
  }); // 【新增】結束第一項測試

  it('點擊模擬登入後，應返回原本要進入的頁面', async () => { // 【新增】測試完整登入流程

    const harness = await RouterTestingHarness.create(); // 【新增】建立路由測試環境

    await harness.navigateByUrl('/todos'); // 【新增】模擬未登入時進入任務頁

    const loginButton = harness.routeNativeElement?.querySelector('button') as HTMLButtonElement; // 【新增】取得模擬登入按鈕

    expect(loginButton).toBeTruthy(); // 【新增】確認登入按鈕存在

    loginButton.click(); // 【新增】模擬使用者點擊登入

    await harness.fixture.whenStable(); // 【新增】等待登入後的路由導覽完成

    expect(authService.isLoggedIn()).toBe(true); // 【新增】確認登入狀態已更新
    expect(router.url).toBe('/todos'); // 【新增】確認返回原本的任務頁

  }); // 【新增】結束第二項測試

  it('未登入時進入任務詳情，登入後應返回該詳情網址', async () => { // 【新增】測試動態路由返回流程

    const harness = await RouterTestingHarness.create(); // 【新增】建立路由測試環境

    await harness.navigateByUrl('/todos/42'); // 【新增】模擬直接進入任務詳情

    const redirect = router.parseUrl(router.url); // 【新增】解析登入頁重新導向網址

    expect(redirect.queryParams['returnUrl']).toBe('/todos/42'); // 【新增】確認保留完整任務詳情路徑

    const loginButton = harness.routeNativeElement?.querySelector('button') as HTMLButtonElement; // 【新增】取得登入按鈕

    loginButton.click(); // 【新增】執行模擬登入

    await harness.fixture.whenStable(); // 【新增】等待路由導覽完成

    expect(router.url).toBe('/todos/42'); // 【新增】確認登入後返回原本的詳情網址

  }); // 【新增】結束第三項測試

}); // 【新增】結束測試群組
