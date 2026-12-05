
import { TestBed } from '@angular/core/testing'; // 【新增】匯入 Angular 測試工具
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router'; // 【新增】匯入 Router 測試所需型別及設定
import { AuthService } from '../@service/auth.service'; // 【新增】匯入登入狀態服務
import { authGuard } from './auth.guard'; // 【新增】匯入待測試的 Auth Guard

describe('AuthGuard', () => { // 【新增】建立路由守衛測試群組

  let authService: AuthService; // 【新增】保存登入狀態服務
  let router: Router; // 【新增】保存 Router

  beforeEach(() => { // 【新增】每個測試前建立獨立環境

    TestBed.configureTestingModule({ // 【新增】設定 Angular 測試模組
      providers: [provideRouter([])] // 【新增】提供測試專用 Router
    }); // 【新增】完成測試模組設定

    authService = TestBed.inject(AuthService); // 【新增】取得登入服務
    router = TestBed.inject(Router); // 【新增】取得路由服務

  }); // 【新增】結束測試初始化

  const runGuard = (url: string) => { // 【新增】建立方便重複呼叫 Guard 的測試方法

    const route = {} as ActivatedRouteSnapshot; // 【新增】建立測試用路由快照
    const state = { url } as RouterStateSnapshot; // 【新增】建立含目標網址的路由狀態

    return TestBed.runInInjectionContext(() => authGuard(route, state)); // 【新增】在 Angular 注入環境中執行 Guard

  }; // 【新增】結束測試輔助方法

  it('未登入時應重新導向登入頁面', () => { // 【新增】測試未登入狀態

    const result = runGuard('/todos'); // 【新增】模擬進入 Todo 頁面

    expect(result).toBeInstanceOf(UrlTree); // 【新增】確認回傳重新導向網址

    const redirectUrl = router.serializeUrl(result as UrlTree); // 【新增】將 UrlTree 轉為網址字串

    expect(redirectUrl).toContain('/login'); // 【新增】確認目標為登入頁

  }); // 【新增】結束第一項測試

  it('已登入時應允許進入頁面', () => { // 【新增】測試登入後的權限

    authService.login(); // 【新增】模擬登入成功

    const result = runGuard('/todos'); // 【新增】模擬進入 Todo 頁面

    expect(result).toBe(true); // 【新增】確認 Guard 允許進入

  }); // 【新增】結束第二項測試

  it('未登入時應保留原本要進入的網址', () => { // 【新增】測試返回目標網址

    const result = runGuard('/todos/1'); // 【新增】模擬直接進入任務詳情頁

    expect(result).toBeInstanceOf(UrlTree); // 【新增】確認產生重新導向

    const redirectUrl = router.serializeUrl(result as UrlTree); // 【新增】取得重新導向網址
    const parsedUrl = router.parseUrl(redirectUrl); // 【新增】解析網址與 Query Parameters

    expect(parsedUrl.queryParams['returnUrl']).toBe('/todos/1'); // 【新增】確認原始網址有被保存

  }); // 【新增】結束第三項測試

}); // 【新增】結束測試群組
