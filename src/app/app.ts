
import { Component, inject } from '@angular/core'; // 【修改】新增 inject，讓元件能取得 Service
import { Router, RouterLink, RouterOutlet } from '@angular/router'; // 【修改】新增 Router，負責頁面導向
import { AuthService } from './@service/auth.service'; // 【新增】匯入模擬登入服務

@Component({ // 設定 Angular 根元件
  selector: 'app-root', // 指定根元件標籤
  imports: [RouterLink, RouterOutlet], // 註冊路由功能
  styleUrl: './app.css', // 指定 CSS 檔案
  templateUrl: './app.html', // 指定 HTML 檔案
}) // 結束元件設定
export class App { // 定義根元件類別

  private readonly authService = inject(AuthService); // 【新增】取得登入狀態服務
  private readonly router = inject(Router); // 【新增】取得 Angular Router

  readonly isLoggedIn = this.authService.isLoggedIn; // 【新增】讓 HTML 能使用 isLoggedIn()

  logout(): void { // 【新增】定義登出方法
    this.authService.logout(); // 【新增】將登入狀態設定為 false
    void this.router.navigate(['/login']); // 【新增】登出後導向登入頁面
  } // 【新增】結束登出方法

} // 結束 App 類別
