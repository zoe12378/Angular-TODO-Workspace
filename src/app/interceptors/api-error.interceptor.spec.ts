
import { TestBed } from '@angular/core/testing'; // 【新增】匯入 Angular 測試環境
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http'; // 【新增】匯入 HTTP 相關工具
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'; // 【新增】匯入模擬 HTTP 測試工具
import { apiErrorInterceptor } from './api-error.interceptor'; // 【新增】匯入要測試的攔截器

describe('ApiErrorInterceptor', () => { // 【新增】建立攔截器測試群組

  let http: HttpClient; // 【新增】保存測試用 HttpClient
  let httpMock: HttpTestingController; // 【新增】保存 HTTP 模擬控制器

  const apiUrl = '/api/test'; // 【新增】使用測試用 API 路徑

  beforeEach(() => { // 【新增】每個測試開始前設定環境

    TestBed.configureTestingModule({ // 【新增】建立測試模組
      providers: [ // 【新增】宣告測試需要的服務
        provideHttpClient(withInterceptors([apiErrorInterceptor])), // 【新增】註冊待測試的攔截器
        provideHttpClientTesting() // 【新增】將真實 HTTP 請求改為模擬請求
      ] // 結束 providers
    }); // 結束測試模組設定

    http = TestBed.inject(HttpClient); // 【新增】取得 HttpClient
    httpMock = TestBed.inject(HttpTestingController); // 【新增】取得模擬控制器

  }); // 結束 beforeEach

  afterEach(() => { // 【新增】每個測試結束後檢查請求
    httpMock.verify(); // 【新增】確保沒有未處理的 HTTP 請求
  }); // 結束 afterEach

  it('成功回應應正常傳遞資料', () => { // 【新增】測試 HTTP 200

    let result = ''; // 【新增】儲存成功回傳內容

    http.get<{ message: string }>(apiUrl).subscribe({ // 【新增】發送 GET 請求
      next: response => { result = response.message; } // 【新增】保存 API 回應
    }); // 結束訂閱

    const request = httpMock.expectOne(apiUrl); // 【新增】攔截 GET 請求
    request.flush({ message: '成功' }); // 【新增】模擬成功回應

    expect(result).toBe('成功'); // 【新增】確認成功資料沒有被攔截器改變

  }); // 結束成功測試

  const errorCases = [ // 【新增】定義需要測試的 HTTP 狀態碼
    { status: 400, statusText: 'Bad Request' }, // 【新增】測試請求錯誤
    { status: 401, statusText: 'Unauthorized' }, // 【新增】測試未登入
    { status: 403, statusText: 'Forbidden' }, // 【新增】測試無權限
    { status: 404, statusText: 'Not Found' }, // 【新增】測試資源不存在
    { status: 500, statusText: 'Internal Server Error' } // 【新增】測試伺服器錯誤
  ]; // 結束測試資料

  for (const testCase of errorCases) { // 【新增】逐一測試不同錯誤狀態

    it(`HTTP ${testCase.status} 應將原始錯誤傳遞給呼叫端`, () => { // 【新增】建立狀態碼測試

      let receivedError: HttpErrorResponse | undefined; // 【新增】保存接收到的錯誤

      http.get(apiUrl).subscribe({ // 【新增】發出 HTTP GET 請求
        error: error => { receivedError = error; } // 【新增】接收攔截器傳回的錯誤
      }); // 結束訂閱

      const request = httpMock.expectOne(apiUrl); // 【新增】攔截 API 請求

      request.flush( // 【新增】模擬 API 回傳錯誤
        { message: '測試錯誤' }, // 【新增】模擬錯誤內容
        { status: testCase.status, statusText: testCase.statusText } // 【新增】指定 HTTP 狀態
      ); // 結束模擬回應

      expect(receivedError).toBeInstanceOf(HttpErrorResponse); // 【新增】確認收到 Angular HTTP 錯誤
      expect(receivedError?.status).toBe(testCase.status); // 【新增】確認原始狀態碼沒有被修改

    }); // 結束單一狀態碼測試

  } // 結束錯誤狀態碼迴圈

  it('無法連接 API 時應收到 HTTP status 0', () => { // 【新增】測試網路連線錯誤

    let receivedError: HttpErrorResponse | undefined; // 【新增】保存錯誤資訊

    http.get(apiUrl).subscribe({ // 【新增】發送測試請求
      error: error => { receivedError = error; } // 【新增】接收錯誤
    }); // 結束訂閱

    const request = httpMock.expectOne(apiUrl); // 【新增】攔截測試請求
    request.error(new ProgressEvent('error')); // 【新增】模擬網路連線失敗

    expect(receivedError).toBeInstanceOf(HttpErrorResponse); // 【新增】確認收到 HTTP 錯誤
    expect(receivedError?.status).toBe(0); // 【新增】確認網路錯誤狀態碼為 0

  }); // 結束網路錯誤測試

}); // 結束測試群組
