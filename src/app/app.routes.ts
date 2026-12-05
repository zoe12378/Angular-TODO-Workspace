
import { Routes } from '@angular/router'; // 匯入 Angular 路由型別
import { Home } from './pages/home/home'; // 匯入首頁
import { Settings } from './pages/settings/settings'; // 匯入設定頁
import { TodoPage } from './pages/todo-page/todo-page'; // 匯入 Todo 頁面
import { TodoDetail } from './pages/todo-detail/todo-detail'; // 匯入 Todo 詳情頁
import { NotFound } from './pages/not-found/not-found'; // 匯入 404 頁面
import { FormPractice } from './pages/form-practice/form-practice'; // 匯入表單練習頁
import { Login } from './pages/login/login'; // 【新增】匯入 Mock 登入頁面
import { authGuard } from './guards/auth.guard'; // 【新增】匯入路由守衛

export const routes: Routes = [ // 定義應用程式路由

  { path: '', component: Home }, // 首頁不需要登入

  { path: 'login', component: Login }, // 【新增】登入頁面不需要驗證

  { // 【修改】設定需要登入的 Todo 頁面
    path: 'todos', // Todo 路徑
    component: TodoPage, // 指定 Todo 元件
    canActivate: [authGuard] // 【新增】進入前檢查登入狀態
  }, // 結束 Todo 路由

  { // 【修改】設定需要登入的 Todo 詳情頁
    path: 'todos/:id', // Todo 詳情路徑
    component: TodoDetail, // 指定 TodoDetail 元件
    canActivate: [authGuard] // 【新增】進入前檢查登入狀態
  }, // 結束詳情路由

  { path: 'form-practice', component: FormPractice }, // 表單練習頁

  { path: 'settings', component: Settings }, // 設定頁

  { path: '**', component: NotFound } // 找不到路徑時顯示 404

]; // 結束路由設定
