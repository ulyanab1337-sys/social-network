"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.App = void 0;
const core_1 = require("@angular/core");
const router_1 = require("@angular/router");
@(0, core_1.Component)({
    imports: [router_1.RouterOutlet],
    selector: 'app-root',
    styleUrl: './app.css',
    templateUrl: './app.html',
})
class App {
    title = (0, core_1.signal)('social-network');
}
exports.App = App;
//# sourceMappingURL=app.js.map