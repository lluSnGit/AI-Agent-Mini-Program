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
exports.ConfigPublicController = void 0;
const common_1 = require("@nestjs/common");
const config_service_1 = require("./config.service");
let ConfigPublicController = class ConfigPublicController {
    constructor(configService) {
        this.configService = configService;
    }
    async getConfig(req, res) {
        const result = await this.configService.getPublicConfig();
        if (!result) {
            throw new common_1.NotFoundException('暂无配置');
        }
        const ifNoneMatch = req.headers['if-none-match'];
        if (ifNoneMatch && ifNoneMatch === result.etag) {
            res.status(304).send();
            return;
        }
        res.setHeader('ETag', result.etag);
        res.setHeader('Cache-Control', 'no-cache');
        res.json({
            schemaVersion: result.schemaVersion,
            versionId: result.versionId,
            publishedAt: result.publishedAt,
            config: result.config
        });
    }
};
exports.ConfigPublicController = ConfigPublicController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ConfigPublicController.prototype, "getConfig", null);
exports.ConfigPublicController = ConfigPublicController = __decorate([
    (0, common_1.Controller)('/v1/public/config/homepage'),
    __metadata("design:paramtypes", [config_service_1.ConfigService])
], ConfigPublicController);
//# sourceMappingURL=config.public.controller.js.map