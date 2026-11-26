-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN     "category" TEXT,
ADD COLUMN     "cuisine" TEXT,
ADD COLUMN     "tags" JSONB,
ADD COLUMN     "unusedIngredients" JSONB;
