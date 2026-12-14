import { Router } from '@angular/router';
import { ApiService } from '../../services/api';
export declare class RegisterComponent {
    private apiService;
    private router;
    name: string;
    email: string;
    password: string;
    errorMessage: string;
    avatar: string;
    availableAvatars: string[];
    constructor(apiService: ApiService, router: Router);
    onRegister(): void;
}
//# sourceMappingURL=register.d.ts.map