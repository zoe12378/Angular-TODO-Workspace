
import { TestBed } from '@angular/core/testing'; // 【新增】匯入 Angular 測試工具
import { AuthService } from './auth.service'; // 【新增】匯入待測試的 AuthService

describe('AuthService', () => { // 【新增】建立登入服務測試群組

  let service: AuthService; // 【新增】保存待測試的服務

  beforeEach(() => { // 【新增】每個測試前建立獨立環境
    TestBed.configureTestingModule({}); // 【新增】設定測試模組
    service = TestBed.inject(AuthService); // 【新增】取得登入服務
  }); // 【新增】結束測試初始化

  it('預設應為未登入', () => { // 【新增】驗證預設狀態
    expect(service.isLoggedIn()).toBe(false); // 【新增】確認登入狀態為 false
  }); // 【新增】結束第一項測試

  it('登入後應更新狀態', () => { // 【新增】驗證模擬登入
    service.login(); // 【新增】執行登入
    expect(service.isLoggedIn()).toBe(true); // 【新增】確認登入成功
  }); // 【新增】結束第二項測試

  it('登出後應恢復未登入狀態', () => { // 【新增】驗證模擬登出
    service.login(); // 【新增】先登入
    service.logout(); // 【新增】再登出
    expect(service.isLoggedIn()).toBe(false); // 【新增】確認狀態已清除
  }); // 【新增】結束第三項測試

}); // 【新增】結束測試群組
