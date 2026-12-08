import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';
import { forkJoin, Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';


@Component({
  selector: 'app-tasks',
  imports: [FormsModule, DatePipe, MatDatepickerModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatCardModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  tasks: Task[] = [];
  newTask: Task = {};
  isProcessing = false;

  constructor(
    private tasksService: TasksService,
  ){}

  ngOnInit(): void {
    this.tasksService.index().subscribe((tasks) => {
      this.tasks = tasks;
    });
  }

  addTask(): void{
    if (!this.newTask.title?.trim()){
      return;
    }

    this.newTask.completed = false;
    this.newTask.archived = false;
    this.isProcessing = true;

    this.tasks.unshift(this.newTask);

    this.tasksService.post(this.newTask).subscribe(() => {
      this.newTask = {};
      this.isProcessing = false;
      this.ngOnInit();
    });
  }

  handleChange(task: Task): void {
    this.tasksService.put(task).subscribe({
      error: (err) => {
        alert(err.message);
        this.ngOnInit();
      }
    });
  }

  archiveCompleted(): void {
    const ovservables: Observable<any>[] = [];
    for (const task of this.tasks){
      if (!task.completed){
        continue;
      }
      task.archived = true;
      ovservables.push(this.tasksService.put(task));
    }
    forkJoin(ovservables).subscribe(() => {
      this.ngOnInit();
    });
  }

  canAddTask(): boolean {
    return !this.isProcessing && !!this.newTask.title?.trim();
  }

  canArchiveCompleted(): boolean {
    return this.tasks.some((task) => task.completed);
  }
}