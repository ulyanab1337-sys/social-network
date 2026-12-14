import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
describe('UsersService', () => {
    let service;
    beforeEach(async () => {
        const module = await Test.createTestingModule({
            providers: [UsersService],
        }).compile();
        service = module.get(UsersService);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
//# sourceMappingURL=users.service.spec.js.map