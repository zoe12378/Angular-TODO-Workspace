import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Settings } from './pages/settings/settings';
import { TodoPage } from './pages/todo-page/todo-page';
import { TodoDetail } from './pages/todo-detail/todo-detail';
import { NotFound } from './pages/not-found/not-found';
import { FormPractice } from './pages/form-practice/form-practice';
export const routes: Routes = [
    { path: '', component: Home },
    { path: 'settings', component: Settings},
    { path: 'todos', component: TodoPage },
    { path: 'todos/:id', component: TodoDetail },
    { path: 'form-practice', component: FormPractice },
    { path: '**', component: NotFound }
];
