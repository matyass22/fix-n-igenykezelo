-- CreateEnum
CREATE TYPE "TicketLogAction" AS ENUM ('EDIT', 'STATUS');

-- CreateTable
CREATE TABLE "TicketEditLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" "TicketLogAction" NOT NULL,
    "appointmentId" TEXT NOT NULL,
    "userId" TEXT,
    "userEmail" TEXT NOT NULL,
    "changes" JSONB NOT NULL,

    CONSTRAINT "TicketEditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TicketEditLog_appointmentId_createdAt_idx" ON "TicketEditLog"("appointmentId", "createdAt");

-- AddForeignKey
ALTER TABLE "TicketEditLog" ADD CONSTRAINT "TicketEditLog_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketEditLog" ADD CONSTRAINT "TicketEditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
