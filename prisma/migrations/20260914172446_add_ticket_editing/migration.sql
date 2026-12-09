-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "adminNote" TEXT,
ADD COLUMN     "editedAt" TIMESTAMP(3),
ADD COLUMN     "originalTotal" INTEGER;
