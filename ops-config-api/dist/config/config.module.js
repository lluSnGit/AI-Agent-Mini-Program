"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const audit_service_1 = require("../audit/audit.service");
const audit_log_entity_1 = require("../database/entities/audit-log.entity");
const homepage_config_current_entity_1 = require("../database/entities/homepage-config-current.entity");
const homepage_config_version_entity_1 = require("../database/entities/homepage-config-version.entity");
const config_admin_controller_1 = require("./config.admin.controller");
const config_public_controller_1 = require("./config.public.controller");
const config_service_1 = require("./config.service");
let ConfigModule = class ConfigModule {
};
exports.ConfigModule = ConfigModule;
exports.ConfigModule = ConfigModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                homepage_config_version_entity_1.HomepageConfigVersionEntity,
                homepage_config_current_entity_1.HomepageConfigCurrentEntity,
                audit_log_entity_1.AuditLogEntity
            ])
        ],
        providers: [config_service_1.ConfigService, audit_service_1.AuditService],
        controllers: [config_admin_controller_1.ConfigAdminController, config_public_controller_1.ConfigPublicController],
        exports: [config_service_1.ConfigService]
    })
], ConfigModule);
//# sourceMappingURL=config.module.js.map