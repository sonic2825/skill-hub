import { SearchService } from "./search.service";

describe("SearchService", () => {
  it("returns empty array for blank query", async () => {
    const prisma = {
      $queryRawUnsafe: jest.fn(),
    } as any;

    const service = new SearchService(prisma);
    await expect(service.search("   ")).resolves.toEqual([]);
    expect(prisma.$queryRawUnsafe).not.toHaveBeenCalled();
  });
});
