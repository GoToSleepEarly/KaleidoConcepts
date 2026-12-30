-- Preserve completed work and all other providers' account selections.
UPDATE "User"
SET "writingProvider" = 'gpt-6-sol'
WHERE "aiGateway" = 'easy88ai' AND "writingProvider" = 'gpt-5.6-sol';

ALTER TABLE "User" ALTER COLUMN "writingProvider" SET DEFAULT 'gpt-6-sol';
ALTER TABLE "User" ALTER COLUMN "imageModel" SET DEFAULT 'gpt-image-2.5';
ALTER TABLE "User" ALTER COLUMN "imageGateway" SET DEFAULT 'easy88ai';
