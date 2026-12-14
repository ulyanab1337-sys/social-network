import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
@Controller()
export class AppController {
    appService;
    constructor(appService) {
        this.appService = appService;
    }
    @Get()
    getHello() {
        return this.appService.getHello();
    }
}
//# sourceMappingURL=app.controller.js.map