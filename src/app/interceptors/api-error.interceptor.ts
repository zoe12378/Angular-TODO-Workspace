
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http'; // 【新增】匯入 HTTP 錯誤型別與函式型攔截器
import { catchError, throwError } from 'rxjs'; // 【新增】匯入 RxJS 錯誤處理工具

// 【新增】定義 API 錯誤攔截器
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {

  // 將原本的 HTTP 請求交給下一個處理程序
  return next(req).pipe(

    // 【新增】攔截 HTTP 請求發生的錯誤
    catchError((error: unknown) => {

      // 【新增】確認是否為 Angular HTTP 錯誤
      if (error instanceof HttpErrorResponse) {

        // 【新增】儲存預設錯誤訊息
        let message = 'API 請求失敗';

        // 【新增】根據 HTTP 狀態碼分類錯誤
        switch (error.status) {

          case 0: // 網路錯誤、CORS 或無法連接伺服器
            message = '無法連接伺服器，請檢查網路或 API';
            break; // 結束分類

          case 400: // 請求資料不符合 API 要求
            message = '請求資料格式有誤';
            break; // 結束分類

          case 401: // 尚未驗證或登入已失效
            message = '尚未登入或登入狀態已失效';
            break; // 結束分類

          case 403: // 沒有足夠的操作權限
            message = '沒有權限執行此操作';
            break; // 結束分類

          case 404: // 找不到 API 資源
            message = '找不到指定資料';
            break; // 結束分類

          default: // 處理其他狀態碼
            if (error.status >= 500) { // 判斷是否為伺服器端錯誤
              message = '伺服器發生錯誤，請稍後重試';
            } // 結束判斷

        } // 結束 switch

        // 【新增】記錄 HTTP 方法、狀態與分類訊息，不輸出敏感請求內容
        console.warn('[API Error]', req.method, error.status, message);

      } // 結束 HTTP 錯誤判斷

      // 【新增】將原始錯誤繼續交給 TodoService 處理
      return throwError(() => error);

    }) // 結束 catchError

  ); // 結束 pipe

}; // 結束 Interceptor
