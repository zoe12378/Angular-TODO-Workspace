
import { Component, inject } from '@angular/core'; // 匯入 Angular 元件及依賴注入工具
import { ActivatedRoute, Router } from '@angular/router'; // 匯入路由相關工具
import { AuthService } from '../../@service/auth.service'; // 匯入模擬登入服務

@Component({ // 設定登入元件
  selector: 'app-login', // 元件標籤名稱
  standalone: true, // 使用 Standalone 元件
  templateUrl: './login.html', // 指定登入 HTML
  styleUrl: './login.css', // 【新增】載入登入頁面 CSS
}) // 結束元件設定
export class Login { // 定義 Login 類別

  private readonly authService = inject(AuthService); // 取得登入服務
  private readonly router = inject(Router); // 取得 Router
  private readonly route = inject(ActivatedRoute); // 取得目前路由

  login(): void { // 保留原本的模擬登入方法

    this.authService.login(); // 將登入狀態設為 true

    const requestedUrl = this.route.snapshot.queryParamMap.get('returnUrl'); // 取得登入前目標網址

    const returnUrl = requestedUrl && requestedUrl.startsWith('/') && !requestedUrl.startsWith('//') && !requestedUrl.includes('\\') // 驗證是否為安全的站內路徑
      ? requestedUrl // 合法時返回原目標頁
      : '/todos'; // 否則前往待辦清單

    void this.router.navigateByUrl(returnUrl); // 登入後進行路由導覽

  } // 結束登入方法

} // 結束 Login 元件
