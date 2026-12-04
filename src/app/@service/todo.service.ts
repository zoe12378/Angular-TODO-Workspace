import { Injectable, signal, computed } from '@angular/core'; // 匯入 Injectable 裝飾器與 Signal 函式
import { TODO } from '../@models/todo.model';

@Injectable({ // 宣告這個類別可由 Angular 的依賴注入系統管理
  providedIn: 'root' // 在應用程式根層級提供 Service
})
export class TodoService { // 建立 TodoService 類別
  constructor(){
    this.loadTodos();
    this.loadNextId();
  }
  private _todoList = signal<TODO[]>([]); // 建立儲存 Todo 任務的 Signal
  readonly todoList = this._todoList.asReadonly();
  private nextId = 1;

  allCompleted = computed(() => 
    this._todoList().length > 0 &&
    this._todoList().every(item => item.completed)
  );

  saveTodos(){
    localStorage.setItem('todos',JSON.stringify(this._todoList()));
  }

  loadTodos(){
    try{
      const todo = localStorage.getItem('todos'); // 取得todo陣列
      if(todo !== null){ //是否為空
        const todolist = JSON.parse(todo); //json字串轉成js資料
        if(Array.isArray(todolist)){ //是否是陣列
          const isValid = todolist.every(todo =>
            todo !== null //存在
            && typeof todo === "object" //是物件
            && Number.isSafeInteger(todo.id)  //id是整數
            && todo.id > 0 //id是正的
            && typeof todo.thing === "string"  //thing是字串
            && todo.thing.trim() !== '' //thing不為空白
            && typeof todo.completed === "boolean"  //完成是boolean
            && typeof todo.editing === "boolean"); //編輯是boolean
          const ids = todolist.map(todo => todo.id);
          const isUnique = ids.length === new Set(ids).size;
          if(isValid && isUnique){
            const restoredTodos = todolist.map(todo => 
              ({...todo, thing: todo.thing.trim(), editing: false})
            );
            this._todoList.set(restoredTodos);
          }else{
            console.log("儲存值不符合規定");
            this._todoList.set([]);
          }
        }else{
          console.log("儲存值必須是陣列");
          this._todoList.set([]);
        }
      }
    }catch(error){
      console.error('資料錯誤',error);
      this._todoList.set([]);
    }
  }

  saveNextId(){
    localStorage.setItem('nextId',String(this.nextId));
  }

  loadNextId(){
    const nextid = localStorage.getItem('nextId'); //取得nextId
    const ids = this._todoList().map(todo => todo.id); //取出陣列的id們
    let maxId = Math.max(...ids); //抓最大id
    if(maxId === -Infinity){ //若id陣列為空，抓到的最大id是-Infinity
      maxId = 0;
    }
    if(nextid !== null){ //是否存在
      const nextID = Number(nextid); //json字串轉成數字
      if(Number.isInteger(nextID) //是否為整數
        && (nextID > maxId //是否大於最大值
        && nextID > 0)){ //是否大於0
        this.nextId = nextID;
      }else{
        console.log('nextId必須為整數，且大於maxId');
        this.nextId = maxId + 1;
      }      
    }else{
      console.log('nextId不可為空');
      this.nextId = maxId + 1;
    }
  }

  resetTodos(){
    this._todoList.set([]);
    this.nextId = 1;
    this.saveTodos();
    this.saveNextId();
  }
  delete(id: number){
    this._todoList.update(todos => 
      todos.filter(todo => todo.id !== id)
    );
    this.saveTodos();
  }

  add(value: string){
    value = value.trim();
    if(value !== ""){
      this._todoList.update(current => [...current, {
        id: this.nextId,
        thing: value,
        completed: false,
        editing: false,
      }]);
      this.nextId++;
      this.saveTodos();
      this.saveNextId();
    }else{
      console.log("任務不可為空");
      return;
    }
  }

  changeCheckbox(id: number){
    this._todoList.update(value =>
      value.map(item => 
      item.id === id 
      ? {... item, completed: !item.completed} 
      : item
    ));
    this.saveTodos();
  }

  update(id: number, newValue: string) {
    newValue = newValue.trim();
    if(newValue !== ""){
      this._todoList.update(list =>
        list.map(item => 
          item.id === id
          ? {...item, thing : newValue, editing : false}
          : item
        )
      );
      this.saveTodos();
    }else{
      console.log("任務不可為空")
      return;
    }
  }

  deleteCompleted(){
    this._todoList.update(item =>
      item.filter(item => !item.completed)
    );
    this.saveTodos();
  }

  edit(id: number){
    this._todoList.update(list =>
      list.map(item =>
        item.id === id
        ? {...item, editing: true}
        : item
      )
    );
  }

  cancelUpdate(id: number){
    this._todoList.update(list =>
      list.map(item =>
        item.id === id
        ? {...item, editing: false}
        : item
      )
    );
  }


  changeAllCheckbox(){
    const status = !this.allCompleted();
    this._todoList.update(list =>
      list.map(item => 
        ({... item, completed: status})
      )
    );
    this.saveTodos();
  }

}