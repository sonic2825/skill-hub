import { Body, Controller, Post, Req } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { SearchDto } from "./search.dto";
import { SearchService } from "./search.service";

@Controller("search")
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly authService: AuthService,
  ) {}

  @Post()
  async search(@Body() body: SearchDto, @Req() request: { headers: Record<string, string | undefined> }) {
    request["user"] = await this.authService.resolveMockUser(request.headers["x-mock-user"]);
    return { success: true, data: await this.searchService.search(body.query) };
  }
}
