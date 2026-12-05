
import { Routes } from '@angular/router'; // 匯入路由型別
import { Home } from './pages/home/home'; // 匯入首頁
import { Settings } from './pages/settings/settings'; // 匯入設定頁
import { TodoPage } from './pages/todo-page/todo-page'; // 匯入原本 Todo 頁面
import { TodoDetail } from './pages/todo-detail/todo-detail'; // 匯入 Todo 詳情頁
import { NotFound } from './pages/not-found/not-found'; // 匯入 404 頁面
import { FormPractice } from './pages/form-practice/form-practice'; // 匯入表單練習頁
import { ApiTodos } from './pages/api-todos/api-todos'; // 【新增】匯入 API 測試頁面

export const routes: Routes = [ // 定義路由清單
  { path: '', component: Home }, // 首頁
  { path: 'settings', component: Settings }, // 設定頁
  { path: 'todos', component: TodoPage }, // 原本的 Todo
  { path: 'todos/:id', component: TodoDetail }, // Todo 詳情
  { path: 'form-practice', component: FormPractice }, // 表單練習
  { path: 'api-todos', component: ApiTodos }, // 【新增】API 測試頁面
  { path: '**', component: NotFound } // 找不到路由時顯示 404
]; // 結束路由設定
