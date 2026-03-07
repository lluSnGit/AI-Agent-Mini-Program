"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const node_path_1 = require("node:path");
const assets_module_1 = require("./assets/assets.module");
const auth_module_1 = require("./auth/auth.module");
const env_1 = require("./common/env");
const config_module_1 = require("./config/config.module");
const admin_user_entity_1 = require("./database/entities/admin-user.entity");
const asset_entity_1 = require("./database/entities/asset.entity");
const audit_log_entity_1 = require("./database/entities/audit-log.entity");
const homepage_config_current_entity_1 = require("./database/entities/homepage-config-current.entity");
const homepage_config_version_entity_1 = require("./database/entities/homepage-config-version.entity");
const entities = [
    admin_user_entity_1.AdminUserEntity,
    homepage_config_version_entity_1.HomepageConfigVersionEntity,
    homepage_config_current_entity_1.HomepageConfigCurrentEntity,
    asset_entity_1.AssetEntity,
    audit_log_entity_1.AuditLogEntity
];
const dbConfig = env_1.env.DB_TYPE === 'sqlite'
    ? {
        type: 'sqlite',
        database: (0, node_path_1.resolve)(env_1.env.SQLITE_PATH),
        synchronize: true,
        logging: false,
        entities
    }
    : {
        type: 'mysql',
        host: env_1.env.MYSQL_HOST,
        port: env_1.env.MYSQL_PORT,
        username: env_1.env.MYSQL_USER,
        password: env_1.env.MYSQL_PASSWORD,
        database: env_1.env.MYSQL_DATABASE,
        synchronize: env_1.env.MYSQL_SYNC,
        logging: false,
        entities
    };
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRoot(dbConfig),
            auth_module_1.AuthModule,
            config_module_1.ConfigModule,
            assets_module_1.AssetsModule
        ]
    })
], AppModule);
//# sourceMappingURL=app.module.js.map