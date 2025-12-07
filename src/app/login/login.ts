import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {

  employeeId: string = '';
  password: string = '';
  isLoading: boolean = false;
  errorMsg: string = '';

  constructor(private http: HttpClient, private router: Router) { }

  login() {
    this.isLoading = true;
    this.errorMsg = '';

    const loginData = {
      EmployeeId: this.employeeId,
      Password: this.password
    };

    this.http.post("http://localhost:3000/api/login", loginData)
      .subscribe({
        next: (res: any) => {
          console.log("Login Response:", res);

          if (res.status === "SUCCESS") {

            // Store EmpID correctly
            localStorage.setItem("employee_id", res.employeeId);
            console.log("Saved employee_id:", res.employeeId);

            // Navigate to dashboard profile
            this.router.navigate(['/dashboard/profile']);
            
          } else {
            this.errorMsg = res.message || "Invalid Credentials";
          }

          this.isLoading = false;
        },
        error: (err) => {
          console.error("Login API Error:", err);
          this.errorMsg = "Login Failed, Server Error";
          this.isLoading = false;
        }
      });
  }
}
