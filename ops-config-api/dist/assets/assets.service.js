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
exports.AssetsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const node_crypto_1 = require("node:crypto");
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const typeorm_2 = require("typeorm");
const env_1 = require("../common/env");
const asset_entity_1 = require("../database/entities/asset.entity");
function buildOssClientIfEnabled() {
    if (!env_1.env.OSS_ENABLED) {
        return null;
    }
    if (!env_1.env.OSS_REGION || !env_1.env.OSS_BUCKET || !env_1.env.OSS_ACCESS_KEY_ID || !env_1.env.OSS_ACCESS_KEY_SECRET) {
        throw new common_1.BadRequestException('OSS configuration is incomplete');
    }
    const OSS = require('ali-oss');
    return new OSS({
        region: env_1.env.OSS_REGION,
        bucket: env_1.env.OSS_BUCKET,
        endpoint: env_1.env.OSS_ENDPOINT || undefined,
        accessKeyId: env_1.env.OSS_ACCESS_KEY_ID,
        accessKeySecret: env_1.env.OSS_ACCESS_KEY_SECRET
    });
}
let AssetsService = class AssetsService {
    constructor(assetRepo) {
        this.assetRepo = assetRepo;
    }
    async upload(file, folder = 'homepage', actorId = null) {
        if (!file) {
            throw new common_1.BadRequestException('请上传文件');
        }
        const fileHash = (0, node_crypto_1.createHash)('sha256').update(file.buffer).digest('hex');
        const extension = (0, node_path_1.extname)(file.originalname) || '.png';
        const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, '') || 'homepage';
        const fileName = `${(0, node_crypto_1.randomUUID)()}${extension}`;
        const storageKey = `${safeFolder}/${fileName}`;
        const assetLocalRoot = (0, node_path_1.resolve)(process.cwd(), env_1.env.ASSET_LOCAL_DIR);
        let url;
        const ossClient = buildOssClientIfEnabled();
        if (ossClient) {
            const result = await ossClient.put(storageKey, file.buffer, {
                headers: {
                    'Content-Type': file.mimetype
                }
            });
            url = result.url;
        }
        else {
            const targetPath = (0, node_path_1.resolve)(assetLocalRoot, storageKey);
            await (0, promises_1.mkdir)((0, node_path_1.resolve)(assetLocalRoot, safeFolder), { recursive: true });
            await (0, promises_1.writeFile)(targetPath, file.buffer);
            url = `${env_1.env.ASSET_BASE_URL.replace(/\/$/, '')}/${storageKey}`;
        }
        const record = await this.assetRepo.save({
            url,
            storageKey,
            fileHash,
            mimeType: file.mimetype,
            size: file.size,
            uploadedBy: actorId
        });
        return {
            id: record.id,
            url: record.url,
            storageKey: record.storageKey,
            mimeType: record.mimeType,
            size: record.size,
            createdAt: record.createdAt
        };
    }
};
exports.AssetsService = AssetsService;
exports.AssetsService = AssetsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(asset_entity_1.AssetEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AssetsService);
//# sourceMappingURL=assets.service.js.map