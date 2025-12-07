import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-payslip',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payslip.html',
  styleUrls: ['./payslip.css']
})
export class PayslipComponent implements OnInit {

  payslipDetails: any[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const empId = localStorage.getItem('employee_id');

    if (!empId) {
      this.errorMessage = 'Employee ID not found in local storage!';
      return;
    }

    this.fetchPayslip(empId);
  }

  fetchPayslip(empId: string) {
    this.isLoading = true;

    this.http.get<any[]>(`http://localhost:3000/api/payslip/${empId}`).subscribe({
      next: (response) => {
        this.payslipDetails = response || [];
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Error loading payslip!';
        this.isLoading = false;
      }
    });
  }
downloadPDF() {
  const empId = localStorage.getItem('employee_id');

  if (!empId) {
    alert('Employee ID missing. Please login again.');
    return;
  }

  const apiUrl = `http://localhost:3000/api/payslip/${empId}/pdf`;

  this.http.get(apiUrl, { responseType: 'arraybuffer' }).subscribe(
    (response: ArrayBuffer) => {
      const blob = new Blob([response], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip_${empId}.pdf`;
      a.click();

      URL.revokeObjectURL(url);
    },
    (error) => {
      alert('PDF Download Failed! Check Backend.');
      console.error(error);
    }
  );
}

}