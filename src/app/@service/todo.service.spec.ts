
import { TestBed } from '@angular/core/testing'; // 【新增】匯入 Angular 測試工具
import { provideHttpClient } from '@angular/common/http'; // 【新增】提供 HttpClient
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'; // 【新增】提供 HTTP 模擬工具
import { TodoService } from './todo.service'; // 【新增】匯入待測試的 Service
import { ApiTodo } from '../@models/todo-api.model'; // 【新增】匯入 API 任務型別

describe('TodoService API Tests', () => { // 【新增】定義 TodoService 測試群組

  let service: TodoService; // 儲存待測試的 Service
  let httpMock: HttpTestingController; // 儲存 HTTP 測試控制器

  const apiUrl = 'http://localhost:3000/todos'; // 設定測試 API 網址

  const initialTodos: ApiTodo[] = [ // 建立測試使用的任務資料
    { id: '1', thing: '完成任務一', completed: false }, // 第一筆未完成任務
    { id: '2', thing: '完成任務二', completed: false } // 第二筆未完成任務
  ]; // 結束測試資料

  beforeEach(() => { // 每個測試開始前執行

    TestBed.configureTestingModule({ // 建立獨立測試環境
      providers: [ // 設定測試環境依賴
        provideHttpClient(), // 先註冊 HttpClient
        provideHttpClientTesting(), // 再用模擬 HTTP 後端取代真實請求
        TodoService // 提供待測試 Service
      ] // 結束 providers
    }); // 結束測試環境設定

    httpMock = TestBed.inject(HttpTestingController); // 取得 HTTP 測試控制器
    service = TestBed.inject(TodoService); // 建立 Service，建構子會自動發送 GET

    const request = httpMock.expectOne(apiUrl); // 攔截初始化 GET 請求
    expect(request.request.method).toBe('GET'); // 確認 HTTP 方法
    request.flush(initialTodos); // 模擬伺服器回傳兩筆任務
  }); // 結束 beforeEach

  afterEach(() => { // 每個測試結束後執行
    httpMock.verify(); // 確認沒有未處理的 HTTP 請求
  }); // 結束 afterEach

  it('應能載入 API 任務資料', () => { // 【新增】測試初始 GET
    expect(service.todoList().length).toBe(2); // 檢查任務數量
    expect(service.todoList()[0].id).toBe('1'); // 確認字串 ID
    expect(service.todoList()[0].editing).toBe(false); // 確認前端編輯狀態
    expect(service.loading()).toBe(false); // 確認讀取結束
  }); // 結束測試

  it('POST 成功後才新增任務', () => { // 【新增】測試 POST 成功

    service.add('新增測試任務'); // 執行新增操作

    expect(service.saving()).toBe(true); // API 還沒回應時應為儲存中
    expect(service.todoList().length).toBe(2); // 回應前不得提前新增

    const request = httpMock.expectOne(apiUrl); // 攔截 POST 請求
    expect(request.request.method).toBe('POST'); // 確認請求方法
    expect(request.request.body.thing).toBe('新增測試任務'); // 確認送出的任務名稱

    request.flush({ // 模擬 API 成功回應
      id: '3', // 模擬伺服器產生的 ID
      thing: '新增測試任務', // 回傳任務名稱
      completed: false // 回傳完成狀態
    }); // 結束模擬回應

    expect(service.todoList().length).toBe(3); // 新增成功後應有三筆
    expect(service.createdCount()).toBe(1); // 成功計數應增加
    expect(service.saving()).toBe(false); // 儲存狀態應恢復
  }); // 結束測試

  it('儲存期間不能重複送出 POST', () => { // 【新增】測試防重複提交

    service.add('新增測試任務'); // 發出第一筆請求
    service.add('新增測試任務'); // 嘗試重複發出第二筆請求

    const requests = httpMock.match(apiUrl); // 取得送到 API 的請求
    expect(requests.length).toBe(1); // 確認只有一筆請求

    requests[0].flush({ // 模擬第一筆新增成功
      id: '3', // 回傳 ID
      thing: '新增測試任務', // 回傳名稱
      completed: false // 回傳完成狀態
    }); // 結束模擬

    expect(service.todoList().length).toBe(3); // 確認沒有重複任務
  }); // 結束測試

  it('POST 失敗時不應新增資料', () => { // 【新增】測試 API 失敗

    service.add('新增失敗測試'); // 發出新增請求

    const request = httpMock.expectOne(apiUrl); // 攔截 POST
    request.flush( // 模擬 HTTP 錯誤
      { message: 'Server Error' }, // 模擬錯誤內容
      { status: 500, statusText: 'Internal Server Error' } // 模擬 HTTP 500
    ); // 結束模擬錯誤

    expect(service.todoList().length).toBe(2); // 失敗後任務數量不變
    expect(service.createdCount()).toBe(0); // 成功計數不可增加
    expect(service.saving()).toBe(false); // 請求失敗也必須解除儲存狀態
    expect(service.errorMessage()).toContain('新增失敗'); // 確認使用者能得到錯誤提示
  }); // 結束測試

  it('PATCH 成功後才更新完成狀態', () => { // 【新增】測試 PATCH

    service.changeCheckbox('1'); // 切換第一筆任務狀態
    expect(service.todoList()[0].completed).toBe(false); // API 回應前資料不應改變

    const request = httpMock.expectOne(`${apiUrl}/1`); // 攔截 PATCH
    expect(request.request.method).toBe('PATCH'); // 確認方法
    expect(request.request.body.completed).toBe(true); // 檢查傳送的狀態

    request.flush({ // 模擬 PATCH 成功
      id: '1', // 回傳任務 ID
      thing: '完成任務一', // 回傳任務名稱
      completed: true // 回傳已完成狀態
    }); // 結束模擬

    expect(service.todoList()[0].completed).toBe(true); // 確認 Signal 更新
  }); // 結束測試

  it('批次 PATCH 部分失敗後會重新 GET', () => { // 【新增】測試批次失敗同步

    service.changeAllCheckbox(); // 對兩筆任務執行全選

    const requests = httpMock.match( // 攔截批次 PATCH
      req => req.method === 'PATCH' && req.url.startsWith(apiUrl + '/') // 找出所有 PATCH
    ); // 結束查詢

    expect(requests.length).toBe(2); // 應該有兩筆 PATCH

    requests[0].flush({ // 第一筆模擬成功
      id: '1', // 第一筆 ID
      thing: '完成任務一', // 第一筆任務名稱
      completed: true // 第一筆已完成
    }); // 結束第一筆回應

    requests[1].flush( // 第二筆模擬失敗
      { message: 'Failed' }, // 模擬錯誤內容
      { status: 500, statusText: 'Internal Server Error' } // 模擬 500 錯誤
    ); // 結束第二筆回應

    const reloadRequest = httpMock.expectOne(apiUrl); // 【新增】確認失敗後重新 GET
    expect(reloadRequest.request.method).toBe('GET'); // 確認重新讀取資料

    reloadRequest.flush([ // 模擬伺服器的真實狀態
      { id: '1', thing: '完成任務一', completed: true }, // 第一筆成功
      { id: '2', thing: '完成任務二', completed: false } // 第二筆失敗
    ]); // 結束重新讀取

    expect(service.todoList()[0].completed).toBe(true); // 第一筆應同步為完成
    expect(service.todoList()[1].completed).toBe(false); // 第二筆應保留未完成
    expect(service.loading()).toBe(false); // 讀取狀態應結束
    expect(service.saving()).toBe(false); // 儲存狀態應結束
  }); // 結束測試


    it('批次更新部分失敗後，重新同步仍應保留錯誤訊息', () => { // 【新增】驗證 Code Review 修正結果

    service.changeAllCheckbox(); // 【新增】觸發兩筆任務的批次 PATCH

    const requests = httpMock.match( // 【新增】取得所有批次更新請求
        req => req.method === 'PATCH' && req.url.startsWith(apiUrl + '/') // 【新增】篩選 PATCH 任務請求
    ); // 【新增】結束請求查詢

    expect(requests.length).toBe(2); // 【新增】確認發出兩筆更新請求

    requests[0].flush({ // 【新增】模擬第一筆更新成功
        id: '1', // 【新增】第一筆任務 ID
        thing: '完成任務一', // 【新增】第一筆任務名稱
        completed: true // 【新增】第一筆任務更新成功
    }); // 【新增】結束第一筆回應

    requests[1].flush( // 【新增】模擬第二筆更新失敗
        { message: 'Server Error' }, // 【新增】模擬伺服器錯誤內容
        { status: 500, statusText: 'Internal Server Error' } // 【新增】設定 HTTP 500
    ); // 【新增】結束第二筆回應

    const reloadRequest = httpMock.expectOne(apiUrl); // 【新增】確認系統自動重新 GET

    reloadRequest.flush([ // 【新增】模擬重新取得伺服器資料
        { id: '1', thing: '完成任務一', completed: true }, // 【新增】第一筆已更新
        { id: '2', thing: '完成任務二', completed: false } // 【新增】第二筆維持原狀
    ]); // 【新增】結束重新讀取

    expect(service.todoList()[0].completed).toBe(true); // 【新增】確認第一筆資料已同步
    expect(service.todoList()[1].completed).toBe(false); // 【新增】確認第二筆資料正確
    expect(service.errorMessage()).toContain('批次更新部分失敗'); // 【新增】關鍵驗證：錯誤訊息沒有被清除
    expect(service.loading()).toBe(false); // 【新增】確認讀取狀態結束
    expect(service.saving()).toBe(false); // 【新增】確認儲存狀態結束

    }); // 【新增】結束回歸測試


    it('應能透過 PATCH 儲存備註與截止日期', () => { // 【新增】驗證詳情儲存功能

      service.updateDetails('1', '記得準備運動鞋', '2027-02-27'); // 【新增】修改第一筆任務

      expect(service.saving()).toBe(true); // 【新增】確認 API 處理中
      expect(service.todoList()[0].notes).toBe(''); // 【新增】API 回應前不應提前修改本地資料

      const request = httpMock.expectOne(`${apiUrl}/1`); // 【新增】攔截任務詳情 PATCH

      expect(request.request.method).toBe('PATCH'); // 【新增】確認 HTTP 方法
      expect(request.request.body.notes).toBe('記得準備運動鞋'); // 【新增】確認備註內容
      expect(request.request.body.dueDate).toBe('2027-02-27'); // 【新增】確認截止日期

      request.flush({ // 【新增】模擬後端成功回應
        id: '1', // 【新增】保留任務 ID
        thing: '完成任務一', // 【新增】保留任務名稱
        completed: false, // 【新增】保留完成狀態
        notes: '記得準備運動鞋', // 【新增】儲存後的備註
        dueDate: '2027-02-27' // 【新增】儲存後的日期
      }); // 【新增】結束 API 回應

      expect(service.todoList()[0].notes).toBe('記得準備運動鞋'); // 【新增】確認備註更新成功
      expect(service.todoList()[0].dueDate).toBe('2027-02-27'); // 【新增】確認日期更新成功
      expect(service.saving()).toBe(false); // 【新增】確認儲存狀態恢復

    }); // 【新增】結束測試


}); // 結束測試群組

