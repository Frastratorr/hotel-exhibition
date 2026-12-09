-- AlterTable
ALTER TABLE "Scene" ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];
