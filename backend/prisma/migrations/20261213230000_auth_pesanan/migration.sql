CREATE TYPE "Role" AS ENUM ('OWNER', 'ADMIN');

CREATE TYPE "StatusPesanan" AS ENUM ('Baru', 'Diproses', 'Siap', 'Selesai');

CREATE TYPE "MetodePembayaran" AS ENUM ('Tunai', 'QRIS');

DELETE FROM "menu";

ALTER TABLE "menu" ADD COLUMN     "stok_awal" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "user_id" INTEGER NOT NULL;

CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "email" VARCHAR(120) NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'OWNER',
    "nama_warung" VARCHAR(100) NOT NULL,
    "kategori_usaha" VARCHAR(30) NOT NULL,
    "alamat" VARCHAR(200) NOT NULL,
    "is_open" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "pesanan" (
    "id" SERIAL NOT NULL,
    "nama_pelanggan" VARCHAR(100) NOT NULL,
    "metode_pembayaran" "MetodePembayaran" NOT NULL,
    "status" "StatusPesanan" NOT NULL DEFAULT 'Baru',
    "catatan" VARCHAR(300),
    "total" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "waktu_selesai" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pesanan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "pesanan_item" (
    "id" SERIAL NOT NULL,
    "pesanan_id" INTEGER NOT NULL,
    "menu_id" INTEGER,
    "nama_menu" VARCHAR(100) NOT NULL,
    "harga" INTEGER NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "keterangan" VARCHAR(200),

    CONSTRAINT "pesanan_item_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

CREATE INDEX "pesanan_user_id_status_idx" ON "pesanan"("user_id", "status");

CREATE INDEX "pesanan_user_id_created_at_idx" ON "pesanan"("user_id", "created_at");

CREATE INDEX "pesanan_item_pesanan_id_idx" ON "pesanan_item"("pesanan_id");

CREATE INDEX "pesanan_item_menu_id_idx" ON "pesanan_item"("menu_id");

CREATE INDEX "menu_user_id_kategori_idx" ON "menu"("user_id", "kategori");

ALTER TABLE "menu" ADD CONSTRAINT "menu_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "pesanan" ADD CONSTRAINT "pesanan_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "pesanan_item" ADD CONSTRAINT "pesanan_item_pesanan_id_fkey" FOREIGN KEY ("pesanan_id") REFERENCES "pesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "pesanan_item" ADD CONSTRAINT "pesanan_item_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "menu"("id") ON DELETE SET NULL ON UPDATE CASCADE;
