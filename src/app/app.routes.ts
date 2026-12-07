
import { Routes } from '@angular/router'; // 匯入路由型別
import { Home } from './pages/home/home'; // 匯入首頁
import { TodoPage } from './pages/todo-page/todo-page'; // 匯入 Todo 頁面
import { TodoDetail } from './pages/todo-detail/todo-detail'; // 匯入 Todo 詳情頁
import { NotFound } from './pages/not-found/not-found'; // 匯入 404 頁面
import { Login } from './pages/login/login'; // 匯入登入頁面
import { authGuard } from './guards/auth.guard'; // 匯入登入驗證 Guard

export const routes: Routes = [ // 定義網站路由

  { path: '', component: Home }, // 保留重新設計的首頁

  { path: 'login', component: Login }, // 保留模擬登入頁

  { // 定義 Todo 頁面
    path: 'todos', // Todo 路徑
    component: TodoPage, // 使用 TodoPage 元件
    canActivate: [authGuard] // 保留登入驗證
  }, // 結束 Todo 路由

  { // 定義任務詳情
    path: 'todos/:id', // 動態 ID 路由
    component: TodoDetail, // 使用 TodoDetail 元件
    canActivate: [authGuard] // 保留登入驗證
  }, // 結束詳情路由

  // 【修改】移除 form-practice 練習路由
  // 【修改】移除 settings 設定路由

  { path: '**', component: NotFound } // 保留 404 頁面

]; // 結束路由設定
