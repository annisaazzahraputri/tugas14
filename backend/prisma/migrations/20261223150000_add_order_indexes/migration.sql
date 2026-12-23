-- Index untuk daftar pesanan berdasarkan user dan tanggal
CREATE INDEX "Order_userId_createdAt_idx"
ON "Order" ("userId", "createdAt");

-- Index untuk filter status pesanan berdasarkan user dan tanggal
CREATE INDEX "Order_userId_status_createdAt_idx"
ON "Order" ("userId", "status", "createdAt");