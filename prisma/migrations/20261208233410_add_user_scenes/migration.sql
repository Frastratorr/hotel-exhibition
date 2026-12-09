-- CreateTable
CREATE TABLE "Scene" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "modelUrl" TEXT NOT NULL,
    "doorId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "authorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Scene_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Scene_doorId_key" ON "Scene"("doorId");

-- CreateIndex
CREATE INDEX "Scene_authorId_idx" ON "Scene"("authorId");

-- CreateIndex
CREATE INDEX "Scene_status_idx" ON "Scene"("status");

-- AddForeignKey
ALTER TABLE "Scene" ADD CONSTRAINT "Scene_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
