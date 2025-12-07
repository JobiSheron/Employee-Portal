import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {

  profile: any = null;
  loading = false;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const empId = localStorage.getItem('employee_id');
    if (!empId) {
      this.errorMessage = "Employee ID is missing!";
      return;
    }

    this.getProfile(empId);
  }

  getProfile(employeeId: string) {
    this.loading = true;
    const apiUrl = `http://localhost:3000/api/profile/${employeeId}`;

    this.http.get(apiUrl).subscribe({
      next: (response) => {
        console.log("Profile API Response:", response);
        this.profile = response;
        this.loading = false;

        this.cdRef.detectChanges();  // 👈 Force UI update!
      },
      error: (error) => {
        console.error("Profile API Error:", error);
        this.errorMessage = "Error loading profile!";
        this.loading = false;

        this.cdRef.detectChanges();  // 👈 Also here
      }
    });
  }
}
