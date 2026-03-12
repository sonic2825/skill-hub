import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { SearchModule } from "../search/search.module";
import { StorageModule } from "../storage/storage.module";
import { BundleInspectorService } from "./bundle-inspector.service";
import { SkillsController } from "./skills.controller";
import { SkillsService } from "./skills.service";

@Module({
  imports: [AuthModule, StorageModule, SearchModule],
  controllers: [SkillsController],
  providers: [SkillsService, BundleInspectorService],
  exports: [SkillsService],
})
export class SkillsModule {}
