
import { TestBed } from '@angular/core/testing'; // 【新增】匯入 Angular 測試工具
import { firstValueFrom } from 'rxjs'; // 【新增】將 Observable 結果轉換為 Promise
import { vi } from 'vitest'; // 【新增】匯入 Vitest 模擬工具
import { LocalTodoService } from './local-todo.service'; // 【新增】匯入待測試的 Service

describe('LocalTodoService', () => { // 【新增】建立 localStorage 測試群組

  let service: LocalTodoService; // 【新增】保存測試用的 Service

  const storageKey = 'angular-todo-demo-v1'; // 【新增】與正式 Service 使用相同儲存鍵

  beforeEach(() => { // 【新增】每個測試前建立乾淨環境

    localStorage.removeItem(storageKey); // 【新增】清除前一個測試留下的任務

    vi.stubGlobal('crypto', { // 【新增】模擬瀏覽器產生 UUID 的功能
      randomUUID: vi.fn().mockReturnValue('test-uuid-001') // 【新增】固定測試任務 ID
    }); // 【新增】結束 UUID 模擬

    TestBed.configureTestingModule({ // 【新增】建立 Angular 測試環境
      providers: [LocalTodoService] // 【新增】註冊待測服務
    }); // 【新增】結束環境設定

    service = TestBed.inject(LocalTodoService); // 【新增】取得 Service 實例

  }); // 【新增】結束 beforeEach

  afterEach(() => { // 【新增】每個測試後清理環境
    localStorage.removeItem(storageKey); // 【新增】只清除本服務使用的資料
    vi.unstubAllGlobals(); // 【新增】還原原本的瀏覽器全域物件
  }); // 【新增】結束 afterEach

  it('沒有資料時應回傳空陣列', async () => { // 【新增】驗證初始狀態

    const todos = await firstValueFrom(service.getTodos()); // 【新增】讀取任務清單

    expect(todos).toEqual([]); // 【新增】確認初始清單為空

  }); // 【新增】結束測試

  it('新增任務後應保存到 localStorage', async () => { // 【新增】驗證新增功能

    const created = await firstValueFrom(service.createTodo({ // 【新增】新增一筆任務
      thing: '完成 Angular 作品', // 【新增】任務名稱
      completed: false // 【新增】預設尚未完成
    })); // 【新增】結束新增操作

    expect(created.id).toBe('test-uuid-001'); // 【新增】確認產生正確 ID
    expect(created.thing).toBe('完成 Angular 作品'); // 【新增】確認任務名稱
    expect(created.notes).toBe(''); // 【新增】確認預設備註
    expect(created.dueDate).toBeNull(); // 【新增】確認預設截止日期

    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]'); // 【新增】直接讀取儲存資料

    expect(saved).toHaveLength(1); // 【新增】確認已寫入一筆任務
    expect(saved[0].id).toBe(created.id); // 【新增】確認儲存的 ID 正確

  }); // 【新增】結束新增測試

  it('應能更新備註與截止日期', async () => { // 【新增】驗證詳情編輯

    const created = await firstValueFrom(service.createTodo({ // 【新增】建立測試任務
      thing: '準備旅行行李', // 【新增】任務名稱
      completed: false // 【新增】未完成狀態
    })); // 【新增】結束新增

    const updated = await firstValueFrom(service.updateTodo(created.id, { // 【新增】更新詳情
      notes: '確認護照與機票', // 【新增】設定備註
      dueDate: '2027-02-27' // 【新增】設定截止日期
    })); // 【新增】結束更新

    expect(updated.notes).toBe('確認護照與機票'); // 【新增】確認備註更新
    expect(updated.dueDate).toBe('2027-02-27'); // 【新增】確認日期更新
    expect(updated.thing).toBe('準備旅行行李'); // 【新增】確認名稱沒有消失

  }); // 【新增】結束詳情更新測試

  it('應能切換任務完成狀態', async () => { // 【新增】驗證完成狀態

    const created = await firstValueFrom(service.createTodo({ // 【新增】建立任務
      thing: '測試完成狀態', // 【新增】任務名稱
      completed: false // 【新增】初始未完成
    })); // 【新增】結束新增

    const updated = await firstValueFrom(service.updateTodo(created.id, { // 【新增】修改完成狀態
      completed: true // 【新增】設為完成
    })); // 【新增】結束修改

    expect(updated.completed).toBe(true); // 【新增】確認狀態更新

    const saved = await firstValueFrom(service.getTodos()); // 【新增】重新讀取資料

    expect(saved[0].completed).toBe(true); // 【新增】確認資料已持久保存

  }); // 【新增】結束完成狀態測試

  it('刪除任務後應從儲存資料移除', async () => { // 【新增】驗證刪除功能

    const created = await firstValueFrom(service.createTodo({ // 【新增】建立任務
      thing: '準備刪除的任務', // 【新增】任務名稱
      completed: false // 【新增】初始狀態
    })); // 【新增】結束新增

    await firstValueFrom(service.deleteTodo(created.id)); // 【新增】刪除指定任務

    const todos = await firstValueFrom(service.getTodos()); // 【新增】重新讀取清單

    expect(todos).toEqual([]); // 【新增】確認清單已清空

  }); // 【新增】結束刪除測試

  it('重新建立 Service 後仍應讀取已儲存資料', async () => { // 【新增】驗證持久化

    await firstValueFrom(service.createTodo({ // 【新增】先儲存一筆任務
      thing: '重新整理後保留', // 【新增】任務名稱
      completed: false // 【新增】初始狀態
    })); // 【新增】結束新增

    const anotherService = new LocalTodoService(); // 【新增】模擬新的 Service 實例

    const todos = await firstValueFrom(anotherService.getTodos()); // 【新增】重新取得任務

    expect(todos).toHaveLength(1); // 【新增】確認資料沒有消失
    expect(todos[0].thing).toBe('重新整理後保留'); // 【新增】確認原本資料仍存在

  }); // 【新增】結束持久化測試

  it('修改不存在的任務時應回傳錯誤', async () => { // 【新增】驗證錯誤處理

    await expect( // 【新增】確認 Observable 產生錯誤
      firstValueFrom(service.updateTodo('missing-id', { completed: true })) // 【新增】嘗試修改不存在的任務
    ).rejects.toThrow('找不到指定任務'); // 【新增】確認錯誤訊息

    const todos = await firstValueFrom(service.getTodos()); // 【新增】確認目前資料

    expect(todos).toEqual([]); // 【新增】確認沒有意外新增資料

  }); // 【新增】結束不存在任務測試

  it('儲存資料格式錯誤時應拒絕讀取', async () => { // 【新增】驗證損壞資料處理

    localStorage.setItem(storageKey, '{"invalid":true}'); // 【新增】模擬錯誤格式資料

    await expect( // 【新增】確認讀取失敗
      firstValueFrom(service.getTodos()) // 【新增】嘗試讀取資料
    ).rejects.toThrow('Todo 儲存資料格式錯誤'); // 【新增】確認正確回傳錯誤

  }); // 【新增】結束錯誤資料測試

}); // 【新增】結束 LocalTodoService 測試群組
