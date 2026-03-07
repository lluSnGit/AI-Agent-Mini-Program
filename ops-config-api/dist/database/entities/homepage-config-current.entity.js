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
exports.HomepageConfigCurrentEntity = void 0;
const typeorm_1 = require("typeorm");
let HomepageConfigCurrentEntity = class HomepageConfigCurrentEntity {
};
exports.HomepageConfigCurrentEntity = HomepageConfigCurrentEntity;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: 'int' }),
    __metadata("design:type", Number)
], HomepageConfigCurrentEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 64 }),
    __metadata("design:type", String)
], HomepageConfigCurrentEntity.prototype, "versionId", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ type: 'datetime' }),
    __metadata("design:type", Date)
], HomepageConfigCurrentEntity.prototype, "updatedAt", void 0);
exports.HomepageConfigCurrentEntity = HomepageConfigCurrentEntity = __decorate([
    (0, typeorm_1.Entity)({ name: 'homepage_config_current' })
], HomepageConfigCurrentEntity);
//# sourceMappingURL=homepage-config-current.entity.js.map