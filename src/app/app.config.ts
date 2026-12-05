
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core'; // 匯入 Angular 應用程式設定
import { provideRouter } from '@angular/router'; // 匯入路由提供者
import { provideHttpClient, withInterceptors } from '@angular/common/http'; // 【修改】新增 withInterceptors
import { routes } from './app.routes'; // 匯入路由設定
import { apiErrorInterceptor } from './interceptors/api-error.interceptor'; // 【新增】匯入 API 錯誤攔截器

export const appConfig: ApplicationConfig = { // 定義應用程式設定
  providers: [ // 註冊共用服務
    provideBrowserGlobalErrorListeners(), // 啟用全域錯誤監聽
    provideRouter(routes), // 啟用 Angular Router
    provideHttpClient( // 【修改】設定 Angular HttpClient
      withInterceptors([apiErrorInterceptor]) // 【新增】註冊 API 錯誤攔截器
    ) // 結束 HttpClient 設定
  ] // 結束 providers
}; // 結束 App 設定
