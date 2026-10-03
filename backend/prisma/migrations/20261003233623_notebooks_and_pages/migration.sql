/*
  Warnings:

  - You are about to drop the column `time_spent_sec` on the `Category` table. All the data in the column will be lost.
  - You are about to alter the column `name` on the `Category` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(50)`.
  - You are about to alter the column `colorHex` on the `Category` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(7)`.
  - You are about to alter the column `name` on the `Event` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to alter the column `description` on the `Event` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to alter the column `colorHex` on the `Event` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(7)`.
  - You are about to drop the column `folderId` on the `Note` table. All the data in the column will be lost.
  - You are about to alter the column `name` on the `Note` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to drop the column `details` on the `Task` table. All the data in the column will be lost.
  - You are about to alter the column `name` on the `Task` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to drop the column `name` on the `User` table. All the data in the column will be lost.
  - You are about to alter the column `email` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to alter the column `password` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to drop the `Folder` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `userId` to the `Category` table without a default value. This is not possible if the table is not empty.
  - Added the required column `notebookId` to the `Note` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nickname` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Folder" DROP CONSTRAINT "Folder_parentId_fkey";

-- DropForeignKey
ALTER TABLE "Folder" DROP CONSTRAINT "Folder_userId_fkey";

-- DropForeignKey
ALTER TABLE "Note" DROP CONSTRAINT "Note_folderId_fkey";

-- AlterTable
ALTER TABLE "Category" DROP COLUMN "time_spent_sec",
ADD COLUMN     "timeSpentSec" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "userId" TEXT NOT NULL,
ALTER COLUMN "name" SET DATA TYPE VARCHAR(50),
ALTER COLUMN "colorHex" DROP NOT NULL,
ALTER COLUMN "colorHex" SET DATA TYPE VARCHAR(7);

-- AlterTable
ALTER TABLE "Event" ALTER COLUMN "name" SET DATA TYPE VARCHAR(255),
ALTER COLUMN "description" SET DATA TYPE VARCHAR(500),
ALTER COLUMN "dateStart" DROP NOT NULL,
ALTER COLUMN "dateStart" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "dateEnd" DROP NOT NULL,
ALTER COLUMN "dateEnd" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "colorHex" DROP NOT NULL,
ALTER COLUMN "colorHex" SET DATA TYPE VARCHAR(7);

-- AlterTable
ALTER TABLE "Note" DROP COLUMN "folderId",
ADD COLUMN     "notebookId" TEXT NOT NULL,
ADD COLUMN     "parentId" TEXT,
ALTER COLUMN "name" SET DATA TYPE VARCHAR(255),
ALTER COLUMN "content" SET DEFAULT '';

-- AlterTable
ALTER TABLE "Task" DROP COLUMN "details",
ADD COLUMN     "description" VARCHAR(500),
ALTER COLUMN "name" SET DATA TYPE VARCHAR(255),
ALTER COLUMN "isImportant" SET DEFAULT false,
ALTER COLUMN "isCompleted" SET DEFAULT false,
ALTER COLUMN "deadline" SET DATA TYPE TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "User" DROP COLUMN "name",
ADD COLUMN     "nickname" VARCHAR(50) NOT NULL,
ALTER COLUMN "email" SET DATA TYPE VARCHAR(255),
ALTER COLUMN "password" SET DATA TYPE VARCHAR(255);

-- DropTable
DROP TABLE "Folder";

-- CreateTable
CREATE TABLE "Notebook" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "colorHex" VARCHAR(7),
    "deleteTime" TIMESTAMPTZ(6) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Notebook_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notebook" ADD CONSTRAINT "Notebook_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_notebookId_fkey" FOREIGN KEY ("notebookId") REFERENCES "Notebook"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;
