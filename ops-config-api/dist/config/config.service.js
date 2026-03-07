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
exports.ConfigService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const node_crypto_1 = require("node:crypto");
const typeorm_2 = require("typeorm");
const audit_service_1 = require("../audit/audit.service");
const homepage_config_current_entity_1 = require("../database/entities/homepage-config-current.entity");
const homepage_config_version_entity_1 = require("../database/entities/homepage-config-version.entity");
const default_homepage_config_1 = require("./schemas/default-homepage-config");
const homepage_config_schema_1 = require("./schemas/homepage-config.schema");
let ConfigService = class ConfigService {
    constructor(dataSource, auditService, versionRepo, currentRepo) {
        this.dataSource = dataSource;
        this.auditService = auditService;
        this.versionRepo = versionRepo;
        this.currentRepo = currentRepo;
    }
    async onModuleInit() {
        const current = await this.currentRepo.findOne({ where: { id: 1 } });
        if (current) {
            return;
        }
        await this.publish(default_homepage_config_1.defaultHomepageConfig, null, 'system-initial-seed');
    }
    hashConfig(config) {
        return (0, node_crypto_1.createHash)('sha256').update(JSON.stringify(config)).digest('hex');
    }
    async getCurrentVersionEntity() {
        const current = await this.currentRepo.findOne({ where: { id: 1 } });
        if (!current) {
            return null;
        }
        return this.versionRepo.findOne({ where: { versionId: current.versionId } });
    }
    async getCurrentConfig() {
        const version = await this.getCurrentVersionEntity();
        if (!version) {
            return null;
        }
        return {
            versionId: version.versionId,
            configHash: version.configHash,
            schemaVersion: version.schemaVersion,
            config: version.configJson,
            publishedAt: version.createdAt
        };
    }
    async getPublicConfig() {
        const current = await this.getCurrentConfig();
        if (!current) {
            return null;
        }
        return {
            etag: `W/\"${current.configHash}\"`,
            config: current.config,
            versionId: current.versionId,
            schemaVersion: current.schemaVersion,
            publishedAt: current.publishedAt
        };
    }
    async publish(rawConfig, actorId, publishNote) {
        let validated;
        try {
            validated = (0, homepage_config_schema_1.validateAndNormalizeHomepageConfig)(rawConfig);
        }
        catch (error) {
            throw new common_1.BadRequestException({
                message: '配置结构不合法',
                detail: error
            });
        }
        const nowIso = new Date().toISOString();
        const versionId = (0, node_crypto_1.randomUUID)();
        const config = {
            ...validated,
            configVersion: versionId,
            updatedAt: nowIso
        };
        const configHash = this.hashConfig(config);
        await this.dataSource.transaction(async (transactionManager) => {
            await transactionManager.getRepository(homepage_config_version_entity_1.HomepageConfigVersionEntity).save({
                versionId,
                schemaVersion: config.schemaVersion,
                configJson: config,
                configHash,
                publishedBy: actorId,
                publishNote: publishNote ?? null
            });
            await transactionManager.getRepository(homepage_config_current_entity_1.HomepageConfigCurrentEntity).upsert({
                id: 1,
                versionId
            }, ['id']);
        });
        await this.auditService.write('CONFIG_PUBLISH', actorId, {
            versionId,
            configHash,
            publishNote: publishNote ?? null
        });
        return {
            versionId,
            configHash,
            schemaVersion: config.schemaVersion,
            config,
            publishedAt: nowIso
        };
    }
    async listVersions(limit) {
        const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 20;
        const versions = await this.versionRepo.find({
            order: { createdAt: 'DESC' },
            take: safeLimit
        });
        const current = await this.currentRepo.findOne({ where: { id: 1 } });
        return versions.map((item) => ({
            versionId: item.versionId,
            schemaVersion: item.schemaVersion,
            configHash: item.configHash,
            publishNote: item.publishNote,
            publishedBy: item.publishedBy,
            createdAt: item.createdAt,
            isCurrent: current?.versionId === item.versionId
        }));
    }
    async rollback(versionId, actorId, reason) {
        const target = await this.versionRepo.findOne({ where: { versionId } });
        if (!target) {
            throw new common_1.NotFoundException('版本不存在');
        }
        await this.currentRepo.upsert({
            id: 1,
            versionId
        }, ['id']);
        await this.auditService.write('CONFIG_ROLLBACK', actorId, {
            versionId,
            reason: reason ?? null
        });
        return {
            versionId,
            configHash: target.configHash,
            schemaVersion: target.schemaVersion,
            config: target.configJson,
            publishedAt: target.createdAt
        };
    }
};
exports.ConfigService = ConfigService;
exports.ConfigService = ConfigService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, typeorm_1.InjectRepository)(homepage_config_version_entity_1.HomepageConfigVersionEntity)),
    __param(3, (0, typeorm_1.InjectRepository)(homepage_config_current_entity_1.HomepageConfigCurrentEntity)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        audit_service_1.AuditService,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ConfigService);
//# sourceMappingURL=config.service.js.map