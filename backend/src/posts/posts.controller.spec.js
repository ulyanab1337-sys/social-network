import { Test, TestingModule } from '@nestjs/testing';
import { PostsController } from './posts.controller.js';
describe('PostsController', () => {
    let controller;
    beforeEach(async () => {
        const module = await Test.createTestingModule({
            controllers: [PostsController],
        }).compile();
        controller = module.get(PostsController);
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
//# sourceMappingURL=posts.controller.spec.js.map