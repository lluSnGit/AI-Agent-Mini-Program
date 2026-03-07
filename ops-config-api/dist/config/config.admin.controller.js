"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigAdminController = void 0;
const common_1 = require("@nestjs/common");
const current_admin_decorator_1 = require("../auth/decorators/current-admin.decorator");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const publish_homepage_config_dto_1 = require("./dto/publish-homepage-config.dto");
const rollback_homepage_config_dto_1 = require("./dto/rollback-homepage-config.dto");
const config_service_1 = require("./config.service");
let ConfigAdminController = class ConfigAdminController {
    constructor(configService) {
        this.configService = configService;
    }
    async getCurrent() {
        return this.configService.getCurrentConfig();
    }
    async publish(body, admin) {
        return this.configService.publish(body.config, admin?.id ?? null, body.publishNote);
    }
    async versions(limit = 20) {
        return this.configService.listVersions(limit);
    }
    async rollback(body, admin) {
        return this.configService.rollback(body.versionId, admin?.id ?? null, body.reason);
    }
};
exports.ConfigAdminController = ConfigAdminController;
__decorate([
    (0, common_1.Get)('/current'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ConfigAdminController.prototype, "getCurrent", null);
__decorate([
    (0, common_1.Put)('/publish'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_admin_decorator_1.CurrentAdmin)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [publish_homepage_config_dto_1.PublishHomepageConfigDto, Object]),
    __metadata("design:returntype", Promise)
], ConfigAdminController.prototype, "publish", null);
__decorate([
    (0, common_1.Get)('/versions'),
    __param(0, (0, common_1.Query)('limit', new common_1.ParseIntPipe({ optional: true }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ConfigAdminController.prototype, "versions", null);
__decorate([
    (0, common_1.Post)('/rollback'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_admin_decorator_1.CurrentAdmin)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [rollback_homepage_config_dto_1.RollbackHomepageConfigDto, Object]),
    __metadata("design:returntype", Promise)
], ConfigAdminController.prototype, "rollback", null);
exports.ConfigAdminController = ConfigAdminController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('/v1/admin/config/homepage'),
    __metadata("design:paramtypes", [config_service_1.ConfigService])
], ConfigAdminController);
//# sourceMappingURL=config.admin.controller.js.map