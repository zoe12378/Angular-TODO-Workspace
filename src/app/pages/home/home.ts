
import { Component } from '@angular/core'; // 匯入 Angular 元件功能
import { RouterLink } from '@angular/router'; // 【新增】讓首頁可以使用路由連結

@Component({ // 定義首頁元件
  selector: 'app-home', // 設定首頁元件名稱
  imports: [RouterLink], // 【新增】註冊 RouterLink
  styleUrl: './home.css', // 指定首頁 CSS
  templateUrl: './home.html', // 指定首頁 HTML
}) // 結束元件設定
export class Home {} // 保留首頁元件類別
