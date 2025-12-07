import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-leave-request',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './leave-request.html',
  styleUrls: ['./leave-request.css']
})
export class LeaveRequestComponent implements OnInit {

  leaveList = signal<any[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const employeeId = localStorage.getItem('employee_id'); // 👈 correct key

    if (!employeeId) {
      this.errorMessage.set("Employee ID missing!");
      return;
    }

    this.getLeaveRequests(employeeId);
  }

  getLeaveRequests(employeeId: string) {
    this.loading.set(true);
    this.errorMessage.set(null);

    const url = `http://localhost:3000/api/leave-request/${employeeId}`; // 👈 correct API

    this.http.get<any[]>(url).subscribe({
      next: (res) => {
        console.log("Leave Req Response:", res);
        this.leaveList.set(res || []);
        this.loading.set(false);
      },
      error: (error) => {
        console.error("Leave Req Error:", error);
        this.errorMessage.set('Failed to load leave data');
        this.loading.set(false);
      }
    });
  }
}
