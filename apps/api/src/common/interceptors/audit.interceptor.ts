import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable, tap } from "rxjs";
import { AuditService } from "../../audit/audit.service";
import { AUDIT_ACTION_KEY } from "../decorators/audit-action.decorator";

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly auditService: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const metadata = this.reflector.get<{ action: string; objectType: string } | undefined>(
      AUDIT_ACTION_KEY,
      context.getHandler(),
    );

    if (!metadata) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const actor = request.user;

    return next.handle().pipe(
      tap(async (result: any) => {
        const objectId =
          result?.data?.id ??
          result?.data?.skillVersion?.id ??
          result?.data?.skill?.id ??
          request.params.skillVersionId ??
          request.params.slug ??
          "unknown";

        await this.auditService.log({
          action: metadata.action,
          actorId: actor?.id,
          actorLabel: actor?.email ?? "anonymous",
          objectId,
          objectType: metadata.objectType,
          metadataJson: {
            method: request.method,
            path: request.url,
          },
        });
      }),
    );
  }
}
