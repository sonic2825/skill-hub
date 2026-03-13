import { Body, Controller, Post, Req } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { AuthenticatedRequest } from "../common/types/authenticated-request";
import { SearchDto } from "./search.dto";
import { SearchService } from "./search.service";

@Controller("search")
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly authService: AuthService,
  ) {}

  @Post()
  async search(@Body() body: SearchDto, @Req() request: AuthenticatedRequest) {
    request.user = await this.authService.resolveMockUser(request.headers["x-mock-user"] as string | undefined);
    return { success: true, data: await this.searchService.search(body.query) };
  }
}
