
import { inject } from '@angular/core'; // 【新增】匯入 Angular 依賴注入工具
import { CanActivateFn, Router } from '@angular/router'; // 【新增】匯入路由守衛型別與 Router
import { AuthService } from '../@service/auth.service'; // 【新增】匯入登入狀態服務

export const authGuard: CanActivateFn = (_route, state) => { // 【新增】定義路由守衛，接收目標路由資訊

  const authService = inject(AuthService); // 【新增】取得 AuthService
  const router = inject(Router); // 【新增】取得 Router

  if (authService.isLoggedIn()) { // 【新增】檢查目前是否已登入
    return true; // 【新增】已登入，允許進入目標頁面
  } // 【新增】結束登入判斷

  return router.createUrlTree(['/login'], { // 【新增】未登入時，建立登入頁面重新導向
    queryParams: { returnUrl: state.url } // 【新增】記錄原本想進入的網址，供登入後使用
  }); // 【新增】回傳 UrlTree，讓 Angular Router 處理重新導向

}; // 【新增】結束 Auth Guard
