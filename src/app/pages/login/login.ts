
import { Component, inject } from '@angular/core'; // 【新增】匯入 Angular 元件與依賴注入工具
import { ActivatedRoute, Router } from '@angular/router'; // 【新增】匯入路由與網址參數工具
import { AuthService } from '../../@service/auth.service'; // 【新增】匯入模擬登入服務

@Component({ // 【新增】定義登入頁面元件
  selector: 'app-login', // 【新增】設定元件標籤
  standalone: true, // 【新增】使用 Standalone 元件
  templateUrl: './login.html', // 【新增】指定登入畫面
}) // 【新增】結束元件設定
export class Login { // 【新增】定義 Login 元件

  private readonly authService = inject(AuthService); // 【新增】取得登入狀態服務
  private readonly router = inject(Router); // 【新增】取得 Router
  private readonly route = inject(ActivatedRoute); // 【新增】取得目前頁面的路由資訊

  login(): void { // 【新增】處理模擬登入

    this.authService.login(); // 【新增】將模擬登入狀態改為已登入

    const requestedUrl = this.route.snapshot.queryParamMap.get('returnUrl'); // 【新增】取得原本要前往的網址

    const returnUrl = requestedUrl && requestedUrl.startsWith('/') && !requestedUrl.startsWith('//') && !requestedUrl.includes('\\') // 【新增】只接受站內的相對路徑
      ? requestedUrl // 【新增】合法時使用原本的頁面網址
      : '/todos'; // 【新增】沒有合法返回網址時，預設進入 Todo 頁面

    void this.router.navigateByUrl(returnUrl); // 【新增】登入後導向目標頁面

  } // 【新增】結束登入方法

} // 【新增】結束 Login 元件
