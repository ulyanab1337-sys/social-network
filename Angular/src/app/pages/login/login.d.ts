import { Router } from '@angular/router';
import { ApiService } from '../../services/api';
export declare class LoginComponent {
    private apiService;
    private router;
    email: string;
    password: string;
    errorMessage: string;
    constructor(apiService: ApiService, router: Router);
    onLogin(): void;
}
//# sourceMappingURL=login.d.ts.map