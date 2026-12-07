
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core'; // 匯入 Angular 設定工具
import { provideRouter } from '@angular/router'; // 匯入路由服務
import { provideHttpClient, withInterceptors } from '@angular/common/http'; // 匯入 HTTP 設定
import { routes } from './app.routes'; // 匯入路由
import { apiErrorInterceptor } from './interceptors/api-error.interceptor'; // 匯入 API 錯誤處理
import { TodoApiService } from './@service/todo-api.service'; // 【新增】匯入原本的 API Service
import { LocalTodoService } from './@service/local-todo.service'; // 【新增】匯入展示用 Service
import { environment } from '../environments/environment'; // 【新增】匯入環境設定

export const appConfig: ApplicationConfig = { // 定義應用程式設定
  providers: [ // 註冊全域服務

    provideBrowserGlobalErrorListeners(), // 保留全域錯誤監聽

    provideRouter(routes), // 保留 Angular Router

    provideHttpClient( // 保留 HTTP 客戶端
      withInterceptors([apiErrorInterceptor]) // 保留 API 錯誤處理
    ), // 結束 HTTP 設定

    ...(environment.useLocalStorage // 【新增】判斷是否為線上展示模式
      ? [{ provide: TodoApiService, useClass: LocalTodoService }] // 【新增】正式版改用 localStorage
      : []) // 【新增】開發版沿用原本 TodoApiService

  ] // 結束 providers
}; // 結束設定
