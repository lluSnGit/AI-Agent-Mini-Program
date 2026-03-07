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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const bcryptjs_1 = require("bcryptjs");
const typeorm_2 = require("typeorm");
const env_1 = require("../common/env");
const admin_user_entity_1 = require("../database/entities/admin-user.entity");
let AuthService = class AuthService {
    constructor(adminUserRepo, jwtService) {
        this.adminUserRepo = adminUserRepo;
        this.jwtService = jwtService;
    }
    async onModuleInit() {
        const existing = await this.adminUserRepo.findOne({ where: { username: env_1.env.ADMIN_USERNAME } });
        if (existing) {
            return;
        }
        await this.adminUserRepo.save({
            username: env_1.env.ADMIN_USERNAME,
            passwordHash: (0, bcryptjs_1.hashSync)(env_1.env.ADMIN_PASSWORD, 10),
            displayName: '管理员'
        });
    }
    async login(username, password) {
        const admin = await this.adminUserRepo.findOne({ where: { username } });
        if (!admin || !(0, bcryptjs_1.compareSync)(password, admin.passwordHash)) {
            throw new common_1.UnauthorizedException('账号或密码错误');
        }
        const accessToken = await this.jwtService.signAsync({
            sub: String(admin.id),
            username: admin.username
        });
        return {
            accessToken,
            expiresIn: env_1.env.JWT_EXPIRES_IN,
            admin: {
                id: String(admin.id),
                username: admin.username,
                displayName: admin.displayName
            }
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(admin_user_entity_1.AdminUserEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map