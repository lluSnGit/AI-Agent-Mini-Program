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
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomepageConfigVersionEntity = void 0;
const typeorm_1 = require("typeorm");
let HomepageConfigVersionEntity = class HomepageConfigVersionEntity {
};
exports.HomepageConfigVersionEntity = HomepageConfigVersionEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], HomepageConfigVersionEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 64, unique: true }),
    __metadata("design:type", String)
], HomepageConfigVersionEntity.prototype, "versionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], HomepageConfigVersionEntity.prototype, "schemaVersion", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json' }),
    __metadata("design:type", Object)
], HomepageConfigVersionEntity.prototype, "configJson", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 128 }),
    __metadata("design:type", String)
], HomepageConfigVersionEntity.prototype, "configHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", Object)
], HomepageConfigVersionEntity.prototype, "publishedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", Object)
], HomepageConfigVersionEntity.prototype, "publishNote", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ type: 'datetime' }),
    __metadata("design:type", Date)
], HomepageConfigVersionEntity.prototype, "createdAt", void 0);
exports.HomepageConfigVersionEntity = HomepageConfigVersionEntity = __decorate([
    (0, typeorm_1.Entity)({ name: 'homepage_config_versions' })
], HomepageConfigVersionEntity);
//# sourceMappingURL=homepage-config-version.entity.js.map