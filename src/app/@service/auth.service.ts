
import { Injectable, signal } from '@angular/core'; // 【新增】匯入 Angular Service 與 Signal

@Injectable({ // 【新增】宣告可注入的 Angular Service
  providedIn: 'root' // 【新增】整個應用程式共用同一個登入狀態
}) // 【新增】結束裝飾器
export class AuthService { // 【新增】建立登入狀態管理類別

  private readonly _isLoggedIn = signal(false); // 【新增】建立私有登入狀態，預設未登入

  readonly isLoggedIn = this._isLoggedIn.asReadonly(); // 【新增】提供外部唯讀登入狀態

  login(): void { // 【新增】模擬登入成功
    this._isLoggedIn.set(true); // 【新增】將登入狀態改為 true
  } // 【新增】結束登入方法

  logout(): void { // 【新增】模擬使用者登出
    this._isLoggedIn.set(false); // 【新增】將登入狀態改為 false
  } // 【新增】結束登出方法

} // 【新增】結束 AuthService
